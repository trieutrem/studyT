// StudyT — cấp máy chủ chuyển tiếp TURN cho gọi thoại/video trong Học nhóm.
// Deploy vào cùng dự án Supabase của StudyT:  supabase functions deploy studyt-turn
// Chỉ cần đặt MỘT trong ba nhóm bí mật (Supabase → Edge Functions → Secrets):
//   A) Cloudflare Realtime TURN : CF_TURN_KEY_ID, CF_TURN_KEY_API_TOKEN
//   B) Metered.ca               : METERED_APP (vd. "studyt" của studyt.metered.live), METERED_API_KEY
//   C) TURN tự dựng (coturn…)   : TURN_URLS (cách nhau bởi dấu phẩy), TURN_USERNAME, TURN_CREDENTIAL
// Khoá bí mật chỉ nằm trên máy chủ; trình duyệt chỉ nhận thông tin đăng nhập TURN tạm thời.
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
function reply(status: number, payload: object) {
  return Response.json(payload, { status, headers: cors });
}
type Ice = { urls: string | string[]; username?: string; credential?: string };
const clean = (list: unknown): Ice[] =>
  (Array.isArray(list) ? list : [])
    .filter((s): s is Ice => !!s && typeof s === "object" && "urls" in s)
    .map((s) => ({ urls: s.urls, ...(s.username ? { username: String(s.username) } : {}), ...(s.credential ? { credential: String(s.credential) } : {}) }))
    .slice(0, 12);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return reply(405, {});
  try {
    // Chỉ người đã đăng nhập StudyT mới được cấp TURN
    const authorization = req.headers.get("Authorization");
    if (!authorization?.startsWith("Bearer ")) return reply(401, {});
    const auth = await fetch(Deno.env.get("SUPABASE_URL") + "/auth/v1/user", {
      headers: { authorization, apikey: Deno.env.get("SUPABASE_ANON_KEY")! },
    });
    if (!auth.ok || !(await auth.json()).id) return reply(401, {});

    const cfId = Deno.env.get("CF_TURN_KEY_ID"), cfToken = Deno.env.get("CF_TURN_KEY_API_TOKEN");
    if (cfId && cfToken) {
      const r = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${encodeURIComponent(cfId)}/credentials/generate-ice-servers`, {
        method: "POST",
        headers: { Authorization: `Bearer ${cfToken}`, "Content-Type": "application/json" },
        body: JSON.stringify({ ttl: 6 * 3600 }),
      });
      if (!r.ok) { console.error("studyt-turn cloudflare HTTP", r.status); return reply(502, {}); }
      const j = await r.json();
      return reply(200, { iceServers: clean(Array.isArray(j.iceServers) ? j.iceServers : [j.iceServers]) });
    }

    const mApp = Deno.env.get("METERED_APP"), mKey = Deno.env.get("METERED_API_KEY");
    if (mApp && mKey) {
      const r = await fetch(`https://${encodeURIComponent(mApp)}.metered.live/api/v1/turn/credentials?apiKey=${encodeURIComponent(mKey)}`);
      if (!r.ok) { console.error("studyt-turn metered HTTP", r.status); return reply(502, {}); }
      return reply(200, { iceServers: clean(await r.json()) });
    }

    // TURN_URLS: danh sách địa chỉ cách nhau bởi dấu phẩy, HOẶC dán nguyên đoạn "RTCConfiguration snippet"
    // của Metered (const iceServers = [...]) — hàm tự lọc ra địa chỉ turn:/turns:, username và credential.
    const raw = Deno.env.get("TURN_URLS") || "";
    const urls = [...new Set(raw.match(/turns?:[^\s"'`,\]\}]+/gi) || [])].slice(0, 8);
    const pick = (key: string) => (raw.match(new RegExp(key + "\\s*:\\s*[\"'`]([^\"'`]+)[\"'`]", "i")) || [])[1] || "";
    const username = (Deno.env.get("TURN_USERNAME") || "").trim() || pick("username");
    const credential = (Deno.env.get("TURN_CREDENTIAL") || "").trim() || pick("credential");
    if (urls.length && username && credential) {
      return reply(200, { iceServers: [{ urls, username, credential }] });
    }
    if (urls.length) { console.error("studyt-turn: thiếu TURN_USERNAME / TURN_CREDENTIAL"); return reply(503, { error: "Thiếu username/credential" }); }
    return reply(503, { error: "TURN chưa được cấu hình" });
  } catch (error) {
    console.error("studyt-turn failed", error instanceof Error ? error.name : "UnknownError");
    return reply(500, {});
  }
});
