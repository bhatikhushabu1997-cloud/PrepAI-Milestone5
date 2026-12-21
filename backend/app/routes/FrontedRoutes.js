
const express = require("express");

const { authRoutes } = require("./AuthRoutes");
const { documentRoutes } = require("./DocumentRoutes");
const { chatRoutes } = require("./ChatRoutes");
const { flashcardRoutes } = require("./FlashcardRoutes");
const { quizRoutes } = require("./QuizRoutes");
const { planRoutes } = require("./PlanRoutes");
const { voiceRoutes } = require("./VoiceRoutes");

let FrontedRoutes = express.Router();

FrontedRoutes.use("/auth", authRoutes);

FrontedRoutes.use("/documents", documentRoutes);

FrontedRoutes.use("/chats", chatRoutes);

FrontedRoutes.use("/flashcards", flashcardRoutes);

FrontedRoutes.use("/quizzes", quizRoutes);

FrontedRoutes.use("/plans", planRoutes);

FrontedRoutes.use("/voice", voiceRoutes);

module.exports = { FrontedRoutes };
