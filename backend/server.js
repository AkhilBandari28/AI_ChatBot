// import express from "express";
// import cors from "cors";
// import dotenv from "dotenv";
// import OpenAI from "openai";

// dotenv.config();

// const app = express();
// app.use(cors());
// app.use(express.json());

// const openai = new OpenAI({
//   apiKey: process.env.OPENAI_API_KEY,
// });

// app.post("/api/chat", async (req, res) => {
//   const { message } = req.body;
//   try {
//     const response = await openai.chat.completions.create({
//       model: "gpt-4o-mini",
//       messages: [{ role: "user", content: message }],
//     });

//     res.json({ reply: response.choices[0].message.content });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Error generating response" });
//   }
// });

// app.listen(5000, () => console.log("✅ Server running on http://localhost:5000"));


// !=====================================


import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

if (!process.env.GEMINI_API_KEY) {
  console.error("Missing GEMINI_API_KEY in .env. Add GEMINI_API_KEY=AIzaSy... and restart.");
  process.exit(1);
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// preferred models to try (order matters)
const PREFERRED_MODELS = [
  "gemini-2.5-flash",
  "gemini-2.5-pro",
  "gemini-2.5-flash-lite",
  "gemini-1.5-flash" // last-resort fallback
];

// cache working model id for the process lifetime
let cachedModelId = null;

/**
 * Try to find a working model that supports generateContent.
 * - First tries PREFERRED_MODELS
 * - If none works, calls listModels() and probes returned models
 */
async function findWorkingModel() {
  // quick probe helper
  const probe = async (modelId) => {
    try {
      const candidate = genAI.getGenerativeModel({ model: modelId });
      // small probe; if this throws, model not supported for generateContent
      const probeResult = await candidate.generateContent("Hello");
      // if we get a response without throwing, assume usable
      return !!probeResult;
    } catch (err) {
      return false;
    }
  };

  // Try preferred list first
  for (const id of PREFERRED_MODELS) {
    try {
      const ok = await probe(id);
      if (ok) {
        console.log("Using preferred model:", id);
        return id;
      } else {
        console.warn("Preferred model not usable:", id);
      }
    } catch (err) {
      console.warn("Error probing preferred model", id, err?.message ?? err);
    }
  }

  // Fallback: list models available to this key
  console.log("Probing available models via listModels()...");
  try {
    // genAI.listModels() is an async iterable in some SDK versions
    const available = [];
    for await (const m of genAI.listModels()) {
      // Attempt to get canonical name
      // SDK returns different shapes: m.name or m.model or m
      const name = (m && (m.name || m.model)) || String(m);
      if (!name) continue;
      // strip leading "models/" if present
      const cleaned = name.replace(/^models\//, "");
      available.push(cleaned);
    }

    console.log("Models visible to this key:", available);

    for (const modelId of available) {
      try {
        const ok = await probe(modelId);
        if (ok) {
          console.log("Found usable model from listModels():", modelId);
          return modelId;
        }
      } catch (err) {
        // ignore and continue
      }
    }

    throw new Error("No available model supports generateContent for this API key.");
  } catch (err) {
    console.error("Error while listing/probing models:", err);
    throw err;
  }
}

/**
 * Normalize possible SDK responses to a single string reply.
 * Supports:
 * - result.response.text() (function)
 * - result.response.text (string)
 * - result.output[0].content[*].text or .text
 * - result?.candidates or other shapes
 */
function extractTextFromResult(result) {
  try {
    // case: result.response && response.text is a function (some SDK versions)
    if (result?.response && typeof result.response.text === "function") {
      return result.response.text();
    }

    // case: result.response.text is a string
    if (result?.response && typeof result.response.text === "string") {
      return result.response.text;
    }

    // case: v1 response shapes with output array
    if (Array.isArray(result?.output) && result.output.length > 0) {
      // content could be nested array of objects
      const first = result.output[0];
      if (Array.isArray(first?.content)) {
        // find first text-like chunk
        for (const chunk of first.content) {
          if (typeof chunk?.text === "string") return chunk.text;
          // some chunks put text under 'text'
          if (chunk?.type === "output_text" && typeof chunk?.text === "string") return chunk.text;
        }
      }
      if (typeof first?.text === "string") {
        return first.text;
      }
    }

    // fallback: if the SDK sometimes returns 'candidates'
    if (Array.isArray(result?.candidates) && result.candidates.length > 0) {
      const c = result.candidates[0];
      if (typeof c?.content === "string") return c.content;
      if (typeof c?.text === "string") return c.text;
    }

    // as last resort stringify the object
    return JSON.stringify(result);
  } catch (err) {
    return String(result);
  }
}

app.post("/api/chat", async (req, res) => {
  const { message } = req.body ?? {};
  if (!message || typeof message !== "string") {
    return res.status(400).json({ error: "Invalid request: `message` string required" });
  }

  try {
    if (!cachedModelId) {
      // discover a working model and cache it
      cachedModelId = await findWorkingModel();
    }

    const model = genAI.getGenerativeModel({ model: cachedModelId });
    const result = await model.generateContent(message);

    const replyText = extractTextFromResult(result) ?? "Sorry, I couldn't generate a reply.";
    res.json({ reply: replyText });
  } catch (err) {
    console.error("❌ Gemini API Error:", err);
    // helpful debug in response (do NOT include full error in production)
    const status = err?.status ?? 500;
    res.status(500).json({
      error: "Gemini API error",
      message: err?.message ?? String(err),
      suggestion: "If you see a 404 for a model, enable the model for your project or try a different model id. Run the server and check logs for available models."
    });
  }
});

const PORT = process.env.PORT ? Number(process.env.PORT) : 5000;
app.listen(PORT, () => console.log(`🚀 Gemini Server running on http://localhost:${PORT}`));

