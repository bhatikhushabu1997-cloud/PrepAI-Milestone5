
const express = require("express");

const { AuthController } = require("../controllers/AuthController");
const { verifyToken } = require("../middleware/auth");

const authRoutes = express.Router();

// http://localhost:4000/api/auth/register
authRoutes.post("/register", AuthController.register);

// http://localhost:4000/api/auth/login
authRoutes.post("/login", AuthController.login);

// http://localhost:4000/api/auth/me
authRoutes.get("/me", verifyToken, AuthController.me);

module.exports = { authRoutes };
