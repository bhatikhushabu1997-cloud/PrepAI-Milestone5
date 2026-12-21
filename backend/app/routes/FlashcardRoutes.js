
const express = require("express");

const { FlashcardController } = require("../controllers/FlashcardController");
const { verifyToken } = require("../middleware/auth");

const flashcardRoutes = express.Router();

flashcardRoutes.use(verifyToken);

// http://localhost:4000/api/flashcards/generate
flashcardRoutes.post("/generate", FlashcardController.generate);

// http://localhost:4000/api/flashcards/view
flashcardRoutes.get("/view", FlashcardController.view);

// http://localhost:4000/api/flashcards/FLASHCARD_ID/card
flashcardRoutes.patch("/:id/card", FlashcardController.update);

// http://localhost:4000/api/flashcards/FLASHCARD_ID
flashcardRoutes.delete("/:id", FlashcardController.remove);

module.exports = { flashcardRoutes };
