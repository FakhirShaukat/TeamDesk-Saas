import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },

        password: {
            type: String,
            required: true,
            minlength: 8,
            select: false,
        },

        avatar: {
            type: String,
            default: null,
        },

        googleId: {
            type: String,
            default: null,
            unique: true,
            sparse: true,
        },

        passwordResetToken: {
            type: String,
            default: null
        },

        passwordResetExpires: {
            type: Date,
            default: null
        },
    },
    {
        timestamps: true,
    }
);


const User = mongoose.model("User", userSchema);

export default User;