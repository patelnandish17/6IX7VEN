import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route for the callback
  app.post("/api/call", async (req, res) => {
    const { phone } = req.body;
    const webhookURL = process.env.N8N_WEBHOOK_URL;

    if (!webhookURL) {
      console.error("N8N_WEBHOOK_URL is not defined in environment variables");
      return res.status(500).json({ error: "Server configuration error" });
    }

    try {
      console.log(`[DEBUG] Triggering n8n webhook for: ${phone}`);
      const response = await fetch(webhookURL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ phone }),
      });

      if (response.ok) {
        return res.json({ 
          success: true, 
          redirectUrl: process.env.REDIRECT_URL || null 
        });
      } else {
        const errorText = await response.text();
        console.error("n8n webhook returned error:", errorText);
        
        let userFriendlyError = "n8n connection failed.";
        if (response.status === 404) {
          userFriendlyError = "Webhook not found. Use the PRODUCTION URL and ensure the workflow is ACTIVE.";
        } else if (response.status === 401 || response.status === 403) {
          userFriendlyError = "Authentication failed. Check your n8n credentials.";
        }

        return res.status(response.status).json({ 
          error: userFriendlyError,
          details: errorText 
        });
      }
    } catch (error) {
      console.error("Error calling n8n webhook:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  // Vite middleware for development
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
