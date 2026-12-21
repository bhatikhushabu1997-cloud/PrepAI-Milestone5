
const express = require("express");

const { QuizController } = require("../controllers/QuizController");
const { verifyToken } = require("../middleware/auth");

const quizRoutes = express.Router();

quizRoutes.use(verifyToken);

// http://localhost:4000/api/quizzes/generate
quizRoutes.post("/generate", QuizController.generate);

// http://localhost:4000/api/quizzes/view
quizRoutes.get("/view", QuizController.view);

// http://localhost:4000/api/quizzes/YOUR_QUIZ_ID
quizRoutes.get("/:id", QuizController.single);

// http://localhost:4000/api/quizzes/YOUR_QUIZ_ID/submit
quizRoutes.post("/:id/submit", QuizController.submit);

module.exports = { quizRoutes };
