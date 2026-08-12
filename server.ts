import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // AI Processing Endpoint for Help Requests
  app.post("/api/ai/process-request", async (req, res) => {
    try {
      const { description, needs, voiceText } = req.body;

      const apiKey = process.env.GEMINI_API_KEY;
      
      const fullText = `
Categorías seleccionadas: ${(needs || []).join(", ")}
Descripción ingresada/transcrita: ${description || voiceText || "Sin descripción adicional"}
      `.trim();

      if (!apiKey) {
        // Safe fallback if key is not configured yet
        const textLower = fullText.toLowerCase();
        const isUrgent = textLower.includes("urgente") || textLower.includes("medico") || textLower.includes("salud") || textLower.includes("herido") || textLower.includes("fuego") || textLower.includes("atrapado");
        return res.json({
          summary: fullText.slice(0, 150) + (fullText.length > 150 ? "..." : ""),
          category: (needs && needs[0]) || "AYUDA GENERAL",
          urgency: isUrgent ? "ALTA" : "MEDIA",
          peopleEstimated: 1,
          recommendedActions: "Verificar ubicación exacta y contactar por teléfono o WhatsApp para coordinar ayuda."
        });
      }

      const ai = new GoogleGenAI({ 
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });

      const prompt = `
Analiza la siguiente solicitud de ayuda humanitaria/emergencia para la plataforma RED (Conectados para ayudar).
Procesa la información y devuelve estrictamente un objeto JSON con la siguiente estructura:
{
  "summary": "Resumen claro y conciso de 1-2 oraciones para colaboradores e iglesias",
  "category": "Una de: ALBERGUE, ALIMENTOS, AGUA, ROPA, ORACION, AYUDA URGENTE, TRANSPORTE, SALUD, OTRA",
  "urgency": "Una de: ALTA, MEDIA, BAJA",
  "peopleEstimated": número_estimado_de_personas_afectadas,
  "recommendedActions": "Pasos de acción recomendados para la iglesia o voluntario que atienda"
}

Información de la solicitud:
${fullText}
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json"
        }
      });

      const responseText = response.text || "{}";
      const parsed = JSON.parse(responseText);

      return res.json({
        summary: parsed.summary || fullText.slice(0, 150),
        category: parsed.category || (needs && needs[0]) || "AYUDA GENERAL",
        urgency: parsed.urgency || "MEDIA",
        peopleEstimated: parsed.peopleEstimated || 1,
        recommendedActions: parsed.recommendedActions || "Coordinar atención inicial con el solicitante."
      });
    } catch (err) {
      console.error("Error processing AI request:", err);
      return res.status(500).json({
        error: "Error procesando con IA",
        summary: req.body.description || "Solicitud de emergencia registrada",
        category: "AYUDA GENERAL",
        urgency: "MEDIA",
        peopleEstimated: 1,
        recommendedActions: "Contactar directamente para verificar necesidades."
      });
    }
  });

  // Vite middleware in development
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
    console.log(`RED Server is running on http://localhost:${PORT}`);
  });
}

startServer();
