
const { answerFromDocuments } = require("../services/ragService");

const VoiceController = {
    ask: async (req, res) => {
        try {
            const { question, documentIds = [] } = req.body;
            if (!question || !question.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Transcribed question is required"
                });
            }
            if (!Array.isArray(documentIds)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid document IDs"
                });
            }
            const result = await answerFromDocuments(
                req.user.id,
                question,
                documentIds
            );
            res.json({
                success: true,
                ...result
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }
};

module.exports = { VoiceController };
