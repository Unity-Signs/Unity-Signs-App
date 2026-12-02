"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, Camera, Check, ChevronDown, CircleHelp, Clock3, Globe2, Hand, History, Home, Languages, Menu, MessageCircle, Mic, Play, Search, Settings, ShieldCheck, Sparkles, Square, Upload, UserRound, Video, X } from "lucide-react";

type Lang = "LSF" | "FR";
type Sign =  {
  word: string;
  category: string;
  emoji: string;
  description: string;
  langs: Lang[];
  translations?: Partial<Record<Lang, string>>;
  videoPath?: string;
};
const languages: { code: Lang; name: string; country: string }[] = [
  { code: "LSF", name: "Langue des signes française", country: "🇫🇷" },
  { code: "FR", name: "Français", country: "🇫🇷" }
];
const signs: Sign[] = [
  { word: "Bonjour", category: "Politesse", emoji: "👋", description: "Saluer une personne.", langs: ["LSF"], videoPath: "Politesse/Bonjour.mp4" },
  { word: "Merci", category: "Politesse", emoji: "🤲", description: "Exprimer sa gratitude.", langs: ["LSF"], videoPath: "Politesse/Merci.mp4" },
  { word: "Au revoir", category: "Politesse", emoji: "🖐️", description: "Prendre congé.", langs: ["LSF"], videoPath: "Politesse/Au revoir.mp4" },
  { word: "À tout à l'heure", category: "Politesse", emoji: "👋", description: "Dire que l’on se reverra dans la journée.", langs: ["LSF"], videoPath: "Politesse/a tout a l'heure.mp4" },
  { word: "Bon appétit", category: "Politesse", emoji: "🍽️", description: "Souhaiter un bon repas.", langs: ["LSF"], videoPath: "Politesse/bon appetit.mp4" },
  { word: "Bon week-end", category: "Politesse", emoji: "🌞", description: "Souhaiter un bon week-end.", langs: ["LSF"], videoPath: "Politesse/Bon week-end.mp4" },
  { word: "Bonne journée", category: "Politesse", emoji: "☀️", description: "Souhaiter une bonne journée.", langs: ["LSF"], videoPath: "Politesse/Bonne journee.mp4" },
  { word: "Bonne soirée", category: "Politesse", emoji: "🌙", description: "Souhaiter une bonne soirée.", langs: ["LSF"], videoPath: "Politesse/Bonne soiree.mp4" },
  { word: "Ça a l'air bon", category: "Politesse", emoji: "😋", description: "Exprimer que quelque chose semble appétissant.", langs: ["LSF"], videoPath: "Politesse/ca a l'air bon.mp4" },
  { word: "Bébé", category: "Famille", emoji: "👶", description: "Parler d’un bébé.", langs: ["LSF"], videoPath: "Famille/bebe.mp4" },
  { word: "Enfant", category: "Famille", emoji: "🧒", description: "Parler d’un enfant.", langs: ["LSF"], videoPath: "Famille/enfant.mp4" },
  { word: "Frère", category: "Famille", emoji: "👦", description: "Parler de son frère.", langs: ["LSF"], videoPath: "Famille/frere.mp4" },
  { word: "Grand-mère", category: "Famille", emoji: "👵", description: "Parler de sa grand-mère.", langs: ["LSF"], videoPath: "Famille/grandmere.mp4" },
  { word: "Grand-père", category: "Famille", emoji: "👴", description: "Parler de son grand-père.", langs: ["LSF"], videoPath: "Famille/granpere.mp4" },
  { word: "Mère", category: "Famille", emoji: "👩", description: "Parler de sa mère.", langs: ["LSF"], videoPath: "Famille/mere.mp4" },
  { word: "Père", category: "Famille", emoji: "👨", description: "Parler de son père.", langs: ["LSF"], videoPath: "Famille/pere.mp4" },
  { word: "Sœur", category: "Famille", emoji: "👧", description: "Parler de sa sœur.", langs: ["LSF"], videoPath: "Famille/soeur.mp4" },
  { word: "Avez-vous le numéro de votre médecin ?", category: "Aide", emoji: "🩺", description: "Demander les coordonnées du médecin.", langs: ["LSF"], videoPath: "Aide/avez vous le numero de votre medecin.mp4" },
  { word: "Numéro de téléphone de votre famille", category: "Aide", emoji: "📞", description: "Demander le numéro d’un proche.", langs: ["LSF"], videoPath: "Aide/numero de telephone de votre famille.mp4" },
  { word: "Où avez-vous mal ?", category: "Aide", emoji: "🩹", description: "Demander où une personne ressent une douleur.", langs: ["LSF"], videoPath: "Aide/ou avez vous mal.mp4" },
  { word: "S’il vous plaît", category: "Salutations", emoji: "🙏", description: "Formule de politesse.", langs: ["LSF"] },
  { word: "Heureux", category: "Émotions", emoji: "😊", description: "Exprimer la joie.", langs: ["LSF"] },
  { word: "Triste", category: "Émotions", emoji: "😔", description: "Exprimer la tristesse.", langs: ["LSF"] },
  { word: "Famille", category: "Famille", emoji: "👨‍👩‍👧", description: "Parler de ses proches.", langs: ["LSF"] },
  { word: "Manger", category: "Alimentation", emoji: "🍽️", description: "Parler d’un repas.", langs: ["LSF"] },
  { word: "Boire", category: "Alimentation", emoji: "🥤", description: "Demander une boisson.", langs: ["LSF"] },
  { word: "Aider", category: "Vie quotidienne", emoji: "🤝", description: "Demander ou proposer de l’aide.", langs: ["LSF"] },
  { word: "Comprendre", category: "Vie quotidienne", emoji: "💡", description: "Vérifier que le message est compris.", langs: ["LSF"] },
  { word: "Hôpital", category: "Vie quotidienne", emoji: "🏥", description: "Parler d’un besoin médical.", langs: ["LSF"] }
];
type Tab = "Accueil" | "Dictionnaire" | "Traduction" | "Historique" | "Profil";

export default function HomePage() {
  const [tab, setTab] = useState<Tab>("Accueil");
  const [source, setSource] = useState<Lang>("LSF");
  const [target, setTarget] = useState<Lang>("FR");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Tout");
  const [selected, setSelected] = useState<Sign | null>(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordedClip, setRecordedClip] = useState<File | null>(null);
  const [recordedUrl, setRecordedUrl] = useState("");
  const [analysis, setAnalysis] = useState("");
  const [proposedTranslation, setProposedTranslation] = useState("");
  const [responseSigns, setResponseSigns] = useState<Sign[]>([]);
  const [detectedLanguage, setDetectedLanguage] = useState<Lang | "UNKNOWN">("UNKNOWN");
  const [languageConfidence, setLanguageConfidence] = useState<number | null>(null);
  const [languageNeedsConfirmation, setLanguageNeedsConfirmation] = useState(false);
  const [languageConfirmed, setLanguageConfirmed] = useState(false);
  const [languageReason, setLanguageReason] = useState("");
  const [transcript, setTranscript] = useState("");
  const [typedText, setTypedText] = useState("");
  const [history, setHistory] = useState<{ text: string; from: Lang; to: Lang; time: string }[]>([]);
  const [notice, setNotice] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recordingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recordedUrlRef = useRef<string | null>(null);
  const categories = ["Tout", "Politesse", "Famille", "Aide", "Salutations", "Émotions", "Alimentation", "Vie quotidienne"];
  const filtered = useMemo(() => signs.filter(s => (category === "Tout" || s.category === category) && s.word.toLowerCase().includes(query.toLowerCase())), [category, query]);

  useEffect(() => () => {
    if (recordingTimerRef.current) clearTimeout(recordingTimerRef.current);
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
    streamRef.current?.getTracks().forEach(t => t.stop());
    if (recordedUrlRef.current) URL.revokeObjectURL(recordedUrlRef.current);
  }, []);
  useEffect(() => {
    if (cameraOn && videoRef.current && streamRef.current) videoRef.current.srcObject = streamRef.current;
  }, [cameraOn]);
  useEffect(() => {
    let active = true;
    try {
      const cached = localStorage.getItem("unity-signs-history");
      if (cached) setHistory(JSON.parse(cached));
    } catch { /* Ignore malformed local cache. */ }
    fetch("/api/history").then(r => r.ok ? r.json() : null).then(data => {
      if (!active || !data?.configured || !Array.isArray(data.history)) return;
      setHistory(data.history.map((item: { transcript: string; source_language: Lang; target_language: Lang; created_at: string }) => ({
        text: item.transcript, from: item.source_language, to: item.target_language,
        time: new Date(item.created_at).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })
      })));
    }).catch(() => undefined);
    return () => { active = false; };
  }, []);
  useEffect(() => {
    try { localStorage.setItem("unity-signs-history", JSON.stringify(history)); } catch { /* Storage may be unavailable. */ }
  }, [history]);
  function recordHistory(text: string) {
    const entry = { text, from: source, to: target, time: new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) };
    setHistory(h => [entry, ...h].slice(0, 20));
    fetch("/api/history", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, from: source, to: target }) }).catch(() => undefined);
  }
  async function toggleCamera() {
    if (cameraOn) { streamRef.current?.getTracks().forEach(t => t.stop()); streamRef.current = null; setCameraOn(false); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
      streamRef.current = stream;
      setCameraOn(true);
      setAnalysis("");
      setNotice("Caméra activée. Rien n’est envoyé tant que vous ne lancez pas volontairement l’analyse.");
    } catch { setNotice("Caméra indisponible : autorisez l’accès dans votre navigateur ou utilisez un appareil compatible."); }
  }
  function setClip(file: File | null) {
    if (recordedUrlRef.current) URL.revokeObjectURL(recordedUrlRef.current);
    recordedUrlRef.current = file ? URL.createObjectURL(file) : null;
    setRecordedClip(file);
    setRecordedUrl(recordedUrlRef.current || "");
    setAnalysis("");
  }
  function startRecording() {
    const stream = streamRef.current;
    if (!stream || !cameraOn) {
      setNotice("Activez d’abord la caméra.");
      return;
    }
    if (!("MediaRecorder" in window)) {
      setNotice("L’enregistrement vidéo n’est pas pris en charge par ce navigateur. Vous pouvez importer un clip MP4 ou WebM.");
      return;
    }
    try {
      const mimeType = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"].find(type => MediaRecorder.isTypeSupported(type));
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: recorder.mimeType || "video/webm" });
        const extension = blob.type.includes("mp4") ? "mp4" : "webm";
        const file = new File([blob], `signe-enregistre.${extension}`, { type: blob.type });
        if (file.size > 4 * 1024 * 1024) {
          setClip(null);
          setNotice("La vidéo dépasse 4 Mo. Réessayez avec un geste plus court.");
        } else if (file.size === 0) {
          setNotice("Aucune vidéo n’a été enregistrée. Réessayez.");
        } else {
          setClip(file);
          setNotice("Vidéo prête. Vous pouvez l’analyser ou recommencer l’enregistrement.");
        }
        setRecording(false);
      };
      recorder.onerror = () => {
        setRecording(false);
        setNotice("L’enregistrement a échoué. Réessayez ou importez une vidéo.");
      };
      recorderRef.current = recorder;
      recorder.start(250);
      setRecording(true);
      setNotice("Enregistrement en cours : réalisez un signe pendant 5 à 8 secondes.");
      recordingTimerRef.current = setTimeout(() => {
        if (recorder.state === "recording") recorder.stop();
      }, 8000);
    } catch {
      setNotice("Impossible de démarrer l’enregistrement sur cet appareil.");
    }
  }
  function stopRecording() {
    if (recordingTimerRef.current) clearTimeout(recordingTimerRef.current);
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
  }
  async function analyzeVideo() {
    if (!recordedClip) {
      setNotice("Enregistrez ou importez d’abord une courte vidéo.");
      return;
    }
    setAiLoading(true);
    setAnalysis("");
    setProposedTranslation("");
    setDetectedLanguage("UNKNOWN");
    setLanguageConfidence(null);
    setLanguageNeedsConfirmation(false);
    setLanguageConfirmed(false);
    setLanguageReason("");
    try {
      const form = new FormData();
      form.append("video", recordedClip);
      const response = await fetch("/api/analyze", { method: "POST", body: form });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Analyse vidéo impossible.");
      const proposed = typeof result.analysis === "string" ? result.analysis : "";
      setProposedTranslation(proposed);
      setAnalysis(proposed || "Aucune traduction fiable n’a été produite.");
      const supportedCodes: Lang[] = ["LSF"];
      const candidate = supportedCodes.includes(result.detectedLanguage) ? result.detectedLanguage as Lang : "UNKNOWN";
      setDetectedLanguage(candidate);
      setLanguageConfidence(typeof result.confidence === "number" ? Math.max(0, Math.min(1, result.confidence)) : null);
      setLanguageNeedsConfirmation(Boolean(result.needsConfirmation) || candidate === "UNKNOWN");
      setLanguageConfirmed(false);
      if (candidate === "LSF" && !result.needsConfirmation) {
        setTranscript(proposed);
        if (proposed.trim()) recordHistory(proposed.trim());
      }
      setLanguageReason(typeof result.reason === "string" ? result.reason : "La présence de LSF doit être confirmée par l’utilisateur.");
      if (result.referenceCount) setAnalysis((result.analysis || "") + `\n\nComparaison effectuée avec ${result.referenceCount} vidéo(s) du dictionnaire Unity Signs.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "L’analyse vidéo a échoué.");
    } finally { setAiLoading(false); }
  }
  function handleVideoUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const extension = file.name.split(".").pop()?.toLowerCase() || "";
    const supportedExtensions = ["mp4", "webm", "mov"];
    const supportedMimeTypes = ["video/mp4", "video/webm", "video/quicktime", "video/mov", "application/octet-stream"];
    if (!supportedExtensions.includes(extension) || (file.type && !supportedMimeTypes.includes(file.type.toLowerCase()) && !file.type.startsWith("video/"))) {
      setNotice("Format non pris en charge. Sélectionnez un vrai fichier vidéo .mp4, .webm ou .mov (pas un fichier .svg).");
      event.target.value = "";
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setNotice("La vidéo doit peser 4 Mo maximum. Choisissez un clip plus court.");
      event.target.value = "";
      return;
    }
    setClip(file);
    setNotice("Vidéo importée et prête à être analysée.");
  }
  function confirmDetectedLanguage() {
    if (detectedLanguage !== "LSF") {
      setNotice("La vidéo n’a pas permis de proposer la LSF avec suffisamment de certitude. Veuillez refaire un enregistrement plus clair.");
      return;
    }
    setSource(detectedLanguage);
    setLanguageConfirmed(true);
    if (proposedTranslation.trim()) {
      setTranscript(proposedTranslation.trim());
      recordHistory(proposedTranslation.trim());
    }
    setNotice(`Langue source confirmée : LSF. La reconnaissance reste expérimentale et limitée aux signes de référence disponibles.`);
  }
  function translateTyped() {
    const value = typedText.trim();
    if (!value) return;
    const normalize = (text: string) => text.normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").toLowerCase().replace(/[’']/g, " ").replace(/[^a-z0-9]+/g, " ").trim();
    const normalized = normalize(value);
    const exactMatch = signs.find(sign => sign.videoPath && normalize(sign.word) === normalized);
    const words = normalized.split(/\\s+/);
    const matched = exactMatch ? [exactMatch] : signs.filter(sign => sign.videoPath && words.includes(normalize(sign.word)));
    setResponseSigns(matched);
    setTranscript(value);
    recordHistory(value);
    setNotice(matched.length
      ? `${matched.length} vidéo(s) LSF du dictionnaire correspondent à votre réponse.`
      : "Aucune vidéo validée ne correspond exactement à cette réponse. Essayez un mot ou une expression du dictionnaire.");
  }
  function changeTab(next: Tab) {
    if (next !== "Traduction" && recording) stopRecording();
    if (next !== "Traduction" && cameraOn) {
      streamRef.current?.getTracks().forEach(track => track.stop());
      streamRef.current = null;
      setCameraOn(false);
    }
    setTab(next); setSelected(null); setNotice("");
  }
  const langName = (code: Lang) => languages.find(l => l.code === code)?.name ?? code;
  const getVideoUrl = (path: string) => `https://rifcykzgfhmqivkbahoj.supabase.co/storage/v1/object/public/VIDEO/${path.split("/").map(encodeURIComponent).join("/")}`;

  return <main className="min-h-screen">
    <header className="sticky top-0 z-30 border-b border-[#e6ebe6] bg-[#F7F8F4]/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <button onClick={() => changeTab("Accueil")} className="flex items-center gap-2 text-left">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#18332D] text-[#A8CFC0]"><Hand size={22}/></span>
          <span><span className="block text-lg font-extrabold tracking-tight">unity<span className="text-[#F28B52]">signs</span></span><span className="block text-[10px] font-semibold uppercase tracking-[.2em] text-[#71847C]">La communication sans frontières</span></span>
        </button>
        <nav className="hidden items-center gap-1 md:flex">
          {(["Accueil","Dictionnaire","Traduction","Historique","Profil"] as Tab[]).map(t => <button key={t} onClick={() => changeTab(t)} className={`rounded-full px-4 py-2 text-sm font-semibold transition ${tab===t ? "bg-[#18332D] text-white" : "text-[#587068] hover:bg-[#eaf0eb]"}`}>{t}</button>)}
        </nav>
        <div className="flex items-center gap-2"><Link href="/connexion" className="rounded-full border border-[#dce7df] bg-white px-3 py-2.5 text-sm font-bold text-[#52776A] hover:bg-[#eaf0eb]">Mon compte</Link><button onClick={() => changeTab("Traduction")} className="rounded-full bg-[#F28B52] px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#e77c43]">Essayer <span className="hidden sm:inline">la traduction</span></button></div>
      </div>
    </header>

    <div className="mx-auto max-w-7xl px-4 pb-24 pt-7 sm:px-6 lg:px-8">
      {notice && <div role="status" className="mb-5 flex items-start justify-between gap-3 rounded-2xl border border-[#f1d2bd] bg-[#fff4ec] px-4 py-3 text-sm text-[#85502f]"><span>{notice}</span><button aria-label="Fermer" onClick={() => setNotice("")}><X size={17}/></button></div>}
      {tab === "Accueil" && <>
        <section className="relative overflow-hidden rounded-[2rem] bg-[#18332D] px-6 py-10 text-white shadow-soft sm:px-10 sm:py-14">
          <div className="absolute -right-20 -top-28 h-80 w-80 rounded-full bg-[#A8CFC0]/15 blur-2xl"/>
          <div className="relative grid items-center gap-10 md:grid-cols-[1.15fr_.85fr]">
            <div><span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-[#C8E4D8]"><Sparkles size={14}/> Comprendre. Échanger. Se connecter.</span>
              <h1 className="mt-6 max-w-xl text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl">Les signes nous <span className="text-[#A8CFC0]">rassemblent.</span></h1>
              <p className="mt-5 max-w-lg text-base leading-7 text-white/75 sm:text-lg">Explorez les langues des signes, apprenez de nouveaux gestes et facilitez vos échanges au quotidien.</p>
              <div className="mt-8 flex flex-wrap gap-3"><button onClick={() => changeTab("Traduction")} className="inline-flex items-center gap-2 rounded-full bg-[#F28B52] px-5 py-3 font-bold text-white hover:bg-[#e77c43]"><Camera size={18}/> Lancer une traduction</button><button onClick={() => changeTab("Dictionnaire")} className="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-3 font-bold text-white hover:bg-white/10"><BookOpen size={18}/> Explorer le dictionnaire</button></div>
            </div>
            <div className="relative mx-auto w-full max-w-sm"><div className="rounded-[2rem] border border-white/20 bg-white/10 p-4 shadow-2xl backdrop-blur"><div className="flex items-center justify-between"><span className="text-sm font-bold">Conversation</span><span className="rounded-full bg-[#A8CFC0]/20 px-3 py-1 text-xs text-[#C8E4D8]">Aperçu</span></div><div className="mt-4 rounded-2xl bg-[#F7F8F4] p-5 text-[#18332D]"><div className="flex items-center gap-3"><div className="grid h-12 w-12 place-items-center rounded-xl bg-[#DDEBE3] text-2xl">👋</div><div><p className="font-bold">Bonjour !</p><p className="text-xs text-[#71847C]">Message détecté · LSF</p></div></div><div className="my-4 h-px bg-[#e6ebe6]"/><div className="flex items-center justify-between"><div><p className="text-xs text-[#71847C]">Traduction cible</p><p className="mt-1 font-bold">Bonjour !</p><p className="text-xs text-[#71847C]">Français · aperçu texte</p></div><span className="grid h-12 w-12 place-items-center rounded-full bg-[#FCE8DC] text-2xl">🤟</span></div></div><p className="mt-4 text-center text-xs text-white/60">Illustration du parcours de traduction</p></div><div className="absolute -bottom-5 -left-5 rounded-2xl bg-[#A8CFC0] px-4 py-3 text-sm font-bold text-[#18332D] shadow-lg">Langue des signes française</div></div>
          </div>
        </section>
        <section className="mt-10"><div className="flex items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#F28B52]">Commencer ici</p><h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">Que souhaitez-vous faire ?</h2></div></div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <ActionCard icon={<BookOpen/>} title="Dictionnaire vidéo" desc="Recherchez un mot et découvrez les signes par langue." onClick={() => changeTab("Dictionnaire")} tag="Apprendre"/>
            <ActionCard icon={<Camera/>} title="Traduire une conversation" desc="Ouvrez la caméra et explorez le parcours de traduction." onClick={() => changeTab("Traduction")} tag="Communiquer"/>
            <ActionCard icon={<History/>} title="Mes traductions" desc="Retrouvez les dernières traductions de cette session." onClick={() => changeTab("Historique")} tag="Retrouver"/>
          </div>
        </section>
        <section className="mt-12"><div className="flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#F28B52]">Bibliothèque</p><h2 className="mt-2 text-2xl font-extrabold">Langue des signes prise en charge</h2></div><button onClick={() => changeTab("Dictionnaire")} className="text-sm font-bold text-[#52776A]">Tout voir →</button></div><p className="mt-2 text-sm text-[#71847C]">Unity Signs se concentre actuellement sur la langue des signes française (LSF).</p><div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">{languages.filter(l => l.code === "LSF").map(l => <button key={l.code} onClick={() => {setSource(l.code);changeTab("Dictionnaire");}} className="rounded-2xl border border-[#e5ebe5] bg-white p-4 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-soft"><span className="text-2xl">{l.country}</span><p className="mt-3 font-extrabold">{l.code}</p><p className="text-xs text-[#71847C]">{l.name}</p></button>)}</div></section>
      </>}

      {tab === "Dictionnaire" && <section><PageHeading eyebrow="Apprendre à son rythme" title="Dictionnaire des signes" description="Recherchez un mot, choisissez une langue et explorez le vocabulaire."/><div className="mt-7 grid gap-4 md:grid-cols-[1fr_auto]"><div className="relative"><Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#82938B]" size={19}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher un mot..." className="w-full rounded-2xl border border-[#e1e9e2] bg-white py-4 pl-12 pr-4 outline-none focus:border-[#80ad9b]"/></div><select value={source} onChange={e=>setSource(e.target.value as Lang)} className="rounded-2xl border border-[#e1e9e2] bg-white px-4 py-4 font-semibold outline-none"><option value="LSF">🇫🇷 LSF — Langue des signes française</option></select></div>
        <div className="mt-5 flex gap-2 overflow-x-auto pb-2">{categories.map(c=><button key={c} onClick={()=>setCategory(c)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${category===c?"bg-[#18332D] text-white":"bg-white text-[#587068] ring-1 ring-[#e1e9e2]"}`}>{c}</button>)}</div>
        <p className="mt-5 text-sm text-[#71847C]">{filtered.length} mots proposés · {source}</p>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{filtered.map(s=><button key={s.word} onClick={()=>setSelected(s)} className="group rounded-3xl border border-[#e4ebe5] bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-soft"><div className="flex items-start justify-between"><span className="grid h-14 w-14 place-items-center rounded-2xl bg-[#eaf2ed] text-3xl">{s.emoji}</span><span className="rounded-full bg-[#F7F8F4] px-3 py-1 text-xs font-bold text-[#71847C]">{s.category}</span></div><h3 className="mt-5 text-lg font-extrabold">{s.word}</h3><p className="mt-1 text-sm text-[#71847C]">{s.description}</p><span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#52776A]">Voir le signe <Play size={14}/></span></button>)}</div>
        {filtered.length===0&&<div className="rounded-3xl bg-white p-10 text-center text-[#71847C]">Aucun mot ne correspond à votre recherche.</div>}
      </section>}

      {tab === "Traduction" && <section><PageHeading eyebrow="Échange en direct" title="Traducteur" description="Enregistrez une vidéo, laissez Unity Signs proposer la langue des signes, puis confirmez-la si nécessaire. L’identification automatique reste expérimentale."/><div className="mt-7 grid gap-6 lg:grid-cols-[1.15fr_.85fr]">
        <div className="rounded-3xl border border-[#e4ebe5] bg-white p-4 shadow-sm sm:p-6"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-extrabold">Votre caméra</h2><span className="inline-flex items-center gap-2 rounded-full bg-[#eaf2ed] px-3 py-1.5 text-xs font-bold text-[#52776A]"><span className={`h-2 w-2 rounded-full ${cameraOn?"bg-green-500":"bg-[#9aa9a1]"}`}/>{cameraOn?"Caméra active":"En attente"}</span></div>
          <div className="relative mt-4 aspect-video overflow-hidden rounded-2xl bg-[#18332D]">{cameraOn?<video ref={videoRef} autoPlay muted playsInline className="h-full w-full object-cover"/>:<div className="absolute inset-0 flex flex-col items-center justify-center text-white/80"><div className="grid h-16 w-16 place-items-center rounded-2xl bg-white/10"><Video size={30}/></div><p className="mt-4 font-semibold">Votre aperçu vidéo apparaîtra ici</p><p className="mt-1 text-xs text-white/50">Autorisez l’accès à la caméra pour commencer</p></div>}<div className="absolute bottom-3 left-3 rounded-full bg-black/40 px-3 py-1 text-xs text-white">{source} · Entrée</div></div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2"><label className="text-sm font-semibold text-[#587068]">Langue source<select value={source} onChange={e=>setSource(e.target.value as Lang)} className="mt-2 w-full rounded-xl border border-[#e1e9e2] bg-[#F7F8F4] p-3 text-[#18332D]">{languages.filter(l=>l.code==="LSF").map(l=><option key={l.code} value={l.code}>{l.country} {l.code} — {l.name}</option>)}</select></label><label className="text-sm font-semibold text-[#587068]">Langue de destination<select value={target} onChange={e=>setTarget(e.target.value as Lang)} className="mt-2 w-full rounded-xl border border-[#e1e9e2] bg-[#F7F8F4] p-3 text-[#18332D]">{languages.filter(l=>l.code==="FR").map(l=><option key={l.code} value={l.code}>{l.country} {l.code} — {l.name}</option>)}</select></label></div>
          {recordedUrl && <div className="mt-4 rounded-2xl border border-[#e1e9e2] bg-[#F7F8F4] p-3"><p className="mb-2 text-sm font-bold text-[#18332D]">Vidéo à analyser</p><video src={recordedUrl} controls playsInline className="aspect-video w-full rounded-xl bg-[#18332D]" /><p className="mt-2 text-xs text-[#71847C]">{recordedClip ? (recordedClip.size / 1024 / 1024).toFixed(2) + " Mo" : ""}</p><button onClick={() => setClip(null)} className="mt-2 text-xs font-bold text-[#a75c32]">Retirer cette vidéo</button></div>}
          <div className="mt-4 grid gap-2 sm:grid-cols-2"><button onClick={toggleCamera} disabled={recording} className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 font-bold disabled:opacity-50 ${cameraOn?"bg-[#fce8dc] text-[#a75c32]":"bg-[#18332D] text-white"}`}>{cameraOn?<><Square size={17}/> Arrêter la caméra</>:<><Camera size={17}/> Activer la caméra</>}</button><button onClick={recording?stopRecording:startRecording} disabled={!cameraOn || aiLoading} className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 font-bold text-white disabled:cursor-not-allowed disabled:opacity-50 ${recording?"bg-red-600":"bg-[#52776A]"}`}>{recording?<><Square size={17}/> Arrêter l’enregistrement</>:<><Video size={17}/> Enregistrer un signe</>}</button><label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#dce7df] bg-white px-4 py-3 text-sm font-bold text-[#52776A]"><Upload size={17}/> Importer une vidéo<input type="file" accept=".mp4,.webm,.mov,video/mp4,video/webm,video/quicktime" onChange={handleVideoUpload} className="sr-only"/></label><button onClick={analyzeVideo} disabled={!recordedClip || aiLoading || recording} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F28B52] px-4 py-3 font-bold text-white hover:bg-[#e77c43] disabled:cursor-not-allowed disabled:opacity-50"><Sparkles size={17}/>{aiLoading ? "Analyse en cours…" : "Analyser la vidéo"}</button></div>
          <p className="mt-3 text-xs leading-5 text-[#87958e]">Enregistrez un clip de 8 secondes maximum ou importez une vidéo MP4, WebM ou MOV de 4 Mo maximum. La vidéo est envoyée au service d’analyse uniquement lorsque vous le demandez. L’identification de langue est une hypothèse expérimentale, pas une reconnaissance certifiée.</p>
          {analysis && <div className="mt-4 rounded-2xl border border-[#dce9df] bg-[#f3f8f4] p-4"><p className="mb-2 text-sm font-extrabold text-[#18332D]">Identification proposée</p><p className="text-sm font-semibold text-[#18332D]">{detectedLanguage === "UNKNOWN" ? "Langue non déterminée" : `${detectedLanguage} — ${langName(detectedLanguage)}`}{languageConfidence !== null ? ` · confiance estimée ${Math.round(languageConfidence * 100)} %` : ""}</p><p className="mt-2 text-xs leading-5 text-[#71847C]">{languageReason}</p>{languageNeedsConfirmation && <div className="mt-3 rounded-xl border border-[#f1d2bd] bg-[#fff4ec] p-3"><p className="text-sm font-bold text-[#85502f]">Veuillez confirmer qu’il s’agit bien de LSF</p><p className="mt-2 rounded-lg bg-white p-2 text-sm font-semibold text-[#18332D]">🇫🇷 LSF — Langue des signes française</p><button onClick={confirmDetectedLanguage} className="mt-2 w-full rounded-lg bg-[#18332D] px-3 py-2 text-sm font-bold text-white">Confirmer cette langue</button></div>}{!languageNeedsConfirmation && <p className="mt-2 text-xs font-semibold text-[#52776A]">La vidéo semble contenir de la LSF. Vérifiez le résultat : cette détection n’est pas certifiée.</p>}<div className="mt-4 border-t border-[#dce9df] pt-3"><p className="mb-2 text-sm font-extrabold text-[#18332D]">Résultat expérimental</p><p className="whitespace-pre-line text-sm leading-6 text-[#527068]">{analysis}</p></div></div>}
        </div>
        <div className="space-y-5"><div className="rounded-3xl border border-[#e4ebe5] bg-white p-5 shadow-sm"><div className="flex items-center gap-2"><MessageCircle size={18} className="text-[#F28B52]"/><h2 className="font-extrabold">Traduction écrite</h2></div><div className="mt-4 min-h-36 rounded-2xl bg-[#F7F8F4] p-4"><p className="text-xs font-bold uppercase tracking-wider text-[#87958e]">Texte reconnu · {source}</p><p className="mt-3 leading-7">{transcript||"Le texte reconnu apparaîtra ici après une traduction."}</p></div><div className="mt-3 rounded-2xl bg-[#eaf2ed] p-4"><p className="text-xs font-bold uppercase tracking-wider text-[#71847C]">Langue cible · {target}</p><p className="mt-2 font-semibold">{transcript? "Texte saisi manuellement — aucune traduction automatique n’a été effectuée.": "La traduction s’affichera ici après intégration d’un moteur LSF validé."}</p></div></div>
          <div className="rounded-3xl border border-[#e4ebe5] bg-white p-5 shadow-sm"><div className="flex items-center gap-2"><Hand size={18} className="text-[#F28B52]"/><h2 className="font-extrabold">Réponse en langue des signes</h2></div>{responseSigns.length ? <div className="mt-4 space-y-3">{responseSigns.map(sign=><div key={sign.word} className="rounded-xl border border-[#e1e9e2] p-3"><p className="mb-2 text-sm font-bold">{sign.word} · LSF</p><video src={getVideoUrl(sign.videoPath!)} controls playsInline preload="metadata" className="aspect-video w-full rounded-lg bg-[#18332D]"/></div>)}</div> : <div className="mt-4 grid min-h-32 place-items-center rounded-2xl bg-[#18332D] p-5 text-center text-white"><span className="text-4xl">🤟</span><p className="mt-2 text-sm font-semibold">{typedText.trim() ? "Aucune vidéo correspondante dans le dictionnaire actuel." : "Écrivez une réponse pour rechercher les vidéos LSF disponibles."}</p></div>}<p className="mt-3 text-xs leading-5 text-[#87958e]">Les vidéos affichées sont des signes de référence disponibles dans le dictionnaire. Les phrases non couvertes ne sont pas inventées.</p></div>
          <div className="rounded-3xl border border-[#e4ebe5] bg-white p-5 shadow-sm"><h2 className="font-extrabold">Répondre par écrit</h2><textarea value={typedText} onChange={e=>setTypedText(e.target.value)} placeholder="Écrivez votre réponse ici..." rows={3} className="mt-3 w-full resize-none rounded-xl border border-[#e1e9e2] bg-[#F7F8F4] p-3 outline-none focus:border-[#80ad9b]"/><button onClick={translateTyped} className="mt-3 w-full rounded-xl bg-[#F28B52] px-4 py-3 font-bold text-white">Préparer la réponse</button></div>
        </div></div>
      </section>}

      {tab === "Historique" && <section><PageHeading eyebrow="Vos échanges" title="Historique" description="Les traductions réalisées pendant cette session apparaissent ici."/><div className="mt-7 space-y-3">{history.length?history.map((h,i)=><div key={i} className="flex items-start gap-4 rounded-2xl border border-[#e4ebe5] bg-white p-4"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#eaf2ed]"><Languages/></span><div className="min-w-0 flex-1"><p className="font-semibold">{h.text}</p><p className="mt-1 text-xs text-[#71847C]">{h.from} → {h.to} · {h.time}</p></div><Check className="text-[#78a18d]" size={18}/></div>):<div className="rounded-3xl border border-dashed border-[#cbd9cf] bg-white p-12 text-center"><Clock3 className="mx-auto text-[#8ba398]" size={32}/><h3 className="mt-4 font-bold">Aucune traduction pour le moment</h3><p className="mt-2 text-sm text-[#71847C]">Vos échanges apparaîtront ici.</p><button onClick={()=>changeTab("Traduction")} className="mt-5 rounded-full bg-[#18332D] px-5 py-3 text-sm font-bold text-white">Commencer une traduction</button></div>}</div></section>}

      {tab === "Profil" && <section><PageHeading eyebrow="Préférences" title="Mon profil" description="Personnalisez votre expérience Unity Signs."/><div className="mt-7 max-w-2xl rounded-3xl border border-[#e4ebe5] bg-white p-6 shadow-sm"><div className="flex items-center gap-4"><div className="grid h-16 w-16 place-items-center rounded-2xl bg-[#eaf2ed]"><UserRound size={30}/></div><div><h2 className="text-lg font-extrabold">Bienvenue sur Unity Signs</h2><p className="text-sm text-[#71847C]">Profil de démonstration · Session locale</p></div></div><div className="my-6 h-px bg-[#edf0ec]"/><label className="block text-sm font-bold">Ma langue des signes<select value={source} onChange={e=>setSource(e.target.value as Lang)} className="mt-2 w-full rounded-xl border border-[#e1e9e2] bg-[#F7F8F4] p-3"><option value="LSF">🇫🇷 LSF — Langue des signes française</option></select></label><label className="mt-5 block text-sm font-bold">Langue de mon interlocuteur<select value={target} onChange={e=>setTarget(e.target.value as Lang)} className="mt-2 w-full rounded-xl border border-[#e1e9e2] bg-[#F7F8F4] p-3"><option value="FR">🇫🇷 Français</option></select></label><div className="mt-6 rounded-2xl bg-[#eaf2ed] p-4 text-sm leading-6 text-[#52776A]"><ShieldCheck className="mb-2" size={20}/> L’historique est conservé sur cet appareil. La synchronisation Supabase nécessite la configuration des variables serveur décrites dans docs/SETUP.md.</div></div></section>}
    </div>

    <footer className="border-t border-[#e6ebe6] bg-white"><div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-[#82938B] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8"><span>© 2026 Unity Signs · La communication sans frontières</span><span>Un prototype de hackathon — conçu pour rapprocher les langues.</span></div></footer>
    <nav className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-[#e1e9e2] bg-white/95 px-2 py-2 backdrop-blur md:hidden">{([{t:"Accueil" as Tab,i:<Home size={19}/>},{t:"Dictionnaire" as Tab,i:<BookOpen size={19}/>},{t:"Traduction" as Tab,i:<Camera size={19}/>},{t:"Historique" as Tab,i:<History size={19}/>},{t:"Profil" as Tab,i:<UserRound size={19}/>}]).map(x=><button key={x.t} onClick={()=>changeTab(x.t)} className={`flex flex-col items-center gap-1 rounded-xl py-1 text-[10px] font-semibold ${tab===x.t?"text-[#F28B52]":"text-[#82938B]"}`}>{x.i}{x.t}</button>)}</nav>
    {selected&&<div className="fixed inset-0 z-50 flex items-center justify-center bg-[#10231f]/55 p-4" onClick={()=>setSelected(null)}><div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl" onClick={e=>e.stopPropagation()}><div className="flex items-start justify-between"><span className="grid h-16 w-16 place-items-center rounded-2xl bg-[#eaf2ed] text-4xl">{selected.emoji}</span><button onClick={()=>setSelected(null)} className="rounded-full bg-[#F7F8F4] p-2"><X size={18}/></button></div><p className="mt-5 text-xs font-bold uppercase tracking-wider text-[#F28B52]">{selected.category} · {source}</p><h2 className="mt-1 text-2xl font-extrabold">{selected.word}</h2><p className="mt-2 text-sm leading-6 text-[#71847C]">{selected.description}</p>{selected.videoPath ? <video key={selected.videoPath} src={getVideoUrl(selected.videoPath)} controls playsInline preload="metadata" className="mt-5 aspect-video w-full rounded-2xl bg-[#18332D]" aria-label={`Vidéo du signe ${selected.word}`} /> : <div className="mt-5 grid aspect-video place-items-center rounded-2xl bg-[#18332D] text-center text-white"><div><span className="text-5xl">{selected.emoji}</span><p className="mt-3 text-sm font-semibold">Vidéo non disponible pour ce mot</p><p className="mt-1 text-xs text-white/55">Cette entrée sera complétée ultérieurement.</p></div></div>}<button onClick={()=>setSelected(null)} className="mt-5 w-full rounded-xl bg-[#18332D] py-3 font-bold text-white">Fermer</button></div></div>}
  </main>;
}

function ActionCard({icon,title,desc,onClick,tag}:{icon:React.ReactNode;title:string;desc:string;onClick:()=>void;tag:string}) {
  return <button onClick={onClick} className="rounded-3xl border border-[#e4ebe5] bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-soft"><div className="flex items-center justify-between"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#eaf2ed] text-[#52776A]">{icon}</span><span className="rounded-full bg-[#F7F8F4] px-3 py-1 text-xs font-bold text-[#71847C]">{tag}</span></div><h3 className="mt-5 text-lg font-extrabold">{title}</h3><p className="mt-2 text-sm leading-6 text-[#71847C]">{desc}</p><span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#F28B52]">Découvrir <span>→</span></span></button>;
}
function PageHeading({eyebrow,title,description}:{eyebrow:string;title:string;description:string}) {
  return <div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#F28B52]">{eyebrow}</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-[#71847C] sm:text-base">{description}</p></div>;
}
