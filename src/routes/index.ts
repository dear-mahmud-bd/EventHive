import { Router } from "express";
import { authRoute } from "../modules/auth/auth.route";

const router = Router();

const moduleRoutes = [
  { path: "/auth", route: authRoute },
];

moduleRoutes.forEach(({ path, route }) => {
  router.use(path, route);
});

export default router;