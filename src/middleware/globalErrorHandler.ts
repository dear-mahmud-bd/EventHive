import type { ErrorRequestHandler, NextFunction, Request, RequestHandler, Response } from "express";
import { AppError } from "../utils/AppError";

export const notFoundHandler: RequestHandler = (req: Request, res: Response) => {
  res.status(404).json({ success: false, message: "Route not found" });
};

const globalErrorHandler: ErrorRequestHandler = (err, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors ? { errors: err.errors } : {}),
    });
  }

  // wrong JSON body
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, message: "Invalid JSON body" });
  }

  // Postgres unique violation (duplicate email)
  if (err?.code === "23505") {
    return res.status(409).json({ success: false, message: "Resource already exists" });
  }

  console.error(err); // raw error
  return res.status(500).json({ success: false, message: "Internal server error" });
};

export default globalErrorHandler;