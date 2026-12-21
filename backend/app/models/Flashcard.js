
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
    topic: String,
    cards: [
        {
            front: String,
            back: String,
            status: {
                type: String,
                enum: ["new", "known", "unknown"],
                default: "new"
            }
        }
    ]

}, { timestamps: true });
const FlashcardModel = mongoose.model("Flashcard", schema);
module.exports = { FlashcardModel };
