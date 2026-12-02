import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
const COOKIE_NAME = "unity_signs_session";
const MAX_TEXT_LENGTH = 2000;

function sign(value: string, secret: string) {
  return createHmac("sha256", secret).update(value).digest("hex");
}

function getSessionId(cookieValue: string | undefined, secret: string) {
  if (!cookieValue) return null;
  const [id, signature] = cookieValue.split(".");
  if (!id || !signature || !/^[0-9a-f-]{36}$/i.test(id)) return null;
  const expected = sign(id, secret);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b) ? id : null;
}

function supabaseConfig() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && key ? { url: url.replace(/\/$/, ""), key } : null;
}

async function session(request: NextRequest) {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) return null;
  const value = request.cookies.get(COOKIE_NAME)?.value;
  const existing = getSessionId(value, secret);
  return { id: existing ?? randomUUID(), secret, isNew: !existing };
}

function attachSession(response: NextResponse, current: { id: string; secret: string; isNew: boolean }) {
  if (current.isNew) {
    response.cookies.set(COOKIE_NAME, `${current.id}.${sign(current.id, current.secret)}`, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 180
    });
  }
  return response;
}

export async function GET(request: NextRequest) {
  const current = await session(request);
  if (!current) return NextResponse.json({ error: "SESSION_SECRET (32 caractères minimum) est requis." }, { status: 503 });
  const config = supabaseConfig();
  if (!config) return attachSession(NextResponse.json({ history: [], configured: false }), current);

  try {
    const url = new URL(`${config.url}/rest/v1/translation_history`);
    url.searchParams.set("select", "id,source_language,target_language,transcript,created_at");
    url.searchParams.set("session_id", `eq.${current.id}`);
    url.searchParams.set("order", "created_at.desc");
    url.searchParams.set("limit", "50");
    const result = await fetch(url, {
      headers: { apikey: config.key, Authorization: `Bearer ${config.key}` },
      cache: "no-store"
    });
    if (!result.ok) throw new Error(`Supabase returned ${result.status}`);
    const rows = await result.json();
    return attachSession(NextResponse.json({ history: rows, configured: true }), current);
  } catch (error) {
    console.error("History read failed:", error);
    return attachSession(NextResponse.json({ error: "Impossible de charger l’historique." }, { status: 502 }), current);
  }
}

export async function POST(request: NextRequest) {
  const current = await session(request);
  if (!current) return NextResponse.json({ error: "SESSION_SECRET (32 caractères minimum) est requis." }, { status: 503 });
  const config = supabaseConfig();
  if (!config) return attachSession(NextResponse.json({ error: "Base de données non configurée." }, { status: 503 }), current);

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête JSON invalide." }, { status: 400 });
  }
  const { text, from, to } = body;
  if (typeof text !== "string" || !text.trim() || text.length > MAX_TEXT_LENGTH ||
      typeof from !== "string" || typeof to !== "string") {
    return NextResponse.json({ error: "Données d’historique invalides." }, { status: 400 });
  }

  try {
    const result = await fetch(`${config.url}/rest/v1/translation_history`, {
      method: "POST",
      headers: {
        apikey: config.key,
        Authorization: `Bearer ${config.key}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal"
      },
      body: JSON.stringify({
        session_id: current.id,
        source_language: from.slice(0, 12),
        target_language: to.slice(0, 12),
        transcript: text.trim()
      })
    });
    if (!result.ok) throw new Error(`Supabase returned ${result.status}: ${await result.text()}`);
    return attachSession(NextResponse.json({ saved: true }), current);
  } catch (error) {
    console.error("History write failed:", error);
    return attachSession(NextResponse.json({ error: "Impossible d’enregistrer l’historique." }, { status: 502 }), current);
  }
}
