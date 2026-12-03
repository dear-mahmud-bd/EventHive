import { Router } from "express";
import { eventController } from "./event.controller";
import auth from "../../middleware/auth";
import { validate } from "../../middleware/validate.middleware";
import { USER_ROLE } from "../../types";
import {
  createEventSchema,
  getEventsQuerySchema,
  idParamSchema,
  updateEventSchema,
} from "./event.validation";

const router = Router();

router.post(
  "/",
  auth(USER_ROLE.organizer),
  validate({ body: createEventSchema }),
  eventController.createEvent,
);

router.get(
  "/",
  validate({ query: getEventsQuerySchema }),
  eventController.getAllEvents,
);

router.get(
  "/:id",
  validate({ params: idParamSchema }),
  eventController.getSingleEvent,
);

router.patch(
  "/:id",
  auth(USER_ROLE.organizer),
  validate({ params: idParamSchema, body: updateEventSchema }),
  eventController.updateEvent,
);

router.delete(
  "/:id",
  auth(USER_ROLE.organizer),
  validate({ params: idParamSchema }),
  eventController.deleteEvent,
);

export const eventRoute = router;
