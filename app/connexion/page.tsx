"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { ArrowLeft, Hand, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { createSupabaseBrowserClient, isSupabaseAuthConfigured } from "@/lib/supabase/client";

type Mode = "signup" | "signin";

export default function ConnexionPage() {
  const [mode, setMode] = useState<Mode>("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setNotice(""); setError("");
    try {
      const supabase = createSupabaseBrowserClient();
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: `${window.location.origin}/connexion` } });
        if (error) throw error;
        setNotice(data.session ? "Votre compte est créé et vous êtes connecté." : "Compte créé. Consultez votre boîte mail pour confirmer votre adresse.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        window.location.assign("/");
      }
    } catch (err) { setError(err instanceof Error ? err.message : "Une erreur est survenue."); }
    finally { setBusy(false); }
  }

  async function resetPassword() {
    setBusy(true); setNotice(""); setError("");
    try {
      if (!email.trim()) throw new Error("Saisissez d'abord votre adresse e-mail.");
      const { error } = await createSupabaseBrowserClient().auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/connexion` });
      if (error) throw error;
      setNotice("Si cette adresse possède un compte, un e-mail de réinitialisation va être envoyé.");
    } catch (err) { setError(err instanceof Error ? err.message : "Impossible d'envoyer l'e-mail."); }
    finally { setBusy(false); }
  }

  return <main className="min-h-screen bg-[#F7F8F4] px-4 py-8 text-[#18332D]"><div className="mx-auto max-w-md">
    <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-[#52776A]"><ArrowLeft size={17}/> Retour à Unity Signs</Link>
    <div className="mt-8 rounded-[2rem] border border-[#e4ebe5] bg-white p-6 shadow-sm sm:p-8">
      <div className="flex items-center gap-3"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#18332D] text-[#A8CFC0]"><Hand size={25}/></span><div><p className="text-xl font-extrabold">unity<span className="text-[#F28B52]">signs</span></p><p className="text-xs text-[#71847C]">Votre espace personnel LSF</p></div></div>
      <h1 className="mt-7 text-2xl font-extrabold">Bienvenue</h1>
      <p className="mt-2 text-sm leading-6 text-[#71847C]">Créez un compte pour retrouver vos traductions et votre progression LSF sur vos appareils. L'inscription est facultative.</p>
      <div className="mt-6 grid grid-cols-2 rounded-xl bg-[#F1F5F1] p-1" role="tablist" aria-label="Choisir une option">
        <button type="button" role="tab" aria-selected={mode === "signup"} onClick={() => {setMode("signup");setNotice("");setError("");}} className={`rounded-lg px-2 py-3 text-sm font-bold ${mode === "signup" ? "bg-white text-[#18332D] shadow-sm" : "text-[#71847C]"}`}>Création de compte</button>
        <button type="button" role="tab" aria-selected={mode === "signin"} onClick={() => {setMode("signin");setNotice("");setError("");}} className={`rounded-lg px-2 py-3 text-sm font-bold ${mode === "signin" ? "bg-white text-[#18332D] shadow-sm" : "text-[#71847C]"}`}>Connexion</button>
      </div>
      {!isSupabaseAuthConfigured && <p className="mt-4 rounded-xl border border-[#f1d2bd] bg-[#fff4ec] p-3 text-sm text-[#85502f]">La connexion sera disponible après configuration des variables Supabase dans Vercel.</p>}
      <form onSubmit={submit} className="mt-5 space-y-4">
        <label className="block text-sm font-bold">Adresse e-mail<span className="mt-2 flex items-center gap-2 rounded-xl border border-[#e1e9e2] bg-[#F7F8F4] px-3"><Mail size={17}/><input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="vous@exemple.fr" className="w-full bg-transparent py-3 outline-none"/></span></label>
        <label className="block text-sm font-bold">Mot de passe<span className="mt-2 flex items-center gap-2 rounded-xl border border-[#e1e9e2] bg-[#F7F8F4] px-3"><LockKeyhole size={17}/><input type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} minLength={8} required value={password} onChange={e=>setPassword(e.target.value)} placeholder="8 caractères minimum" className="w-full bg-transparent py-3 outline-none"/></span></label>
        {mode === "signin" && <button type="button" onClick={resetPassword} disabled={busy} className="text-sm font-semibold text-[#52776A] underline">Mot de passe oublié ?</button>}
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {notice && <p role="status" className="rounded-xl bg-[#eaf2ed] p-3 text-sm text-[#52776A]">{notice}</p>}
        <button type="submit" disabled={busy || !isSupabaseAuthConfigured} className="w-full rounded-xl bg-[#F28B52] px-4 py-3 font-bold text-white disabled:opacity-50">{busy ? "Veuillez patienter…" : mode === "signup" ? "Créer mon compte" : "Me connecter"}</button>
      </form>
      <div className="mt-6 flex items-start gap-2 rounded-xl bg-[#F7F8F4] p-3 text-xs leading-5 text-[#71847C]"><ShieldCheck size={17} className="mt-0.5 shrink-0"/> Vos données enregistrées sont privées. Vous pouvez continuer à utiliser Unity Signs sans compte ; seules les données choisies seront associées à votre compte.</div>
    </div>
  </div></main>;
}
