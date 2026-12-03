import { Router } from "express";
import { authRoute } from "../modules/auth/auth.route";
import { eventRoute } from "../modules/event/event.route";

const router = Router();

const moduleRoutes = [
  { path: "/auth", route: authRoute },
  { path: "/events", route: eventRoute },
];

moduleRoutes.forEach(({ path, route }) => {
  router.use(path, route);
});

export default router;