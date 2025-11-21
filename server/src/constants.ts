import path from "path";
import dotenv from "dotenv";

dotenv.config();

export const FIRMWARE_DIR =
  process.env.FIRMWARE_DIR || path.join(__dirname, "../firmwares");

export const AUTH_TOKEN = process.env.AUTH_TOKEN;
export const ADMIN_AREA_ENABLED = process.env.ADMIN_AREA_ENABLED === "true";
export const DEFAULT_APP = process.env.DEFAULT_APP;
