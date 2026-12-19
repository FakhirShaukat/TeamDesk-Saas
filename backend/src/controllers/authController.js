
import {
    signupUser,
    loginUser,
    forgotPassword,
    resetPassword,
    googleLogin as googleLoginService
} from "../services/authService.js";

import {
    signupSchema,
    loginSchema,
    forgotPasswordSchema,
    resetPasswordSchema
} from "../validators/authValidator.js";

import { OAuth2Client } from "google-auth-library";

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Cookie configuration
const isProduction = process.env.NODE_ENV === "production";

const cookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/"
};

// Reusable cookie setter
const setAuthCookie = (res, token) => {
    res.cookie("token", token, cookieOptions);
};

// Signup
export const signup = async (req, res) => {
    try {
        const validatedData = signupSchema.parse(req.body);

        const result = await signupUser(validatedData);

        setAuthCookie(res, result.token);

        return res.status(201).json({
            success: true,
            message: "User created successfully",
            data: {
                user: result.user
            }
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// Login
export const login = async (req, res) => {
    try {
        const validatedData = loginSchema.parse(req.body);

        const result = await loginUser(validatedData);

        setAuthCookie(res, result.token);

        return res.status(200).json({
            success: true,
            message: "Login successful",
            data: {
                user: result.user
            }
        });

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: error.message
        });
    }
};

// Forgot Password
export const forgotPasswordController = async (req, res) => {
    try {
        const validatedData =
            forgotPasswordSchema.parse(req.body);

        await forgotPassword(validatedData);

        return res.status(200).json({
            success: true,
            message:
                "If an account with that email exists, a password reset link has been sent."
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// Reset Password
export const resetPasswordController = async (req, res) => {
    try {
        const validatedData =
            resetPasswordSchema.parse(req.body);

        await resetPassword({
            token: req.params.token,
            password: validatedData.password
        });

        return res.status(200).json({
            success: true,
            message: "Password reset successfully"
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// Logout
export const logout = async (req, res) => {
    res.clearCookie("token", {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax",
        path: "/"
    });

    return res.status(200).json({
        success: true,
        message: "Logged out successfully"
    });
};

// Get Current User
export const getMe = async (req, res) => {
    return res.status(200).json({
        success: true,
        data: {
            id: req.user._id,
            name: req.user.name,
            email: req.user.email
        }
    });
};

// Google Login
export const googleLogin = async (req, res) => {
    try {
        const { token } = req.body;

        if (!token) {
            return res.status(400).json({
                success: false,
                message: "Google token is required"
            });
        }

        const ticket = await googleClient.verifyIdToken({
            idToken: token,
            audience: process.env.GOOGLE_CLIENT_ID
        });

        const payload = ticket.getPayload();

        if (!payload || !payload.email || !payload.email_verified) {
            return res.status(401).json({
                success: false,
                message: "Google account email is not verified"
            });
        }

        const {
            name,
            email,
            sub: googleId
        } = payload;

        const result = await googleLoginService({
            email,
            name: name || email.split("@")[0],
            googleId
        });

        setAuthCookie(res, result.token);

        return res.status(200).json({
            success: true,
            message: "Google login successful",
            data: {
                user: result.user
            }
        });

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: error.message || "Google login failed"
        });
    }
};
