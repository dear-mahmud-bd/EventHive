import type { NextFunction, Request, RequestHandler, Response } from "express";
import type { ZodType } from "zod";
import { AppError, type FieldError } from "../utils/AppError";

interface Schemas {
  body?: ZodType;
  params?: ZodType;
  query?: ZodType;
}

export const validate = (schemas: Schemas): RequestHandler => {
  return (req: Request, res: Response, next: NextFunction) => {
    const errors: FieldError[] = [];

    const check = (schema: ZodType | undefined, data: unknown): unknown => {
      if (!schema) return data;
      const result = schema.safeParse(data);
      if (!result.success) {
        for (const issue of result.error.issues) {
          errors.push({
            field: issue.path.map(String).join(".") || "body",
            message: issue.message,
          });
        }
        return data;
      }
      return result.data;
    };

    // if req.body undefined ? then {}
    const body = check(schemas.body, req.body ?? {});
    check(schemas.params, req.params);
    check(schemas.query, req.query);

    if (errors.length > 0) {
      throw new AppError(400, "Validation Error", errors);
    }

    if (schemas.body) req.body = body;
    
    next();
  };
};
