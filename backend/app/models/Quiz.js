
const mongoose = require("mongoose");

const schema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true
    },

    document: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Document"
    },

    title: {
        type: String,
        default: "Practice Quiz"
    },

    questions: [
        {
            question: String,

            options: [String],

            correctAnswer: String,

            explanation: String
        }
    ],

    attempts: [
        {
            answers: [String],

            score: Number,

            total: Number,

            attemptedAt: {
                type: Date,
                default: Date.now
            }
        }
    ]

}, { timestamps: true });

const QuizModel = mongoose.model("Quiz", schema);

module.exports = { QuizModel };
