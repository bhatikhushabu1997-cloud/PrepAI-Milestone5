
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const http = require("http");

const { connectdb } = require("./app/config/connection");

const { authRoutes } = require("./app/routes/AuthRoutes");
const { documentRoutes } = require("./app/routes/DocumentRoutes");
const { chatRoutes } = require("./app/routes/ChatRoutes");
const { flashcardRoutes } = require("./app/routes/FlashcardRoutes");
const { quizRoutes } = require("./app/routes/QuizRoutes");
const { planRoutes } = require("./app/routes/PlanRoutes");
const { voiceRoutes } = require("./app/routes/VoiceRoutes");

let app = express();

app.use(cors({
    origin: process.env.FRONTEND_URL
        ? process.env.FRONTEND_URL.split(",").map(url => url.trim())
        : "http://localhost:3000"
}));

app.use(express.json({ limit: "2mb" }));

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// AUTH ROUTES
app.use("/api/auth", authRoutes);

// DOCUMENT ROUTES
app.use("/api/documents", documentRoutes);

// CHAT ROUTES
app.use("/api/chats", chatRoutes);

// FLASHCARD ROUTES
app.use("/api/flashcards", flashcardRoutes);

// QUIZ ROUTES
app.use("/api/quizzes", quizRoutes);

// PLAN ROUTES
app.use("/api/plans", planRoutes);

// VOICE ROUTES
app.use("/api/voice", voiceRoutes);

// HOME ROUTE
app.get("/", (req, res) => {
    res.send("PrepAI API is running");
});

// ERROR HANDLER
app.use((err, req, res, next) => {
    console.log(err.message);

    res.status(err.status || 500).json({
        success: false,
        message: err.message || "Internal server error"
    });
});

// SERVER
let server = http.createServer(app);

// DATABASE CONNECTION
let sycn = async () => {

    try {

        await connectdb();

        server.listen(process.env.PORT || 4000, () => {
            console.log(`http://localhost:${process.env.PORT || 4000}`);
        });

    } catch (error) {

        console.log("Server error:", error.message);

    }

};

sycn();
