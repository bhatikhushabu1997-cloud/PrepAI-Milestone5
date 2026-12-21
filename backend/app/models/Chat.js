
const mongoose = require("mongoose");

const schema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true
    },
    title: {
        type: String,
        default: "New Chat"
    },
    documentIds: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Document"
        }
    ],
    messages: [
        {
            role: {
                type: String,
                enum: ["user", "assistant"],
                required: true
            },
            content: {
                type: String,
                required: true
            },
            citations: [
                {
                    documentId: String,
                    source: String,
                    page: Number
                }
            ],
            createdAt: {
                type: Date,
                default: Date.now
            }
        }
    ]

}, { timestamps: true });
const ChatModel = mongoose.model("Chat", schema);
module.exports = { ChatModel };
