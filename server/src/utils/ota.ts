import fs from "fs-extra";
import path from "path";
import { DEFAULT_APP, FIRMWARE_DIR } from "~src/constants";
import semver from "semver";
import { FirmwareMeta } from "~src/types";

export const getAvailableVersions = async (
  fromVersion: string,
  app: string,
): Promise<string[]> => {
  const entries = await fs.readdir(path.join(FIRMWARE_DIR, app), {
    withFileTypes: true,
  });

  return entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((name) => semver.valid(name) && semver.gt(name, fromVersion))
    .sort(semver.rcompare);
};

export const getVersionMeta = async (
  version: string,
  app: string,
): Promise<FirmwareMeta> => {
  const metaRawContent = await fs.readFile(
    path.join(FIRMWARE_DIR, app, version, "meta.json"),
    {
      encoding: "utf-8",
    },
  );

  return JSON.parse(metaRawContent);
};

export const getHighestAllowedVersion = async (
  availableVersions: string[],
  fromVersion: string,
  app: string,
) => {
  for (const availableVersion of availableVersions.reverse()) {
    const meta = await getVersionMeta(availableVersion, app);

    if (!meta.from || meta.from === fromVersion) {
      return availableVersion;
    }
  }
};

export const getAvailableApps = async () => {
  return (
    await fs.readdir(FIRMWARE_DIR, {
      withFileTypes: true,
    })
  )
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
};

export const createApp = async (app: string) => {
  const availableApps = await getAvailableApps();

  if (availableApps.includes(app)) {
    throw new Error(`App ${app} already exists.`);
  }

  await fs.mkdir(path.join(FIRMWARE_DIR, app));
};

export const deleteApp = async (app: string) => {
  const availableApps = await getAvailableApps();

  if (!availableApps.includes(app)) {
    throw new Error(`App ${app} not exists.`);
  }

  await fs.remove(path.join(FIRMWARE_DIR, app));
};

export const deleteVersion = async (app: string, version: string) => {
  const availableApps = await getAvailableApps();

  if (!availableApps.includes(app)) {
    throw new Error(`App ${app} not exists.`);
  }

  if (!app || app.includes(".")) {
    throw new Error("Invalid app name.");
  }

  if (!version || !semver.valid(version)) {
    throw new Error("Invalid version name.");
  }

  if (!(await fs.pathExists(path.join(FIRMWARE_DIR, app, version)))) {
    throw new Error("Version not found");
  }

  await fs.remove(path.join(FIRMWARE_DIR, app, version));
};

export const getFirmwareReadStream = (version: string, app: string) => {
  const firmwarePath = path.join(FIRMWARE_DIR, app, version, "firmware.bin");

  return fs.createReadStream(firmwarePath);
};

export const initFirmwaresFolder = async () => {
  if (!(await fs.pathExists(path.join(FIRMWARE_DIR, DEFAULT_APP)))) {
    await createApp(DEFAULT_APP);
  }
};
