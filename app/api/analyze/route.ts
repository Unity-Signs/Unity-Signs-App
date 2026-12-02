import { NextResponse } from "next/server";

export const runtime = "nodejs";

const MAX_MEDIA_BYTES = 4 * 1024 * 1024;
const ALLOWED_VIDEO_TYPES = new Set(["video/mp4", "video/webm", "video/quicktime", "video/mov"]);
const GEMINI_VIDEO_MIME_TYPES = new Set(["video/mp4", "video/webm", "video/mov"]);
const GEMINI_MODEL = "gemini-3.5-flash-lite";
const REFERENCE_BASE_URL = "https://rifcykzgfhmqivkbahoj.supabase.co/storage/v1/object/public/VIDEO/";
const LSF_REFERENCES = [
  ["Bonjour", "Politesse/Bonjour.mp4"], ["Merci", "Politesse/Merci.mp4"],
  ["Au revoir", "Politesse/Au revoir.mp4"], ["À tout à l'heure", "Politesse/a tout a l'heure.mp4"],
  ["Bon appétit", "Politesse/bon appetit.mp4"], ["Bon week-end", "Politesse/Bon week-end.mp4"],
  ["Bonne journée", "Politesse/Bonne journee.mp4"], ["Bonne soirée", "Politesse/Bonne soiree.mp4"],
  ["Ça a l'air bon", "Politesse/ca a l'air bon.mp4"], ["Bébé", "Famille/bebe.mp4"],
  ["Enfant", "Famille/enfant.mp4"], ["Frère", "Famille/frere.mp4"],
  ["Grand-mère", "Famille/grandmere.mp4"], ["Grand-père", "Famille/granpere.mp4"],
  ["Mère", "Famille/mere.mp4"], ["Père", "Famille/pere.mp4"], ["Sœur", "Famille/soeur.mp4"],
  ["Avez-vous le numéro de votre médecin ?", "Aide/avez vous le numero de votre medecin.mp4"],
  ["Numéro de téléphone de votre famille", "Aide/numero de telephone de votre famille.mp4"],
  ["Où avez-vous mal ?", "Aide/ou avez vous mal.mp4"]
] as const;

async function loadReferenceVideos() {
  const references: { word: string; data: string }[] = [];
  let totalBytes = 0;
  for (let i = 0; i < LSF_REFERENCES.length; i += 4) {
    const batch = await Promise.all(LSF_REFERENCES.slice(i, i + 4).map(async ([word, path]) => {
      try {
        const url = REFERENCE_BASE_URL + path.split("/").map(encodeURIComponent).join("/");
        const response = await fetch(url, { signal: AbortSignal.timeout(10000), cache: "force-cache" });
        if (!response.ok) return null;
        const size = Number(response.headers.get("content-length") || 0);
        if (size > 2 * 1024 * 1024) return null;
        const bytes = Buffer.from(await response.arrayBuffer());
        if (!bytes.length || bytes.length > 2 * 1024 * 1024) return null;
        return { word, data: bytes.toString("base64"), size: bytes.length };
      } catch { return null; }
    }));
    for (const item of batch) {
      if (!item || totalBytes + item.size > 9 * 1024 * 1024) continue;
      totalBytes += item.size;
      references.push({ word: item.word, data: item.data });
    }
  }
  return references;
}


function extractText(result: any) {
  return result?.candidates?.[0]?.content?.parts
    ?.map((part: { text?: string }) => part.text ?? "")
    .join("\n")
    .trim();
}

async function askGemini(mimeType: string, data: string, kind: "video" | "image", references: { word: string; data: string }[] = []) {
  const apiKey = process.env.Google_API_Key || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "L’analyse IA n’est pas configurée. Ajoutez Google_API_Key (ou GEMINI_API_KEY) dans les variables d’environnement Vercel." },
      { status: 503 }
    );
  }

  const instruction = kind === "video"
    ? `Tu es un assistant expérimental d’analyse de langues des signes. La dernière vidéo fournie est la VIDÉO À IDENTIFIER. Les vidéos précédentes, chacune précédée d’une étiquette, sont des EXEMPLES DE RÉFÉRENCE LSF du dictionnaire Unity Signs. Examine prudemment les mouvements des mains, leur orientation, les trajectoires, l’emplacement, les expressions du visage et les éléments non manuels.
Détermine si la vidéo contient probablement de la LSF, ou si les indices sont insuffisants (UNKNOWN). Unity Signs se concentre exclusivement sur la LSF. Les références disponibles sont exclusivement des exemples LSF : ${references.map((r) => r.word).join(", ") || "aucune"}. Elles ne permettent pas à elles seules de certifier la langue. Ne prétends pas identifier la LSF sur la base de la nationalité ou de l’apparence du signant. Si les indices linguistiques sont insuffisants ou ambigus, utilise UNKNOWN et une confiance faible. N’identifie un signe que si une correspondance avec les références est claire ; ne transforme pas une phrase entière en français si les signes ne sont pas réellement reconnus. Ne cherche pas à identifier d’autres langues des signes : hors LSF ou doute, utilise UNKNOWN.
Réponds UNIQUEMENT avec un objet JSON valide, sans balises Markdown, avec exactement ces propriétés : {"languageCode":"LSF|UNKNOWN","confidence":0.0,"needsConfirmation":true,"reason":"explication courte en français","translation":"traduction française uniquement des signes de référence clairement reconnus, sinon message d’incertitude"}. confidence doit être un nombre entre 0 et 1. needsConfirmation doit être true si confidence est inférieure à 0.80, si languageCode vaut UNKNOWN, ou si la vidéo est ambiguë. La confiance est une estimation du modèle, pas une mesure validée.`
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
              ...references.flatMap((reference) => [{ text: "EXEMPLE DE RÉFÉRENCE — " + reference.word }, { inline_data: { mime_type: "video/mp4", data: reference.data } }]),
              { text: "VIDÉO À IDENTIFIER — compare cette séquence aux exemples précédents." },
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

    const rawAnalysis = extractText(result);
    if (!rawAnalysis) {
      return NextResponse.json({ error: "Le modèle n’a pas retourné d’observation exploitable." }, { status: 502 });
    }
    if (kind === "video") {
      let structured: any = null;
      try {
        const cleaned = rawAnalysis.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
        structured = JSON.parse(cleaned);
      } catch { /* Treat malformed model output as uncertain rather than inventing a language. */ }
      const allowedLanguages = new Set(["LSF"]);
      const languageCode = allowedLanguages.has(structured?.languageCode) ? structured.languageCode : "UNKNOWN";
      const confidence = typeof structured?.confidence === "number" && Number.isFinite(structured.confidence)
        ? Math.max(0, Math.min(1, structured.confidence)) : 0;
      const translation = typeof structured?.translation === "string" ? structured.translation.slice(0, 3000) : "Langue ou message non déterminé avec fiabilité.";
      return NextResponse.json({
        analysis: translation,
        detectedLanguage: languageCode,
        confidence,
        needsConfirmation: languageCode === "UNKNOWN" || confidence < 0.8 || Boolean(structured?.needsConfirmation),
        reason: typeof structured?.reason === "string" ? structured.reason.slice(0, 500) : "Identification incertaine : confirmation nécessaire.",
        model: GEMINI_MODEL,
        mediaType: kind
      });
    }
    return NextResponse.json({ analysis: rawAnalysis, model: GEMINI_MODEL, mediaType: kind });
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
    const references = await loadReferenceVideos();
    if (references.length === 0) return NextResponse.json({ error: "Le dictionnaire vidéo Supabase est momentanément inaccessible. Réessayez." }, { status: 503 });
    const result = await askGemini(normalizedVideoType, data, "video", references);
    if (result.ok) {
      const payload = await result.json();
      return NextResponse.json({ ...payload, referenceCount: references.length });
    }
    return result;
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
