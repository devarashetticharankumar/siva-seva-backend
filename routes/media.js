const express = require("express");
const router = express.Router();
const multer = require("multer");
const { S3Client, PutObjectCommand } = require("@aws-sdk/client-s3");
const Media = require("../models/Media");
const Event = require("../models/Event");
const authMiddleware = require("../middleware/auth");

const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const upload = multer({ storage: multer.memoryStorage() });

// Upload multiple media files (admin only)
router.post(
  "/upload",
  authMiddleware(["admin"]),
  upload.array("files", 10),
  async (req, res) => {
    try {
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({ error: "No files uploaded" });
      }
      if (!req.body.eventId) {
        return res.status(400).json({ error: "Event ID is required" });
      }

      // Verify event exists
      const event = await Event.findById(req.body.eventId);
      if (!event) {
        return res.status(404).json({ error: "Event not found" });
      }

      const uploadedFiles = [];
      for (const file of req.files) {
        const fileType = file.mimetype.startsWith("image") ? "image" : "video";
        const fileExtension = file.originalname.split(".").pop();
        const fileName = `siva-seva-youth/${Date.now()}_${file.originalname}`;

        const uploadParams = {
          Bucket: process.env.AWS_S3_BUCKET_NAME,
          Key: fileName,
          Body: file.buffer,
          ContentType: file.mimetype,
          ACL: "public-read",
        };

        await s3Client.send(new PutObjectCommand(uploadParams));

        const s3Url = `https://${process.env.AWS_S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileName}`;

        const media = new Media({
          filename: file.originalname,
          s3Url,
          type: fileType,
          uploadedBy: req.user.id,
          eventId: req.body.eventId,
        });
        await media.save();
        uploadedFiles.push({ filename: file.originalname, s3Url });
      }

      res.json({ message: "Files uploaded successfully", uploadedFiles });
    } catch (error) {
      console.error("Upload error:", error);
      res.status(500).json({ error: "Failed to upload files" });
    }
  }
);

// Get all media, optionally filtered by eventId
router.get("/", async (req, res) => {
  try {
    const query = req.query.eventId ? { eventId: req.query.eventId } : {};
    const media = await Media.find(query).sort({ uploadedAt: -1 });
    res.json(media);
  } catch (error) {
    console.error("Fetch media error:", error);
    res.status(500).json({ error: "Failed to fetch media" });
  }
});

module.exports = router;

// const express = require("express");
// const router = express.Router();
// const multer = require("multer");
// const { S3Client, PutObjectCommand } = require("@aws-sdk/client-s3");
// const Media = require("../models/Media");
// const Event = require("../models/Event");
// const authMiddleware = require("../middleware/auth");

// const s3Client = new S3Client({
//   region: process.env.AWS_REGION,
//   credentials: {
//     accessKeyId: process.env.AWS_ACCESS_KEY_ID,
//     secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
//   },
// });

// const upload = multer({ storage: multer.memoryStorage() });

// // Upload single or multiple media files (admin only)
// router.post(
//   "/upload",
//   authMiddleware(["admin"]),
//   upload.any(),
//   async (req, res) => {
//     try {
//       console.log("Upload route hit", {
//         files: req.files,
//         eventId: req.body.eventId,
//         user: req.user,
//       });

//       // Ensure files are present (single or multiple)
//       if (!req.files || req.files.length === 0) {
//         console.log("No files uploaded");
//         return res.status(400).json({ error: "No files uploaded" });
//       }
//       if (!req.body.eventId) {
//         console.log("No eventId provided");
//         return res.status(400).json({ error: "Event ID is required" });
//       }

//       // Verify event exists
//       console.log("Finding event:", req.body.eventId);
//       const event = await Event.findById(req.body.eventId);
//       if (!event) {
//         console.log("Event not found:", req.body.eventId);
//         return res.status(404).json({ error: "Event not found" });
//       }

//       const uploadedFiles = [];
//       for (const file of req.files) {
//         console.log("Processing file:", file.originalname);
//         const fileType = file.mimetype.startsWith("image") ? "image" : "video";
//         const fileExtension = file.originalname.split(".").pop();
//         const fileName = `siva-seva-youth/${Date.now()}_${file.originalname}`;

//         const uploadParams = {
//           Bucket: process.env.AWS_S3_BUCKET_NAME,
//           Key: fileName,
//           Body: file.buffer,
//           ContentType: file.mimetype,
//           ACL: "public-read",
//         };

//         console.log("Uploading to S3:", fileName);
//         await s3Client.send(new PutObjectCommand(uploadParams));

//         const s3Url = `https://${process.env.AWS_S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileName}`;
//         console.log("S3 URL:", s3Url);

//         const media = new Media({
//           filename: file.originalname,
//           s3Url,
//           type: fileType,
//           uploadedBy: req.user.id,
//           eventId: req.body.eventId,
//         });
//         console.log("Saving media to MongoDB:", media);
//         await media.save();
//         uploadedFiles.push({ filename: file.originalname, s3Url });
//       }

//       console.log("Upload complete:", uploadedFiles);
//       res.json({ message: "Files uploaded successfully", uploadedFiles });
//     } catch (error) {
//       console.error("Upload error:", error.message, error.stack);
//       res
//         .status(500)
//         .json({ error: "Failed to upload files", details: error.message });
//     }
//   }
// );

// // Get all media, optionally filtered by eventId
// router.get("/", async (req, res) => {
//   try {
//     const query = req.query.eventId ? { eventId: req.query.eventId } : {};
//     const media = await Media.find(query).sort({ uploadedAt: -1 });
//     res.json(media);
//   } catch (error) {
//     console.error("Fetch media error:", error);
//     res.status(500).json({ error: "Failed to fetch media" });
//   }
// });

// module.exports = router;
