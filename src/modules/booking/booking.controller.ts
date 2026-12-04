import type { Request, Response, NextFunction } from "express";
import { bookingService } from "./booking.service";
import sendResponse from "../../utils/sendResponse";
import { AppError } from "../../utils/AppError";

const createBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!req.user) throw new AppError(401, "Authentication required")
    const result = await bookingService.createBookingIntoDB(
      req.body,
      req.user.id,
    );

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Tickets booked successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getMyBookings = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!req.user) throw new AppError(401, "Authentication required");
    const result = await bookingService.getMyBookingsFromDB(req.user.id);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const cancelBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!req.user) throw new AppError(401, "Authentication required");
    const result = await bookingService.cancelBookingInDB(
      Number(req.params.id),
      req.user.id,
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Booking cancelled successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const bookingController = {
  createBooking,
  getMyBookings,
  cancelBooking,
};
