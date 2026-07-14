import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Increase payload size limit to handle base64 image data
app.use(express.json({ limit: "20mb" }));

// Initialize Google GenAI
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Helper to fetch and convert any image URL or handle base64 data to get Gemini part
async function getBase64ImagePart(imageUrl: string) {
  if (imageUrl.startsWith("data:")) {
    const matches = imageUrl.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/);
    if (matches) {
      return {
        inlineData: {
          mimeType: matches[1],
          data: matches[2],
        },
      };
    }
  }

  // Remote URL
  const response = await fetch(imageUrl);
  if (!response.ok) {
    throw new Error(`Failed to fetch remote image: ${response.statusText}`);
  }
  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const mimeType = response.headers.get("content-type") || "image/jpeg";
  return {
    inlineData: {
      mimeType,
      data: buffer.toString("base64"),
    },
  };
}

// Endpoint to analyze product images and generate detailed info
app.post("/api/analyze-image", async (req, res) => {
  const { imageUrl, mode = "product" } = req.body;

  if (!imageUrl) {
    return res.status(400).json({ error: "imageUrl is required" });
  }

  try {
    const imagePart = await getBase64ImagePart(imageUrl);

    if (mode === "slide") {
      // Analyze for a slide innovator in the Hero section
      const prompt = `Analyze this student innovation product image from the Agro-Marine / agricultural / marine / fisheries / technology context.
Generate realistic student innovation metadata in INDONESIAN for the Universitas Teuku Umar Meulaboh context:
1. A descriptive, catchy product name (productName).
2. The names of the student creators (name), e.g., "Yusuf Al-Farabi & Kelompok" or "Siti Aminah & Tim".
3. A fitting major/faculty at Universitas Teuku Umar (major), e.g., "Teknologi Hasil Perikanan (FPIK UTU)" or "Agroteknologi (FP UTU)".
4. A highly descriptive, professional description/impact statement (impact) of 2-3 sentences outlining the product, materials used, social-ecological benefit, and how it empowers local farmers or fishermen in Meulaboh, Aceh Barat.
5. A realistic student achievement/competition badge (badge), e.g., "Juara 1 Inovasi Aceh 2025" or "PIMNAS Gold Medal".

Provide your response strictly in the specified JSON schema.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [imagePart, { text: prompt }],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              productName: { type: Type.STRING, description: "Nama produk inovasi mahasiswa" },
              name: { type: Type.STRING, description: "Nama inovator utama atau nama kelompok" },
              major: { type: Type.STRING, description: "Jurusan atau Program Studi di Universitas Teuku Umar" },
              impact: { type: Type.STRING, description: "Deskripsi lengkap dampak produk dan khasiat kegunaan dalam Bahasa Indonesia" },
              badge: { type: Type.STRING, description: "Prestasi / Gelar penghargaan" },
            },
            required: ["productName", "name", "major", "impact", "badge"],
          },
        },
      });

      const responseText = response.text || "{}";
      const result = JSON.parse(responseText.trim());
      return res.json(result);
    } else {
      // General product submit form mode
      const prompt = `Analyze this product image. It is an innovation from a student at Universitas Teuku Umar (UTU) Meulaboh.
Generate realistic and complete product marketplace data in INDONESIAN:
1. Product Name (name) - e.g. "ChitoGlucan Krupuk Rumput Laut", "Pala Essential Oil", "AlgaGrow Pupuk Organik".
2. Category (category) - must be exactly one of: "Agro-Marine", "Olahan Makanan", "Teknologi", "Kerajinan", "Jasa".
3. Reasonable price in Rupiah (price) - as an integer number (e.g. 15000, 25000, 50000, up to 150000).
4. Detailed Product Description (description) - a comprehensive text explaining what the product is, its main ingredients/technology, benefits, and why customers should buy it.
5. Maker Name (makerName) - name of the student or group leader (e.g. "Dahlia Safitri & Kelompok").
6. Maker Major (makerMajor) - program study at UTU (e.g. "Ilmu Kelautan, UTU 2024" or "Teknik Mesin, UTU 2023").
7. Social & Ecological Impact (impact) - how the product helps the economy or ecology of local agricultural/coastal communities in Aceh Barat.
8. Origin of development (origin) - e.g. "Program Mahasiswa Wirausaha (PMW) UTU 2025" or "Program Kreativitas Mahasiswa (PKM) Belmawa".
9. Funding source (fundingSource) - e.g. "Hibah Rektor UTU" or "Bantuan Belmawa Kemendikbudristek".
10. Realistic Awards (awards) - an array of 1-2 realistic achievements/prizes.
11. Achievement Badge (badge) - e.g. "Finalis Kewirausahaan", "Juara Terbaik 2", "none".

Provide your response strictly in the specified JSON schema.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [imagePart, { text: prompt }],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              category: { type: Type.STRING },
              price: { type: Type.INTEGER },
              description: { type: Type.STRING },
              makerName: { type: Type.STRING },
              makerMajor: { type: Type.STRING },
              impact: { type: Type.STRING },
              origin: { type: Type.STRING },
              fundingSource: { type: Type.STRING },
              awards: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              badge: { type: Type.STRING },
            },
            required: [
              "name",
              "category",
              "price",
              "description",
              "makerName",
              "makerMajor",
              "impact",
              "origin",
              "fundingSource",
              "awards",
              "badge",
            ],
          },
        },
      });

      const responseText = response.text || "{}";
      const result = JSON.parse(responseText.trim());
      return res.json(result);
    }
  } catch (error) {
    console.error("AI Image Analysis Error:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Internal Server Error analyzing image.",
    });
  }
});

// Setup Vite development server or serve static assets in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
