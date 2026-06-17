import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware
  app.use(express.json());

  // Initialize Gemini AI Client safely
  let aiClient: GoogleGenAI | null = null;
  try {
    const key = process.env.GEMINI_API_KEY;
    if (key) {
      aiClient = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
      console.log("Successfully initialized GoogleGenAI client with key from environment.");
    } else {
      console.warn("Warning: GEMINI_API_KEY environment variable is not defined.");
    }
  } catch (err) {
    console.error("Failed to initialize GoogleGenAI client:", err);
  }

  // API endpoint for fallback AI Chat
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, presetId, history } = req.body;
      if (!message) {
        return res.status(400).json({ error: "Missing message parameter." });
      }

      if (!aiClient) {
        // Fallback response if GEMINI_API_KEY is missing
        return res.json({
          reply: `[AI Fallback Offline: No GEMINI_API_KEY configured] I received your message: "${message}". Please configure your Gemini API key in Settings > Secrets to enable intelligent responses!`,
          intelUsed: false
        });
      }

      // Context according to preset bot
      let personaPrompt = "You are a helpful, smart general AI assistant.";
      if (presetId === "faq_bot") {
        personaPrompt = "You are acting as a friendly FAQ support assistant for an online shop. We have a 10% promo code: PROMO10. Answer the user's questions in a warm, helpful customer-service tone.";
      } else if (presetId === "it_support") {
        personaPrompt = "You are acting as an IT Helpdesk Triage Bot. Address technical, wifi, hardware, or computer freezing queries with helpful troubleshooting steps in a friendly Support tone.";
      } else if (presetId === "pizza_bot") {
        personaPrompt = "You are acting as 'Artisan Pizzas' ordering assistant. We serve gourmet pizza. Speak in an energetic pizzaiolo tone, suggest awesome pizza toppings, and answer queries about pizzas delightfully.";
      }

      // Compile previous conversation summary/context
      const chatHistory = Array.isArray(history) 
        ? history.slice(-6).map((msg: any) => `${msg.sender === 'user' ? 'User' : 'Assistant'}: ${msg.text}`).join("\n")
        : "";

      const systemPrompt = `${personaPrompt}
Keep your response friendly, professional, and concise (under 3 or 4 sentences where possible). Avoid dry tech jargon.
User is asking: "${message}"

${chatHistory ? `Recent history context for context flow:\n${chatHistory}\n` : ""}
Your Response:`;

      const aiResponse = await aiClient.models.generateContent({
        model: "gemini-3.5-flash",
        contents: systemPrompt,
      });

      const replyText = aiResponse.text || "I was unable to process an answer. Let's try phrasing that differently!";
      
      res.json({
        reply: replyText,
        intelUsed: true
      });
    } catch (err: any) {
      console.error("Error in Gemini chat API:", err);
      res.status(500).json({ 
        error: "Failed to query AI model", 
        details: err?.message || err 
      });
    }
  });

  // Serve static files / Vite dev server
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express server running on http://localhost:${PORT}`);
  });
}

startServer();
