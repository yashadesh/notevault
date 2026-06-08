const multer = require('multer');

const allowedMimeTypes = {
  'application/pdf': 'pdf',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx'
};

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!allowedMimeTypes[file.mimetype]) {
      return cb(new Error('Only PDF, JPG, PNG, and DOCX notes are accepted.'));
    }
    req.detectedFileType = allowedMimeTypes[file.mimetype];
    return cb(null, true);
  }
});

module.exports = upload;
