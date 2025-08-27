import formidable from "formidable";
import fs from "fs";
import dotenv from "dotenv";

dotenv.config();

export const config = {
  api: {
    bodyParser: false, // disable default parser for file uploads
  },
};

// Middleware: check API key
function checkApiKey(req) {
  const key = req.headers["x-api-key"];
  return key && key === process.env.API_KEY;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!checkApiKey(req)) {
    return res.status(403).json({ error: "Unauthorized - Invalid API Key" });
  }

  const form = formidable({ multiples: false });

  form.parse(req, async (err, fields, files) => {
    if (err) {
      return res.status(500).json({ error: "File parsing error" });
    }

    const file = files.file;
    if (!file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const fileBuffer = fs.readFileSync(file.filepath);
    const encodedString = fileBuffer.toString("base64");

    const payload = {
      filename: file.originalFilename,
      mimetype: file.mimetype,
      size: file.size,
      encodedData: encodedString,
    };

    return res.json(payload);
  });
}
