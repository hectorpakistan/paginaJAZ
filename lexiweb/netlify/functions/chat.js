exports.handler = async (event) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Content-Type": "application/json"
  };

  if (event.httpMethod === "OPTIONS") return { statusCode: 200, headers, body: "" };

  try {
    const { userMessage } = JSON.parse(event.body);
    const API_KEY = process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.trim() : null;

    if (!API_KEY) {
      return { statusCode: 200, headers, body: JSON.stringify({ reply: "Error: Configura la API Key en Netlify." }) };
    }

    // Usamos el modelo 2.5 Flash que aparece en tu lista como disponible
    const MODEL = "gemini-2.5-flash"; 
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `Eres Lexi, una experta en derecho laboral de Chihuahua. Ayuda de forma humana y clara a: ${userMessage}`
          }]
        }]
      })
    });

    const data = await response.json();

    if (data.error) {
      return { 
        statusCode: 200, 
        headers, 
        body: JSON.stringify({ reply: `Error de Sistema: ${data.error.message}` }) 
      };
    }

    const botReply = data.candidates?.[0]?.content?.parts?.[0]?.text || "Lexi no pudo procesar la respuesta ahora.";

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ reply: botReply })
    };

  } catch (error) {
    return { statusCode: 500, headers, body: JSON.stringify({ reply: "Error técnico en el servidor de Lexi." }) };
  }
};