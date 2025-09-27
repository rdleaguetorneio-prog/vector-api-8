import formidable from "formidable";
import fs from "fs";
import potrace from "potrace";
import { promisify } from "util";

export const config = {
  api: { bodyParser: false },
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const form = formidable({ multiples: false });
  form.parse(req, async (err, fields, files) => {
    if (err) return res.status(500).json({ error: "Erro ao processar upload" });

    const filePath = files.file[0].filepath;
    const steps = parseInt(fields.steps?.[0] || "16", 10);

    const trace = promisify(potrace.posterize);
    try {
      const svg = await trace(filePath, { steps });
      res.setHeader("Content-Type", "image/svg+xml");
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.send(svg);
    } catch (e) {
      res.status(500).json({ error: "Erro ao vetorizar", details: e.message });
    } finally {
      try { fs.unlinkSync(filePath); } catch {}
    }
  });
}
