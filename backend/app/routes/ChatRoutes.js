
const express = require("express");

const { ChatController } = require("../controllers/ChatController");
const { verifyToken } = require("../middleware/auth");

const chatRoutes = express.Router();

// AUTHENTICATION
chatRoutes.use(verifyToken);

// http://localhost:4000/api/chats/chat
chatRoutes.post("/chat", ChatController.create);

// http://localhost:4000/api/chats/history
chatRoutes.get("/history", ChatController.history);

// http://localhost:4000/api/chats/YOUR_CHAT_ID
chatRoutes.get("/:id", ChatController.single);

// http://localhost:4000/api/chats/YOUR_CHAT_ID
chatRoutes.delete("/:id", ChatController.remove);

module.exports = { chatRoutes };
