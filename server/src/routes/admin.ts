import path from "path";
import fs from "fs-extra";
import semver from "semver";
import { DEFAULT_APP, FIRMWARE_DIR } from "~src/constants";
import multer from "multer";
import { bearerAuth, basicAuth } from "~src/middlewares/auth";
import { Express } from "express";
import { FirmwareMeta } from "~src/types";
import {
  createApp,
  deleteApp,
  deleteVersion,
  getAvailableApps,
  getAvailableVersions,
  getVersionMeta,
} from "~src/utils/ota";

const storage = multer.memoryStorage();
const upload = multer({ storage });

export default (app: Express) => {
  app.post("/admin/app", bearerAuth, async (req, res) => {
    const { app } = req.body;

    await createApp(app);

    res.json({ message: "App created" });
  });

  app.delete("/admin/app", bearerAuth, async (req, res) => {
    const app = req.query.app as string;

    if (app === DEFAULT_APP) {
      throw new Error("Default app could not be removed")
    }

    await deleteApp(app);

    res.json({ message: "App removed" });
  });

  app.post(
    "/admin/firmware",
    bearerAuth,
    upload.single("firmware"),
    async (req, res) => {
      try {
        const { app } = req.body;
        const meta: FirmwareMeta = {
          from: req.body["meta.from"],
          version: req.body["meta.version"],
        };

        if (!app || app.includes(".")) {
          return res.status(500).send("Invalid app name.");
        }

        if (!meta.version || !semver.valid(meta.version)) {
          return res
            .status(400)
            .json({ error: "Missing or incorrect required meta fields." });
        }

        if (!req.file) {
          return res.status(400).json({ error: "Missing firmware file." });
        }

        await fs.outputFile(
          path.join(FIRMWARE_DIR, app, meta.version, "meta.json"),
          JSON.stringify(meta, null, 2),
        );

        await fs.outputFile(
          path.join(FIRMWARE_DIR, app, meta.version, "firmware.bin"),
          req.file.buffer, // TODO use stream
        );

        res.json({ message: "Upload successful" });
      } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Internal server error" });
      }
    },
  );

  app.delete("/admin/firmware", bearerAuth, async (req, res) => {
    try {
      const version = req.query.version as string;
      const app = req.query.app as string;

      await deleteVersion(app, version);

      res.json({ message: "Firmware removed" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/admin", basicAuth, async (req, res) => {
    const apps = await getAvailableApps();
    const app = req.query.app as string;

    if (!apps.includes(app)) {
      return res.redirect(`/admin?app=${DEFAULT_APP}`);
    }

    const versions = await Promise.all(
      (await getAvailableVersions("0.0.0", app)).map((version) =>
        getVersionMeta(version, app),
      ),
    );
    const token = (req as any).auth.password;

    res.render("admin", {
      apps,
      selectedApp: app,
      versions: versions || [],
      token,
    });
  });
};
