
const express = require("express");

const upload = require("../middleware/upload");
const { verifyToken } = require("../middleware/auth");
const { DocumentController } = require("../controllers/DocumentController");

const documentRoutes = express.Router();

// http://localhost:4000/api/documents/upload
documentRoutes.post("/upload", verifyToken, upload.single("document"), DocumentController.upload );

// http://localhost:4000/api/documents/view
documentRoutes.get("/view", verifyToken, DocumentController.view );

// http://localhost:4000/api/documents/delete/DOCUMENT_ID
documentRoutes.delete("/delete/:id", verifyToken, DocumentController.delete);

module.exports = { documentRoutes };
