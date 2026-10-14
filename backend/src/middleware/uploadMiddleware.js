const multer = require('multer');
const path = require('path');
const fs = require('fs');

const tempUploadDir = path.join(__dirname, '../../uploads/temp');
if (!fs.existsSync(tempUploadDir)) {
  fs.mkdirSync(tempUploadDir, { recursive: true });
}

// Storage engine - stages files in temporary folder before moving to uploads/{userId}/{documentId}/
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, tempUploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `upload-${uniqueSuffix}${ext}`);
  }
});

// File filter for extension and MIME type validation
const fileFilter = (req, file, cb) => {
  const allowedExtensions = ['.pdf', '.docx', '.png', '.jpg', '.jpeg'];
  const allowedMimeTypes = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/png',
    'image/jpeg',
    'image/pjpeg'
  ];

  const ext = path.extname(file.originalname).toLowerCase();
  const mime = file.mimetype.toLowerCase();

  const isExtValid = allowedExtensions.includes(ext);
  const isMimeValid = allowedMimeTypes.includes(mime);

  if (isExtValid && isMimeValid) {
    cb(null, true);
  } else {
    const err = new Error('Unsupported file type. Only PDF, DOCX, PNG, JPG, and JPEG files are allowed.');
    err.code = 'LIMIT_FILE_TYPES';
    cb(err, false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10 MB limit
  }
});

const uploadFields = upload.fields([
  { name: 'file', maxCount: 1 },
  { name: 'document', maxCount: 1 }
]);

// Wrapper middleware to return consistent structured JSON errors
const uploadMiddleware = (req, res, next) => {
  uploadFields(req, res, (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({
          success: false,
          message: 'File size exceeds 10 MB limit. Please select a smaller file.',
          code: 'LIMIT_FILE_SIZE'
        });
      }
      if (err.code === 'LIMIT_FILE_TYPES') {
        return res.status(415).json({
          success: false,
          message: err.message,
          code: 'LIMIT_FILE_TYPES'
        });
      }
      return res.status(400).json({
        success: false,
        message: err.message || 'File upload error.',
        code: err.code || 'UPLOAD_ERROR'
      });
    }

    // Normalize req.file from either 'file' or 'document'
    if (req.files) {
      req.file = (req.files.file && req.files.file[0]) || (req.files.document && req.files.document[0]) || null;
    }

    next();
  });
};

module.exports = uploadMiddleware;
