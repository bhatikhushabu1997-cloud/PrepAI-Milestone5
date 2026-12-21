
const { ChatModel } = require("../models/Chat");
const { DocumentModel } = require("../models/Document");
const { answerFromDocuments } = require("../services/ragService");

const ChatController = {

    create: async (req, res) => {

        try {

            const {
                question,
                chatId,
                documentIds = []
            } = req.body;

            // Validate question
            if (
                !question ||
                typeof question !== "string" ||
                !question.trim()
            ) {

                return res.status(400).json({

                    success: false,

                    message: "Question is required"

                });

            }

            // Validate document IDs
            if (!Array.isArray(documentIds)) {

                return res.status(400).json({

                    success: false,

                    message: "Invalid document IDs"

                });

            }

            // Check uploaded documents
            if (documentIds.length) {

                const docs = await DocumentModel.find({

                    _id: { $in: documentIds },

                    user: req.user.id,

                    status: "ready"

                }).select("_id");

                if (docs.length !== new Set(documentIds).size) {

                    return res.status(400).json({

                        success: false,

                        message: "One or more documents are invalid"

                    });

                }

            }

            let chat = null;

            // Existing chat
            if (chatId) {

                chat = await ChatModel.findOne({

                    _id: chatId,

                    user: req.user.id

                });

                if (!chat) {

                    return res.status(404).json({

                        success: false,

                        message: "Chat not found"

                    });

                }

                // Update selected documents when provided
                if (documentIds.length) {

                    chat.documentIds = documentIds;

                }

            } else {

                // Create new chat
                chat = await ChatModel.create({

                    user: req.user.id,

                    title: question.trim().slice(0, 50),

                    documentIds,

                    messages: []

                });

            }

            // Select documents for this question
            const selectedDocuments = documentIds.length

                ? documentIds

                : chat.documentIds.map(id => id.toString());

            // Get answer from PDF
            const result = await answerFromDocuments(

                req.user.id,

                question.trim(),

                selectedDocuments

            );

            // Save conversation
            chat.messages.push(

                {

                    role: "user",

                    content: question.trim()

                },

                {

                    role: "assistant",

                    content: result.answer,

                    citations: result.citations || []

                }

            );

            await chat.save();

            return res.json({

                success: true,

                message: "Answer generated successfully",

                chatId: chat._id,

                answer: result.answer,

                citations: result.citations || []

            });

        } catch (error) {

            console.log("Chat Error:", error.message);

            return res.status(500).json({

                success: false,

                message: error.message

            });

        }

    },

    // Chat history
    history: async (req, res) => {

        try {

            const chats = await ChatModel.find({

                user: req.user.id

            })

            .select("title createdAt updatedAt")

            .sort({ updatedAt: -1 });

            return res.json({

                success: true,

                data: chats

            });

        } catch (error) {

            return res.status(500).json({

                success: false,

                message: error.message

            });

        }

    },

    // Single chat
    single: async (req, res) => {

        try {

            const data = await ChatModel.findOne({

                _id: req.params.id,

                user: req.user.id

            });

            if (!data) {

                return res.status(404).json({

                    success: false,

                    message: "Chat not found"

                });

            }

            return res.json({

                success: true,

                data

            });

        } catch (error) {

            return res.status(500).json({

                success: false,

                message: error.message

            });

        }

    },

    // Delete chat
    remove: async (req, res) => {

        try {

            const chat = await ChatModel.findOneAndDelete({

                _id: req.params.id,

                user: req.user.id

            });

            if (!chat) {

                return res.status(404).json({

                    success: false,

                    message: "Chat not found"

                });

            }

            return res.json({

                success: true,

                message: "Chat deleted"

            });

        } catch (error) {

            return res.status(500).json({

                success: false,

                message: error.message

            });

        }

    }

};

module.exports = { ChatController };
