exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    const { messages } = JSON.parse(event.body);
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: "Falta configurar GEMINI_API_KEY en Netlify." })
      };
    }

    const contents = messages.map((m) => {
      const parts = [];
      if (m.content) parts.push({ text: m.content });
      if (m.file && m.file.data && m.file.mimeType) {
        parts.push({
          inlineData: {
            mimeType: m.file.mimeType,
            data: m.file.data
          }
        });
      }
      return {
        role: m.role === "assistant" ? "model" : "user",
        parts
      };
    });

    const base = "https://generativelanguage.googleapis.com";
    const path = "/v1beta/models/gemini-3.5-flash-lite:generateContent?key=";
    const url = base + path + apiKey;

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{
            text: "Eres Nexus IA, un asistente completo, empático y muy útil. Responde sobre cualquier tema, analiza imágenes y documentos con claridad en español. Si detectas angustia o crisis emocional, acompaña con calidez y recuerda las líneas gratuitas de ayuda en Perú (Línea 113 opción 5)."
          }]
        },
        contents
      })
    });

    const data = await response.json();
    const reply = data?.candidates?.at(0)?.content?.parts?.at(0)?.text || ("Error API: " + (data?.error?.message || JSON.stringify(data)));

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reply })
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Error conectando con Gemini." })
    };
  }
};
