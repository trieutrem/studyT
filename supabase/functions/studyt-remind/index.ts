// StudyT v101: gửi nhắc ôn tới điện thoại và máy tính khi đã đóng web.
// Cài sau khi chạy 20261224010000_v101.sql:  supabase functions deploy studyt-remind --no-verify-jwt
// (hoặc Supabase → Edge Functions → tạo hàm studyt-remind, dán tệp này, tắt "Verify JWT").
// Không cần đặt khóa: lần chạy đầu hàm tự tạo cặp khóa VAPID và cất trong bảng push_config mà trình duyệt không đọc được.
// Hàm chỉ chạy khi có mã bí mật do pg_cron gửi kèm, người ngoài gọi sẽ bị từ chối.
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const same = (a: string, b: string) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };

type Row = { endpoint: string; p256dh: string; auth: string; due: number; exam_days: number | null };
function text(r: Row) {
  const exam = r.exam_days != null && r.exam_days <= 3 ? (r.exam_days === 0 ? "Hôm nay có môn thi." : `Còn ${r.exam_days} ngày đến môn thi gần nhất.`) : "";
  return { title: exam && !r.due ? "Sắp thi rồi" : "Đến giờ ôn bài", body: [r.due ? `${r.due} thẻ đến hạn ôn.` : "", exam].filter(Boolean).join(" "), hash: r.due ? "#tu-hoc/review" : "#tu-hoc/time" };
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response(null, { status: 405 });
  const { data: c, error } = await db.from("push_config").select("vapid_public,vapid_private,cron_secret").single();
  if (error || !c) { console.error("studyt-remind config", error?.message); return new Response(null, { status: 500 }); }
  if (!same(req.headers.get("x-studyt-cron") || "", c.cron_secret)) return new Response(null, { status: 401 });

  let pub = c.vapid_public, priv = c.vapid_private;
  if (!pub || !priv) {
    const k = webpush.generateVAPIDKeys();
    const { data: w } = await db.from("push_config").update({ vapid_public: k.publicKey, vapid_private: k.privateKey }).eq("id", true).is("vapid_public", null).select("vapid_public");
    if (!w?.length) return Response.json({ retry: true });
    pub = k.publicKey; priv = k.privateKey;
  }
  webpush.setVapidDetails("https://itsstudyt.vercel.app", pub, priv);

  const { data, error: e2 } = await db.rpc("studyt_push_take");
  if (e2) { console.error("studyt-remind take", e2.message); return new Response(null, { status: 500 }); }
  const rows = (data || []) as Row[]; let sent = 0, gone = 0, failed = 0;
  for (let i = 0; i < rows.length; i += 20) {
    await Promise.all(rows.slice(i, i + 20).map(async (r) => {
      try {
        await webpush.sendNotification({ endpoint: r.endpoint, keys: { p256dh: r.p256dh, auth: r.auth } }, JSON.stringify(text(r)), { TTL: 6 * 3600, timeout: 10000 });
        sent++;
      } catch (e) {
        const s = (e as { statusCode?: number }).statusCode;
        if (s === 404 || s === 410) { gone++; await db.from("push_subs").delete().eq("endpoint", r.endpoint); } else { failed++; console.error("studyt-remind push", s); }
      }
    }));
  }
  return Response.json({ sent, gone, failed });
});
