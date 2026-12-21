
const { QuizModel } = require("../models/Quiz");
const { DocumentModel } = require("../models/Document");
const { askAI, parseJSON } = require("../services/aiService");

const QuizController = {

    generate: async (req, res) => {

        try {

            const doc = await DocumentModel.findOne({
                _id: req.body.documentId,
                user: req.user.id,
                status: "ready"
            });

            if (!doc) {
                return res.status(404).json({
                    success: false,
                    message: "Document not found"
                });
            }

            const raw = await askAI([
                {
                    role: "system",
                    content: "Generate exam-style MCQs strictly from source text. Return JSON {questions:[{question,options:[4 strings],correctAnswer,explanation}]}; at least 5 and maximum 15 questions."
                },
                {
                    role: "user",
                    content: doc.extractedText.slice(0, 14000)
                }
            ], true);

            const parsed = parseJSON(raw);

            // Questions validation
            if (
                !parsed ||
                !Array.isArray(parsed.questions) ||
                parsed.questions.length < 5 ||
                parsed.questions.length > 15
            ) {
                return res.status(400).json({
                    success: false,
                    message: "AI generated invalid quiz questions"
                });
            }

            // Individual question validation
            for (const q of parsed.questions) {

                if (
                    typeof q.question !== "string" ||
                    !Array.isArray(q.options) ||
                    q.options.length !== 4 ||
                    !q.options.every(option => typeof option === "string") ||
                    typeof q.correctAnswer !== "string" ||
                    typeof q.explanation !== "string"
                ) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid quiz question format"
                    });
                }

                if (!q.options.includes(q.correctAnswer)) {
                    return res.status(400).json({
                        success: false,
                        message: "Correct answer must match one of the options"
                    });
                }

            }

            const quiz = await QuizModel.create({

                user: req.user.id,

                document: doc._id,

                title: req.body.title || "Practice Quiz",

                questions: parsed.questions

            });

            res.status(201).json({
                success: true,
                data: quiz
            });

        } catch (error) {

            res.status(500).json({
                success: false,
                message: error.message
            });

        }

    },

    view: async (req, res) => {

        try {

            const data = await QuizModel.find({
                user: req.user.id
            })
            .select("-questions.correctAnswer -questions.explanation")
            .sort({ createdAt: -1 });

            res.json({
                success: true,
                data
            });

        } catch (error) {

            res.status(500).json({
                success: false,
                message: error.message
            });

        }

    },

    single: async (req, res) => {

        try {

            const data = await QuizModel.findOne({
                _id: req.params.id,
                user: req.user.id
            });

            if (!data) {
                return res.status(404).json({
                    success: false,
                    message: "Quiz not found"
                });
            }

            res.json({
                success: true,
                data
            });

        } catch (error) {

            res.status(500).json({
                success: false,
                message: error.message
            });

        }

    },

    submit: async (req, res) => {

        try {

            const quiz = await QuizModel.findOne({
                _id: req.params.id,
                user: req.user.id
            });

            if (!quiz) {
                return res.status(404).json({
                    success: false,
                    message: "Quiz not found"
                });
            }

            const answers = req.body.answers;

            if (
                !Array.isArray(answers) ||
                answers.length !== quiz.questions.length ||
                answers.some(answer => typeof answer !== "string")
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid answers"
                });
            }

            let score = 0;

            quiz.questions.forEach((q, i) => {

                if (answers[i] === q.correctAnswer) {
                    score++;
                }

            });

            quiz.attempts.push({

                answers,

                score,

                total: quiz.questions.length

            });

            await quiz.save();

            res.json({

                success: true,

                score,

                total: quiz.questions.length,

                percentage: Math.round(
                    score / quiz.questions.length * 100
                ),

                review: quiz.questions.map((q, i) => ({

                    question: q.question,

                    selected: answers[i],

                    correctAnswer: q.correctAnswer,

                    explanation: q.explanation,

                    isCorrect: answers[i] === q.correctAnswer

                }))

            });

        } catch (error) {

            res.status(500).json({
                success: false,
                message: error.message
            });

        }

    }

};

module.exports = { QuizController };
