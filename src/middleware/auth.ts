import type { RequestHandler } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { AppError } from "../utils/AppError";
import type { Role } from "../types";
import config from "../config";

// auth()                    -> je kono logged-in user
// auth(USER_ROLE.organizer) -> shudhu organizer
const auth = (...roles: Role[]): RequestHandler => {
  return (req, res, next) => {
    const header = req.headers.authorization;
    if (!header) {
      throw new AppError(401, "Authentication token is required");
    }

    // Bearer <token>
    const token = header.startsWith("Bearer ")
      ? header.split(" ")[1]
      : header.trim();

    if (!token) {
      throw new AppError(401, "Authentication token is required");
    }

    let decoded: string | jwt.JwtPayload;
    try {
      decoded = jwt.verify(
        token as string,
        config.jwtSecret as string,
      ) as JwtPayload;
    } catch {
      throw new AppError(401, "Invalid or expired token");
    }

    if (
      typeof decoded === "string" ||
      typeof decoded.id !== "number" ||
      typeof decoded.email !== "string" ||
      (decoded.role !== "attendee" && decoded.role !== "organizer")
    ) {
      throw new AppError(401, "Invalid token payload");
    }

    if (roles.length && !roles.includes(decoded.role)) {
      throw new AppError(
        403,
        "You do not have permission to perform this action",
      );
    }

    req.user = { id: decoded.id, email: decoded.email, role: decoded.role };
    next();
  };
};

export default auth;
