
const mongoose = require("mongoose");

const schema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ["student", "admin"],
        default: "student"
    },
    status: {
        type: String,
        enum: ["active", "blocked"],
        default: "active"
    }
}, { timestamps: true });

const UserModel = mongoose.model("User", schema);
module.exports = { UserModel };
