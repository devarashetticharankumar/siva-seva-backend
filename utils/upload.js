// const { S3Client, PutObjectCommand } = require("@aws-sdk/client-s3");
// const multer = require("multer");
// const sharp = require("sharp");
// const path = require("path");
// const fs = require("fs").promises;

// // Configure AWS S3
// const s3Client =
//   process.env.USE_S3 === "true"
//     ? new S3Client({
//         credentials: {
//           accessKeyId: process.env.AWS_ACCESS_KEY_ID,
//           secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
//         },
//         region: process.env.AWS_REGION,
//       })
//     : null;

// // Configure multer for local storage
// const storage = multer.diskStorage({
//   destination: "./uploads/",
//   filename: (req, file, cb) => {
//     cb(null, `${Date.now()}-${file.originalname}`);
//   },
// });

// const upload = multer({
//   storage,
//   limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
//   fileFilter: (req, file, cb) => {
//     const filetypes = /jpeg|jpg|png|mp4/;
//     const mimetype = filetypes.test(file.mimetype);
//     const extname = filetypes.test(
//       path.extname(file.originalname).toLowerCase()
//     );
//     if (mimetype && extname) return cb(null, true);
//     cb(new Error("Invalid file type. Only JPEG, PNG, and MP4 allowed."));
//   },
// });

// const uploadFile = async (file) => {
//   const fileName = `${Date.now()}-${file.originalname}`;
//   let webpBuffer = null;

//   // Convert images to WebP
//   if (file.mimetype.startsWith("image/")) {
//     webpBuffer = await sharp(file.path)
//       .resize({ width: 800 }) // Resize for optimization
//       .webp({ quality: 80 })
//       .toBuffer();
//   }

//   if (process.env.USE_S3 === "true") {
//     const params = {
//       Bucket: process.env.S3_BUCKET_NAME,
//       Key: file.mimetype.startsWith("image/")
//         ? `images/${fileName}.webp`
//         : `videos/${fileName}`,
//       Body: file.mimetype.startsWith("image/")
//         ? webpBuffer
//         : await fs.readFile(file.path),
//       ContentType: file.mimetype.startsWith("image/")
//         ? "image/webp"
//         : file.mimetype,
//       ACL: "public-read",
//     };
//     await s3Client.send(new PutObjectCommand(params));
//     const url = `https://${process.env.S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${params.Key}`;
//     if (!file.mimetype.startsWith("image/")) await fs.unlink(file.path);
//     return {
//       url,
//       type: file.mimetype.startsWith("image/") ? "image" : "video",
//     };
//   } else {
//     const localPath = file.mimetype.startsWith("image/")
//       ? `images/${fileName}.webp`
//       : `videos/${fileName}`;
//     if (file.mimetype.startsWith("image/")) {
//       await sharp(file.path)
//         .resize({ width: 800 })
//         .webp({ quality: 80 })
//         .toFile(`./uploads/${localPath}`);
//       await fs.unlink(file.path);
//     }
//     return {
//       url: `${process.env.FRONTEND_URL}/uploads/${localPath}`,
//       type: file.mimetype.startsWith("image/") ? "image" : "video",
//     };
//   }
// };

// module.exports = { upload, uploadFile };

const { S3Client } = require("@aws-sdk/client-s3");
const multer = require("multer");
const multerS3 = require("multer-s3");
const path = require("path");

const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const upload = multer({
  storage: multerS3({
    s3,
    bucket: process.env.S3_BUCKET_NAME,
    metadata: (req, file, cb) => {
      cb(null, { fieldName: file.fieldname });
    },
    key: (req, file, cb) => {
      const folder = req.baseUrl.includes("gallery") ? "gallery" : "events";
      const ext = path.extname(file.originalname);
      cb(null, `${folder}/${Date.now()}${ext}`);
    },
  }),
  fileFilter: (req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/png", "video/mp4"];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Only JPEG, PNG, and MP4 are allowed."));
    }
  },
  limits: { fileSize: 500 * 1024 * 1024 }, // 10MB limit
});

const uploadFile = async (file) => {
  return {
    type: file.mimetype.startsWith("image") ? "image" : "video",
    url: file.location,
  };
};

module.exports = { upload, uploadFile };
