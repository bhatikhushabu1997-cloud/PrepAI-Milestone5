
const express = require("express");

const { VoiceController } = require("../controllers/VoiceController");
const { verifyToken } = require("../middleware/auth");

const voiceRoutes = express.Router();

voiceRoutes.use(verifyToken);

// http://localhost:4000/api/voice/ask
voiceRoutes.post("/ask", VoiceController.ask);

module.exports = { voiceRoutes };
