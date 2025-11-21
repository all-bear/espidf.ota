import ota from "./ota";
import admin from "./admin";
import { ADMIN_AREA_ENABLED } from "~src/constants";
import { Express } from "express";

export default (app: Express) => {
  ota(app);

  if (ADMIN_AREA_ENABLED) {
    admin(app);
  }
};
