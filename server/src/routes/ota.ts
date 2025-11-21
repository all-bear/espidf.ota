import semver from "semver";
import { Express } from "express";
import {getAvailableVersions, getFirmwareReadStream, getHighestAllowedVersion} from "~src/utils/ota";

export default (app: Express) => {
  app.get("/ota", async (req, res) => {
    const fromVersion = req.query.fromVersion as string;
    const app = req.query.app as string;

    if (!app || app.includes(".")) {
      return res.status(400).send("Invalid app name.");
    }

    if (!fromVersion || !semver.valid(fromVersion)) {
      return res.status(400).send("Invalid version name.");
    }

    try {
      const availableVersions = await getAvailableVersions(fromVersion, app);

      if (availableVersions.length === 0) {
        return res.status(204).send("No new firmware versions found.");
      }

      const targetVersion = await getHighestAllowedVersion(
        availableVersions,
        fromVersion,
        app,
      );

      if (!targetVersion) {
        return res.status(204).send("No new firmware versions found.");
      }

      res.setHeader("Content-Type", "application/octet-stream");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="firmware-${targetVersion}.bin"`,
      );

      const firmwareStream = getFirmwareReadStream(targetVersion, app);
      firmwareStream.pipe(res);

      firmwareStream.on("error", (err) => {
        console.error("Stream error:", err);

        res.status(500).send("Error reading firmware file.");
      });
    } catch (err) {
      console.error("Error in firmware endpoint:", err);
      res.status(500).send("Internal server error.");
    }
  });
};
