import multer from 'multer';

// Buffer in memory — stream to Cloudinary in controller, no disk writes
const storage = multer.memoryStorage();

export const uploadSingle = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file) {
      cb(new Error('No file provided'));
      return;
    }
    cb(null, true);
  },
}).single('file');
