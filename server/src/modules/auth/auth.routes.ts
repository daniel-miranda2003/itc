import { Router } from "express";
import passport from "passport";
import { AuthController } from "@/modules/auth/auth.controller";

const router = Router();

router.post("/login", AuthController.login);
router.post("/logout", AuthController.logout);
router.get(
  "/profile",
  passport.authenticate("jwt", { session: false }),
  AuthController.profile,
);
router.post("/refresh", AuthController.refresh);

export default router;
