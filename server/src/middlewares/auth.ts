import { AUTH_TOKEN } from "~src/constants";
import { RequestHandler } from "express-serve-static-core";
import basicAuthLib from "express-basic-auth";

export const bearerAuth = ((req, res, next) => {
  const authHeader = req.headers["authorization"] || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: "Missing auth" });
  }

  if (token !== AUTH_TOKEN) {
    return res.status(401).json({ error: "Invalid auth" });
  }

  next();
}) as RequestHandler;

export const basicAuth = basicAuthLib({
  users: { admin: AUTH_TOKEN },
  challenge: true,
  realm: "Admin",
});
