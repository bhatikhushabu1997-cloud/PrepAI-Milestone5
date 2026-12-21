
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
        required: true
    },

    description: String,

    dueDate: {
        type: Date,
        required: true
    },

    status: {
        type: String,
        enum: ["pending", "completed"],
        default: "pending"
    },

    priority: {
        type: String,
        enum: ["low", "medium", "high"],
        default: "medium"
    },

    source: String

}, { timestamps: true });

const StudyTaskModel = mongoose.model("StudyTask", schema);

module.exports = { StudyTaskModel };
