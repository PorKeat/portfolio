import { NextResponse } from "next/server";


const TO_EMAIL = process.env.CONTACT_TO_EMAIL || "alexkgm2412@gmail.com";
const FROM_EMAIL =
  process.env.CONTACT_FROM_EMAIL || "Seng Porkeat Portfolio <onboarding@resend.dev>";
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Hit = { count: number; resetAt: number };
const hits = new Map<string, Hit>();

function isRateLimited(ip: string) {
  const now = Date.now();
  const current = hits.get(ip);
  if (!current || current.resetAt <= now) {
    hits.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    if (hits.size > 500) {
      for (const [key, hit] of hits) if (hit.resetAt <= now) hits.delete(key);
    }
    return false;
  }
  current.count += 1;
  return current.count > MAX_REQUESTS;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function fail(error: string, status = 400) {
  return NextResponse.json({ ok: false, error }, { status });
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";

  if (isRateLimited(ip)) {
    return fail("Too many messages in a short time. Please try again a little later.", 429);
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return fail("Invalid request.");
  }

  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim();
  const message = String(body.message ?? "").trim();
  const company = String(body.company ?? "").trim();
  const elapsedMs = Number(body.elapsedMs ?? 0);

  // Honeypot field filled or submitted impossibly fast: pretend success, drop it.
  if (company) return NextResponse.json({ ok: true });
  if (Number.isFinite(elapsedMs) && elapsedMs > 0 && elapsedMs < 700) return NextResponse.json({ ok: true });

  if (!name || name.length > 120) return fail("Please add your name.");
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    return fail("Please add a valid email address.");
  }
  if (message.length < 5 || message.length > 5000) {
    return fail("Please write a slightly longer message (5–5000 characters).");
  }

  const subject = `Portfolio enquiry from ${name}`;
  const text = [
    `New message from sengporkeat.com`,
    "",
    `Name: ${name}`,
    `Email: ${email}`,
    "",
    message,
  ].join("\n");
  const html = `
    <div style="font-family:system-ui,-apple-system,'Segoe UI',sans-serif;line-height:1.6;color:#0d0e11">
      <p style="font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#c9320b;margin:0 0 12px">sengporkeat.com · contact form</p>
      <h2 style="margin:0 0 16px;font-size:20px">New message from ${escapeHtml(name)}</h2>
      <p style="margin:0 0 8px"><strong>Name:</strong> ${escapeHtml(name)}</p>
      <p style="margin:0 0 20px"><strong>Email:</strong> <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></p>
      <div style="border-top:1px solid #e5e1d8;padding-top:16px;white-space:pre-wrap">${escapeHtml(message)}</div>
    </div>`;

  const resendKey = process.env.RESEND_API_KEY?.trim();

  if (resendKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: FROM_EMAIL,
          to: [TO_EMAIL],
          reply_to: email,
          subject,
          text,
          html,
        }),
        signal: AbortSignal.timeout(12_000),
      });
      if (!res.ok) {
        const detail = (await res.text()).slice(0, 300);
        console.error("contact: Resend error", res.status, detail);
        return fail("Couldn't send the message right now. Please email me directly.", 502);
      }
      return NextResponse.json({ ok: true });
    } catch (error) {
      console.error("contact: Resend request failed", error);
      return fail("Couldn't send the message right now. Please email me directly.", 502);
    }
  }

  // No Resend key configured yet: try FormSubmit (requires one-time inbox activation).
  try {
    const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(TO_EMAIL)}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Origin: "https://sengporkeat.com",
        Referer: "https://sengporkeat.com/",
      },
      body: JSON.stringify({
        name,
        email,
        message,
        _subject: subject,
        _template: "table",
        _captcha: "false",
        _replyto: email,
      }),
      signal: AbortSignal.timeout(8000),
    });
    const json = (await res.json().catch(() => null)) as { success?: boolean | string; message?: string } | null;
    const ok = res.ok && json && String(json.success).toLowerCase() !== "false";
    if (ok) return NextResponse.json({ ok: true });
    const code = `formsubmit ${res.status}: ${String(json?.message ?? "no message").slice(0, 160)}`;
    console.error("contact: FormSubmit error", res.status, JSON.stringify(json).slice(0, 300));
    return NextResponse.json(
      {
        ok: false,
        error: "Couldn't send the message right now. Please email me directly.",
        code,
      },
      { status: 502 },
    );
  } catch (error) {
    console.error("contact: FormSubmit request failed", error);
    return NextResponse.json(
      {
        ok: false,
        error: "Couldn't send the message right now. Please email me directly.",
        code: `formsubmit fetch: ${error instanceof Error ? error.message : "unknown"}`.slice(0, 180),
      },
      { status: 502 },
    );
  }
}
