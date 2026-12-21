
const { ChatModel } = require("../models/Chat");
const { DocumentModel } = require("../models/Document");
const { answerFromDocuments } = require("../services/ragService");

const ChatController = {
    create: async (req, res) => {
        try {
            const { question, chatId, documentIds = [] } = req.body;
            if (!question || !question.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Question is required"
                });
            }
            if (!Array.isArray(documentIds)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid document IDs"
                });
            }
            const docs = await DocumentModel.find({
                _id: { $in: documentIds },
                user: req.user.id,
                status: "ready"
            }).select("_id");
            if (docs.length !== documentIds.length) {
                return res.status(400).json({
                    success: false,
                    message: "One or more documents are invalid"
                });
            }

            let chat = null;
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
            } else {
                chat = await ChatModel.create({
                    user: req.user.id,
                    title: question.slice(0, 50),
                    documentIds,
                    messages: []
                });
            }

            const selectedDocuments = documentIds.length
                ? documentIds
                : chat.documentIds.map(id => id.toString());

            const result = await answerFromDocuments(
                req.user.id,
                question,
                selectedDocuments
            );

            chat.messages.push(
                {
                    role: "user",
                    content: question
                },
                {
                    role: "assistant",
                    content: result.answer,
                    citations: result.citations
                }
            );

            await chat.save();
            res.json({
                success: true,
                chatId: chat._id,
                answer: result.answer,
                citations: result.citations
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    },

    history: async (req, res) => {
        try {
            const chats = await ChatModel.find({
                user: req.user.id
            })
            .select("title createdAt updatedAt")
            .sort({ updatedAt: -1 });

            res.json({
                success: true,
                data: chats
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
            res.json({
                success: true,
                message: "Chat deleted"
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }
};

module.exports = { ChatController };
