import express from "express";
import {
    signup,
    login,
    logout,
    getMe,
    forgotPasswordController,
    resetPasswordController,
    googleLogin
} from "../controllers/authController.js";

import protect from "../middleware/authMiddleware.js";


const router = express.Router();


router.post("/signup", signup);

router.post("/login", login);
router.post("/google-login", googleLogin);
router.post("/forgot-password", forgotPasswordController);
router.post("/reset-password/:token", resetPasswordController);
router.post("/logout", logout);

router.get(
    "/me",
    protect,
    getMe
);


export default router;