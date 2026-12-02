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
    ? "Tu es un assistant expérimental chargé de tenter une TRADUCTION de la langue des signes française (LSF) vers le français écrit à partir de cette vidéo. Ta tâche prioritaire est linguistique : repère les signes successifs, leur sens possible, leur ordre, les marqueurs non manuels utiles (visage, regard, mouvements du corps) et le contexte visible, puis restitue le message en français de façon fidèle, sans résumé, commentaire ni ajout. Respecte le sens et les nuances du message signé ; ne fais pas une description des mouvements, de la caméra, du cadrage ou de l'apparence de la personne. Ne transforme pas chaque geste isolé en mot français si la structure LSF ne le justifie pas. N'invente aucun signe ni contenu pour compléter une phrase. Si la séquence est trop courte, ambiguë ou si les signes ne sont pas reconnaissables, réponds exactement et sobrement : « Traduction non déterminable avec fiabilité à partir de cette vidéo. » Si seule une partie est identifiable, traduis uniquement cette partie et marque le reste « [passage non identifié] ». Format de réponse obligatoire : « Traduction française : » puis le texte traduit, ou le message d'incertitude ci-dessus. N'ajoute aucune autre rubrique. Précise brièvement, uniquement si nécessaire, que le résultat est expérimental et doit être vérifié par une personne compétente en LSF."
    : "Tu dois tenter d'identifier le message en LSF représenté sur cette image et le traduire en français uniquement si le signe est identifiable sans spéculation. Une image fixe ne montre pas le mouvement et ne suffit souvent pas à reconnaître un signe : dans ce cas, réponds exactement « Traduction non déterminable à partir de cette image seule. » Ne décris pas le cadrage ni la position des mains. N'invente jamais de traduction. Format : « Traduction française : » suivi du texte, ou du message d'incertitude.";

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
