
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const folder = path.join(__dirname, "../../uploads/pdf");

fs.mkdirSync(folder, { recursive: true });

const storage = multer.diskStorage({

    destination: function (req, file, cb) {
        cb(null, folder);
    },

    filename: function (req, file, cb) {

        cb(
            null,
            `${req.user.id}-${Date.now()}${path.extname(file.originalname).toLowerCase()}`
        );

    }

});

const fileFilter = (req, file, cb) => {

    if (
        file.mimetype === "application/pdf" &&
        path.extname(file.originalname).toLowerCase() === ".pdf"
    ) {

        cb(null, true);

    } else {

        cb(new Error("Only PDF files are allowed"));

    }

};

const upload = multer({

    storage: storage,

    fileFilter: fileFilter,

    limits: {
        fileSize: 10 * 1024 * 1024
    }

});

module.exports = upload;
