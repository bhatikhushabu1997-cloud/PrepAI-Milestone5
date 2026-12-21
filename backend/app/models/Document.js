
const mongoose = require("mongoose");

const schema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true
    },

    originalName: {
        type: String,
        required: true
    },

    fileName: String,

    filePath: String,

    size: Number,

    pages: Number,

    extractedText: String,

    chunks: [
        {
            text: String,
            page: Number,
            embedding: [Number]
        }
    ],

    status: {
        type: String,
        enum: ["processing", "ready", "failed"],
        default: "processing"
    }

}, { timestamps: true });

const DocumentModel = mongoose.model("Document", schema);

module.exports = { DocumentModel };
