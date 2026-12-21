
const fs = require("fs");
const path = require("path");
const pdfParse = require("pdf-parse");
const { DocumentModel } = require("../models/Document");

function splitIntoChunks(text, size = 1000, overlap = 150) {
    const words = text.split(/\s+/);
    const out = [];
    for (let i = 0; i < words.length; i += size - overlap) {
        const part = words.slice(i, i + size).join(" ").trim();
        if (part) {
            out.push({
                text: part,
                page: 1
            });
        }
    }
    return out;
}

const DocumentController = {
    upload: async (req, res) => {
        try {
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: "Select a PDF"
                });
            }

            const buffer = fs.readFileSync(req.file.path);
            const parsed = await pdfParse(buffer);
            if (!parsed.text.trim()) {
                await fs.promises.unlink(req.file.path).catch(() => {});
                return res.status(400).json({
                    success: false,
                    message: "No readable text found in PDF"
                });
            }

            const chunks = splitIntoChunks(parsed.text);
            const doc = await DocumentModel.create({
                user: req.user.id,
                originalName: req.file.originalname,
                fileName: req.file.filename,
                filePath: `/uploads/pdf/${req.file.filename}`,
                size: req.file.size,
                pages: parsed.numpages,
                extractedText: parsed.text,
                chunks,
                status: "ready"
            });

            res.status(201).json({
                success: true,
                message: "PDF uploaded and processed",
                data: {
                    _id: doc._id,
                    originalName: doc.originalName,
                    pages: doc.pages,
                    size: doc.size,
                    status: doc.status
                }
            });
        } catch (error) {
            if (req.file?.path) {
                await fs.promises.unlink(req.file.path).catch(() => {});
            }
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    },

    view: async (req, res) => {
        try {
            const data = await DocumentModel.find({
                user: req.user.id
            })
            .select("-extractedText -chunks")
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

    delete: async (req, res) => {
        try {
            const doc = await DocumentModel.findOne({
                _id: req.params.id,
                user: req.user.id
            });
            if (!doc) {
                return res.status(404).json({
                    success: false,
                    message: "Document not found"
                });
            }

            if (doc.fileName) {
                const filePath = path.join(
                    __dirname,
                    "../../uploads/pdf",
                    doc.fileName
                );
                await fs.promises.unlink(filePath).catch(() => {});
            }
            await doc.deleteOne();
            res.json({
                success: true,
                message: "Document deleted"
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }
};

module.exports = { DocumentController };
