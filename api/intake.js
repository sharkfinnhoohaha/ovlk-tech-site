/* POST /api/intake
   Relays the ovlk.tech project form to the Overlook Works intake queue.
   The browser can't post there directly (no CORS for this origin), so the
   form posts here and this function forwards server-to-server.

   Env:
     INTAKE_URL      upstream endpoint (default https://overlook.works/api/intake)
     INTAKE_DRY_RUN  "1" to validate and log without forwarding */
import { toOverlookWorks, validateIntake } from "../src/content/intake.js";

const UPSTREAM = process.env.INTAKE_URL || "https://overlook.works/api/intake";
const MAX_BYTES = 16 * 1024;

const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

export async function POST(request) {
  // Same-origin only: the form lives on this site.
  // Browsers always send Origin on a POST fetch; scripts that omit it are refused.
  const origin = request.headers.get("origin");
  let host;
  try { host = new URL(origin).host; } catch { return json(403, { error: "Forbidden" }); }
  if (host !== request.headers.get("host")) return json(403, { error: "Forbidden" });
  if (!(request.headers.get("content-type") || "").includes("application/json")) {
    return json(415, { error: "Unsupported content type" });
  }

  const text = await request.text();
  if (text.length > MAX_BYTES) return json(413, { error: "That's a bit too long. Please trim it down." });
  let raw;
  try { raw = JSON.parse(text); } catch { return json(400, { error: "Bad request" }); }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return json(400, { error: "Bad request" });

  // Honeypot: real people never see this field. Pretend it worked.
  if (raw && typeof raw.website === "string" && raw.website.trim()) return json(200, { ok: true });

  const { ok, errors, data } = validateIntake(raw);
  if (!ok) return json(422, { error: "Some fields need another look.", errors });

  const payload = toOverlookWorks(data);
  if (process.env.INTAKE_DRY_RUN === "1") {
    console.log("[intake] dry run", JSON.stringify(payload));
    return json(200, { ok: true, dryRun: true });
  }

  try {
    const res = await fetch(UPSTREAM, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      redirect: "error",
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) {
      console.error("[intake] upstream", res.status, (await res.text()).slice(0, 500));
      // A 4xx means the details were refused, not an outage: say so, and don't invite a retry.
      if (res.status >= 400 && res.status < 500 && res.status !== 429) {
        return json(422, { error: "Some details weren't accepted. Please check them, or email us instead.", errors: {} });
      }
      return json(502, { error: "Our intake system didn't accept that just now." });
    }
    return json(200, { ok: true });
  } catch (e) {
    console.error("[intake] upstream unreachable", e?.name, e?.message);
    return json(502, { error: "Our intake system didn't respond just now." });
  }
}

export function GET() {
  return json(405, { error: "Method not allowed" });
}
