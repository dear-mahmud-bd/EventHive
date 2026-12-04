import { Router } from "express";
import { bookingController } from "./booking.controller";
import auth from "../../middleware/auth";
import { validate } from "../../middleware/validate.middleware";
import { createBookingSchema, idParamSchema } from "./booking.validation";

const router = Router();

router.post(
  "/",
  auth(),
  validate({ body: createBookingSchema }),
  bookingController.createBooking,
);

router.get("/", auth(), bookingController.getMyBookings);

router.patch(
  "/:id/cancel",
  auth(),
  validate({ params: idParamSchema }),
  bookingController.cancelBooking,
);

export const bookingRoute = router;
