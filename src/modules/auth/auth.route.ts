import { Router } from "express";
import { authController } from "./auth.controller";
import { validate } from "../../middleware/validate.middleware";
import { loginSchema, signupSchema } from "./auth.validation";

const router = Router();

// /api/v1/auth/signup
router.post("/signup", validate({ body: signupSchema }), authController.signup);
// /api/v1/auth/login
router.post("/login", validate({ body: loginSchema }), authController.login);

export const authRoute = router;
