const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

// Ensure upload directories exist
const createUploadDirs = () => {
  const dirs = [
    'uploads',
    'uploads/documents',
    'uploads/images',
    'uploads/profiles',
    'uploads/evidence',
    'uploads/ads',
    'uploads/temp'
  ];

  dirs.forEach(dir => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
};

// Create directories on startup
createUploadDirs();

// Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadPath = 'uploads/';
    
    // Determine upload path based on field name or route
    if (file.fieldname === 'profileImage') {
      uploadPath += 'profiles/';
    } else if (file.fieldname === 'documents' || file.fieldname === 'document') {
      uploadPath += 'documents/';
    } else if (file.fieldname === 'evidence' || file.fieldname === 'caseFiles') {
      uploadPath += 'evidence/';
    } else if (file.fieldname === 'adImage' || file.fieldname === 'image') {
      uploadPath += 'ads/';
    } else if (file.fieldname === 'chatFile') {
      uploadPath += 'temp/';
    } else {
      uploadPath += 'images/';
    }
    
    // Ensure directory exists
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    // Generate unique filename
    const uniqueSuffix = uuidv4();
    const extension = path.extname(file.originalname);
    const filename = `${uniqueSuffix}${extension}`;
    cb(null, filename);
  }
});

// File filter function
const fileFilter = (req, file, cb) => {
  // Get allowed file types from environment or use defaults
  const allowedTypes = process.env.ALLOWED_FILE_TYPES 
    ? process.env.ALLOWED_FILE_TYPES.split(',')
    : ['pdf', 'jpg', 'jpeg', 'png', 'gif', 'doc', 'docx', 'txt'];

  // Get file extension
  const extension = path.extname(file.originalname).toLowerCase().slice(1);
  
  // Check if file type is allowed
  if (allowedTypes.includes(extension)) {
    // Additional MIME type validation for security
    const allowedMimeTypes = {
      'pdf': 'application/pdf',
      'jpg': 'image/jpeg',
      'jpeg': 'image/jpeg',
      'png': 'image/png',
      'gif': 'image/gif',
      'doc': 'application/msword',
      'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'txt': 'text/plain',
      'mp3': 'audio/mpeg',
      'wav': 'audio/wav',
      'mp4': 'video/mp4',
      'webm': 'video/webm'
    };

    if (allowedMimeTypes[extension] && file.mimetype === allowedMimeTypes[extension]) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid file type. MIME type mismatch for .${extension} file.`), false);
    }
  } else {
    cb(new Error(`File type .${extension} is not allowed. Allowed types: ${allowedTypes.join(', ')}`), false);
  }
};

// Base multer configuration
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024, // 5MB default
    files: 10 // Maximum 10 files at once
  }
});

// Specific upload configurations
const uploadConfigs = {
  // Profile image upload (single file)
  profileImage: upload.single('profileImage'),
  
  // Documents upload (multiple files)
  documents: upload.array('documents', 5),
  
  // Single document upload
  document: upload.single('document'),
  
  // Case evidence files
  evidence: upload.array('evidence', 10),
  
  // Advertisement image
  adImage: upload.single('image'),
  
  // Chat files
  chatFile: upload.single('chatFile'),
  
  // Multiple images
  images: upload.array('images', 5),
  
  // Any file upload
  any: upload.any()
};

// Error handling middleware for multer errors
const handleUploadError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    let message = 'File upload error';
    let statusCode = 400;

    switch (error.code) {
      case 'LIMIT_FILE_SIZE':
        message = `File too large. Maximum size is ${Math.round((parseInt(process.env.MAX_FILE_SIZE) || 5242880) / 1024 / 1024)}MB`;
        break;
      case 'LIMIT_FILE_COUNT':
        message = 'Too many files uploaded';
        break;
      case 'LIMIT_UNEXPECTED_FILE':
        message = 'Unexpected file field';
        break;
      case 'LIMIT_PART_COUNT':
        message = 'Too many parts in the request';
        break;
      case 'LIMIT_FIELD_KEY':
        message = 'Field name too long';
        break;
      case 'LIMIT_FIELD_VALUE':
        message = 'Field value too long';
        break;
      case 'LIMIT_FIELD_COUNT':
        message = 'Too many fields in the request';
        break;
    }

    return res.status(statusCode).json({
      success: false,
      message,
      error: error.code
    });
  }

  // Handle custom file filter errors
  if (error.message.includes('File type') || error.message.includes('Invalid file')) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }

  next(error);
};

// Utility function to delete uploaded files
const deleteUploadedFiles = (files) => {
  if (!files) return;
  
  const fileArray = Array.isArray(files) ? files : [files];
  
  fileArray.forEach(file => {
    if (file && file.path && fs.existsSync(file.path)) {
      try {
        fs.unlinkSync(file.path);
      } catch (error) {
        console.error('Error deleting file:', error);
      }
    }
  });
};

// Middleware to validate file upload requirements
const requireFile = (fieldName) => {
  return (req, res, next) => {
    if (!req.file && !req.files) {
      return res.status(400).json({
        success: false,
        message: `${fieldName} file is required`
      });
    }
    next();
  };
};

// Middleware to process uploaded files and add to request
const processUploadedFiles = (req, res, next) => {
  if (req.file) {
    req.uploadedFile = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      path: req.file.path,
      size: req.file.size,
      mimeType: req.file.mimetype
    };
  }

  if (req.files && req.files.length > 0) {
    req.uploadedFiles = req.files.map(file => ({
      filename: file.filename,
      originalName: file.originalname,
      path: file.path,
      size: file.size,
      mimeType: file.mimetype
    }));
  }

  next();
};

// Middleware to validate image files specifically
const validateImageFile = (req, res, next) => {
  const imageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  
  if (req.file && !imageTypes.includes(req.file.mimetype)) {
    deleteUploadedFiles(req.file);
    return res.status(400).json({
      success: false,
      message: 'Only image files (JPEG, PNG, GIF, WebP) are allowed'
    });
  }

  if (req.files) {
    const invalidFiles = req.files.filter(file => !imageTypes.includes(file.mimetype));
    if (invalidFiles.length > 0) {
      deleteUploadedFiles(req.files);
      return res.status(400).json({
        success: false,
        message: 'Only image files (JPEG, PNG, GIF, WebP) are allowed'
      });
    }
  }

  next();
};

// Middleware to validate document files specifically
const validateDocumentFile = (req, res, next) => {
  const documentTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain'
  ];
  
  if (req.file && !documentTypes.includes(req.file.mimetype)) {
    deleteUploadedFiles(req.file);
    return res.status(400).json({
      success: false,
      message: 'Only document files (PDF, DOC, DOCX, TXT) are allowed'
    });
  }

  if (req.files) {
    const invalidFiles = req.files.filter(file => !documentTypes.includes(file.mimetype));
    if (invalidFiles.length > 0) {
      deleteUploadedFiles(req.files);
      return res.status(400).json({
        success: false,
        message: 'Only document files (PDF, DOC, DOCX, TXT) are allowed'
      });
    }
  }

  next();
};

// Cleanup old temporary files
const cleanupTempFiles = () => {
  const tempDir = 'uploads/temp';
  const maxAge = 24 * 60 * 60 * 1000; // 24 hours

  if (fs.existsSync(tempDir)) {
    fs.readdir(tempDir, (err, files) => {
      if (err) return;

      files.forEach(file => {
        const filePath = path.join(tempDir, file);
        fs.stat(filePath, (err, stats) => {
          if (err) return;

          if (Date.now() - stats.mtime.getTime() > maxAge) {
            fs.unlink(filePath, (err) => {
              if (err) console.error('Error deleting temp file:', err);
            });
          }
        });
      });
    });
  }
};

// Run cleanup every hour
setInterval(cleanupTempFiles, 60 * 60 * 1000);

module.exports = {
  upload,
  uploadConfigs,
  handleUploadError,
  deleteUploadedFiles,
  requireFile,
  processUploadedFiles,
  validateImageFile,
  validateDocumentFile,
  cleanupTempFiles
};

