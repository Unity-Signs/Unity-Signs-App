import { NextResponse } from "next/server";

export const runtime = "nodejs";

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function POST(request: Request) {
  const apiKey = process.env.Google_API_Key || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "L’analyse IA n’est pas configurée. Ajoutez GEMINI_API_KEY dans les variables d’environnement." },
      { status: 503 }
    );
  }

  let body: { image?: unknown; mimeType?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête JSON invalide." }, { status: 400 });
  }

  if (typeof body.image !== "string" || typeof body.mimeType !== "string" ||
      !ALLOWED_MIME_TYPES.has(body.mimeType)) {
    return NextResponse.json({ error: "Image JPEG, PNG ou WebP requise." }, { status: 400 });
  }

  const image = body.image.replace(/^data:[^;]+;base64,/, "");
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(image) || Buffer.byteLength(image, "base64") > MAX_IMAGE_BYTES) {
    return NextResponse.json({ error: "Image invalide ou trop volumineuse (4 Mo maximum)." }, { status: 413 });
  }

  try {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          contents: [{
            parts: [
              {
                text: "Tu es un assistant d'observation visuelle pour un projet éducatif sur la langue des signes française (LSF). Analyse uniquement les éléments visibles de cette image : présence et position des mains, orientation approximative, configuration visible, qualité/cadrage de l'image. Une image fixe ne permet pas de reconnaître de façon fiable un signe LSF : le mouvement, les expressions du visage, le corps et le contexte grammatical comptent. N'invente jamais un mot, une traduction, un signe ou un niveau de confiance. Si le signe ne peut pas être identifié sans ambiguïté, dis-le clairement. Réponds en français en 3 rubriques courtes : « Observation », « Limites », « Étape suivante ». Précise qu'il s'agit d'une aide expérimentale et non d'une traduction."
              },
              { inline_data: { mime_type: body.mimeType, data: image } }
            ]
          }],
          generationConfig: { temperature: 0.1, maxOutputTokens: 350 }
        })
      }
    );

    const result = await response.json();
    if (!response.ok) {
      console.error("Gemini API error:", result?.error?.message ?? response.status);
      return NextResponse.json({ error: "Le service IA est momentanément indisponible." }, { status: 502 });
    }

    const text = result?.candidates?.[0]?.content?.parts
      ?.map((part: { text?: string }) => part.text ?? "")
      .join("\n")
      .trim();

    if (!text) {
      return NextResponse.json({ error: "L’IA n’a pas pu analyser cette image." }, { status: 502 });
    }

    return NextResponse.json({ analysis: text, model: "gemini-2.5-flash-lite" });
  } catch (error) {
    console.error("Analysis request failed:", error);
    return NextResponse.json({ error: "Impossible de contacter le service IA." }, { status: 502 });
  }
}
