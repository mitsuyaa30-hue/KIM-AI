import "dotenv/config";
import express from "express";
import OpenAI from "openai";
import rateLimit from "express-rate-limit";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;
const MODEL = process.env.OPENAI_MODEL || "gpt-6.3-astra";
const webSearchEnabled = process.env.ENABLE_WEB_SEARCH === "true";

app.use(express.json({ limit: "100kb" }));
app.use(express.static(path.join(__dirname, "public")));
app.use("/api/", rateLimit({ windowMs: 60_000, limit: 25, standardHeaders: true, legacyHeaders: false }));

function client() {
  if (!process.env.OPENAI_API_KEY) {
    const e = new Error("Server belum dikonfigurasi. Pengelola perlu mengisi OPENAI_API_KEY pada environment variables.");
    e.status = 503;
    throw e;
  }
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

app.get("/api/status", (_req, res) => {
  res.json({ ready: Boolean(process.env.OPENAI_API_KEY), model: MODEL, webSearch: webSearchEnabled });
});

app.post("/api/chat", async (req, res) => {
  try {
    const ai = client();
    const messages = Array.isArray(req.body.messages) ? req.body.messages.slice(-20) : [];
    if (!messages.length) return res.status(400).json({ error: "Pesan belum diisi." });

    const input = messages.map(m => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: String(m.content || "").slice(0, 6000)
    })).filter(m => m.content.trim());

    const tools = webSearchEnabled ? [{ type: "web_search" }] : [];
    const response = await ai.responses.create({
      model: MODEL,
      instructions: "Kamu adalah KIM AI, asisten yang membantu, akurat, jelas, dan menjawab dalam bahasa pengguna. Jawab pertanyaan dengan konteks percakapan. Untuk informasi yang berubah atau membutuhkan sumber terbaru, gunakan web search bila tersedia. Jangan mengarang fakta atau sumber. Jika tidak yakin, jelaskan batasannya.",
      input,
      ...(tools.length ? { tools } : {})
    });
    res.json({ reply: response.output_text || "Maaf, belum ada jawaban yang dapat ditampilkan." });
  } catch (e) {
    console.error("Chat error:", e.message);
    res.status(e.status || 500).json({ error: e.message || "Terjadi kesalahan saat menghubungi AI." });
  }
});

app.post("/api/animation", async (req, res) => {
  try {
    const ai = client();
    const prompt = String(req.body.prompt || "").trim().slice(0, 1200);
    if (!prompt) return res.status(400).json({ error: "Deskripsi animasi belum diisi." });

    const response = await ai.responses.create({
      model: MODEL,
      instructions: `Buat rancangan adegan animasi web dari deskripsi pengguna. Kembalikan HANYA JSON valid:
{"title":"judul singkat","description":"deskripsi singkat","duration":7,"background":"#10152e","objects":[{"type":"circle","label":"","color":"#8b5cf6","x":50,"y":50,"size":70,"motion":"float"}]}
Aturan: 3 sampai 8 objek; type hanya circle, square, star, text; motion hanya float, orbit, pulse, drift; x/y angka 5-95; size 18-130; duration 4-12; semua warna hex 6 digit. Buat komposisi yang menarik, variasi ukuran, warna, posisi, dan gerakan. Jangan keluarkan HTML/CSS/JavaScript atau URL. Konten harus aman untuk semua umur.`,
      input: prompt,
      text: { format: { type: "json_object" } }
    });

    const scene = JSON.parse(response.output_text || "{}");
    if (!Array.isArray(scene.objects)) throw new Error("Model mengembalikan format scene yang tidak valid.");
    scene.objects = scene.objects.slice(0, 8).map(o => ({
      type: ["circle","square","star","text"].includes(o.type) ? o.type : "circle",
      label: String(o.label || "").slice(0, 24),
      color: /^#[0-9a-fA-F]{6}$/.test(o.color) ? o.color : "#8b5cf6",
      x: clamp(o.x, 5, 95, 50),
      y: clamp(o.y, 5, 95, 50),
      size: clamp(o.size, 18, 130, 60),
      motion: ["float","orbit","pulse","drift"].includes(o.motion) ? o.motion : "float"
    }));
    scene.title = String(scene.title || "KIM Motion").slice(0, 60);
    scene.description = String(scene.description || prompt).slice(0, 180);
    scene.duration = clamp(scene.duration, 4, 12, 7);
    scene.background = /^#[0-9a-fA-F]{6}$/.test(scene.background) ? scene.background : "#10152e";
    res.json({ scene });
  } catch (e) {
    console.error("Animation error:", e.message);
    res.status(e.status || 500).json({ error: e.message || "Gagal membuat animasi." });
  }
});

function clamp(value, min, max, fallback) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : fallback;
}

app.listen(PORT, () => console.log(`KIM AI berjalan pada port ${PORT}`));
