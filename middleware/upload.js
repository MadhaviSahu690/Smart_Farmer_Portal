const multer = require("multer");

const path = require("path");

// Storage

const storage = multer.diskStorage({

    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, "..", "uploads"));
    },

    filename: function (req, file, cb) {

        const uniqueName =
            Date.now() +
            path.extname(file.originalname);

        cb(null, uniqueName);

    }

});

// File Filter

const fileFilter = (req, file, cb) => {

    const allowedTypes = /jpg|jpeg|png/;

    const extName = allowedTypes.test(

        path.extname(file.originalname).toLowerCase()

    );

    const mimeType = allowedTypes.test(file.mimetype);

    if (extName && mimeType) {

        cb(null, true);

    }

    else {

        cb(new Error("Only JPG, JPEG and PNG Images Allowed"));

    }

};

const upload = multer({

    storage,

    fileFilter

});

module.exports = upload;
