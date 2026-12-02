import { NextResponse } from "next/server";

export const runtime = "nodejs";

const MAX_MEDIA_BYTES = 4 * 1024 * 1024;
const ALLOWED_VIDEO_TYPES = new Set(["video/mp4", "video/webm", "video/quicktime", "video/mov"]);
const GEMINI_VIDEO_MIME_TYPES = new Set(["video/mp4", "video/webm", "video/mov"]);
const GEMINI_MODEL = "gemini-3.5-flash-lite";

function extractText(result: any) {
  return result?.candidates?.[0]?.content?.parts
    ?.map((part: { text?: string }) => part.text ?? "")
    .join("\n")
    .trim();
}

async function askGemini(mimeType: string, data: string, kind: "video" | "image") {
  const apiKey = process.env.Google_API_Key || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "L’analyse IA n’est pas configurée. Ajoutez Google_API_Key (ou GEMINI_API_KEY) dans les variables d’environnement Vercel." },
      { status: 503 }
    );
  }

  const instruction = kind === "video"
    ? "Tu es un assistant d'observation vidéo pour un projet éducatif consacré à la langue des signes française (LSF). Observe la séquence dans le temps : mouvements et trajectoires des mains, configurations et orientations visibles, changements entre les deux mains, posture, expressions faciales si elles sont visibles et qualité du cadrage. Décris les éléments observables et leur évolution. N'invente jamais une traduction, un mot, un signe, une intention ou un niveau de confiance. Ne prétends pas traduire la LSF : sans modèle spécialisé et corpus validé, une observation Gemini n'est pas une traduction fiable. Si la vidéo est trop courte, floue ou incomplète, dis-le. Réponds en français avec 3 rubriques courtes : « Mouvements observés », « Limites », « Étape suivante ». Précise qu'il s'agit d'une aide expérimentale et non d'une traduction."
    : "Tu es un assistant d'observation visuelle pour un projet éducatif sur la LSF. Analyse uniquement les éléments visibles de cette image : présence et position des mains, orientation approximative, configuration visible et qualité/cadrage. Une image fixe ne permet pas de reconnaître de façon fiable un signe LSF. N'invente jamais un mot, une traduction ou un niveau de confiance. Réponds en français en 3 rubriques courtes : « Observation », « Limites », « Étape suivante ». Précise qu'il s'agit d'une aide expérimentale et non d'une traduction.";

  try {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: instruction },
              { inline_data: { mime_type: mimeType, data } }
            ]
          }],
          generationConfig: { temperature: 0.1, maxOutputTokens: kind === "video" ? 600 : 350 }
        })
      }
    );

    const result = await response.json();
    if (!response.ok) {
      const providerMessage = typeof result?.error?.message === "string" ? result.error.message : "";
      console.error("Gemini API error:", providerMessage || response.status);
      const safeMessage = providerMessage ? "Gemini a refusé la vidéo : " + providerMessage.slice(0, 500) : "Gemini a renvoyé une erreur HTTP " + response.status + ".";
      return NextResponse.json({ error: safeMessage }, { status: 502 });
    }

    const analysis = extractText(result);
    if (!analysis) {
      return NextResponse.json({ error: "Gemini n’a pas retourné d’observation exploitable." }, { status: 502 });
    }

    return NextResponse.json({ analysis, model: GEMINI_MODEL, mediaType: kind });
  } catch (error) {
    console.error("Analysis request failed:", error);
    return NextResponse.json({ error: "Impossible de contacter le service IA." }, { status: 502 });
  }
}

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") || "";

  if (contentType.includes("multipart/form-data")) {
    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      return NextResponse.json({ error: "Envoi vidéo invalide." }, { status: 400 });
    }

    const video = form.get("video");
    if (!(video instanceof File)) {
      return NextResponse.json({ error: "Sélectionnez une vidéo à analyser." }, { status: 400 });
    }
    // Browsers may append codec parameters, e.g. "video/webm;codecs=vp9".
    // Validate the media type separately and send Gemini the normalized MIME type.
    const normalizedBrowserType = video.type.split(";")[0].trim().toLowerCase();
    const extension = video.name.split(".").pop()?.toLowerCase() || "";
    const extensionMime: Record<string, string> = { mp4: "video/mp4", webm: "video/webm", mov: "video/mov" };
    const normalizedVideoType = extensionMime[extension] || (normalizedBrowserType === "video/quicktime" ? "video/mov" : normalizedBrowserType);
    if (!ALLOWED_VIDEO_TYPES.has(normalizedBrowserType) && !extensionMime[extension]) {
      return NextResponse.json({ error: "Format non pris en charge. Utilisez un vrai fichier vidéo .mp4, .webm ou .mov (pas un fichier .svg)." }, { status: 400 });
    }
    if (!GEMINI_VIDEO_MIME_TYPES.has(normalizedVideoType)) {
      return NextResponse.json({ error: "Format vidéo non reconnu par Gemini (" + normalizedVideoType + "). Réexportez le clip en MP4 ou WebM." }, { status: 400 });
    }
    if (video.size === 0 || video.size > MAX_MEDIA_BYTES) {
      return NextResponse.json({ error: "La vidéo doit peser entre 1 octet et 4 Mo. Enregistrez un clip plus court." }, { status: 413 });
    }

    const data = Buffer.from(await video.arrayBuffer()).toString("base64");
    return askGemini(normalizedVideoType, data, "video");
  }

  // Compatibilité avec l'ancien envoi d'image.
  let body: { image?: unknown; mimeType?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide. Envoyez une vidéo ou une image." }, { status: 400 });
  }
  const allowedImages = new Set(["image/jpeg", "image/png", "image/webp"]);
  if (typeof body.image !== "string" || typeof body.mimeType !== "string" || !allowedImages.has(body.mimeType)) {
    return NextResponse.json({ error: "Vidéo MP4/WebM/MOV ou image JPEG/PNG/WebP requise." }, { status: 400 });
  }
  const image = body.image.replace(/^data:[^;]+;base64,/, "");
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(image) || Buffer.byteLength(image, "base64") > MAX_MEDIA_BYTES) {
    return NextResponse.json({ error: "Image invalide ou trop volumineuse (4 Mo maximum)." }, { status: 413 });
  }
  return askGemini(body.mimeType, image, "image");
}
