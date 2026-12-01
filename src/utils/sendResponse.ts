import type { Response } from "express";

type TReponse<T> = {
  statusCode: number;
  success: boolean;
  message: string;
  data?: T;
  error?: any;
};

const sendResponse = <T>(res: Response, data: TReponse<T>) => {
  res.status(data.statusCode).json({
    success: data.success,
    message: data.message,
    data: data.data,
    error: data.error,
  });
};

export default sendResponse;

/* 
import type { Response } from "express";
type TResponse<T> = {
  statusCode: number;
  message: string;
  data: T | null;
};
const sendResponse = <T>(res: Response, payload: TResponse<T>) => {
  res.status(payload.statusCode).json({
    success: true,
    message: payload.message,
    data: payload.data,
  });
};

export default sendResponse;
 */