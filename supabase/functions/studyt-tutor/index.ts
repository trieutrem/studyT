// Deploy to the same Supabase project used by StudyT.
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
function reply(status: number, payload: object) {
  return Response.json(payload, { status, headers: cors });
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, {headers: cors});
  if (req.method !== "POST") return reply(405, {});
  try {
    const authorization = req.headers.get("Authorization");
    if (!authorization?.startsWith("Bearer ")) return reply(401, {});
    const auth = await fetch(Deno.env.get("SUPABASE_URL") + "/auth/v1/user", {
      headers: {authorization, apikey: Deno.env.get("SUPABASE_ANON_KEY")!},
    });
    if (!auth.ok || !(await auth.json()).id) return reply(401, {});
    const key = Deno.env.get("GEMINI_API_KEY");
    if (!key) return reply(503, {});
    const {data, mime, prompt} = await req.json();
    if (typeof prompt !== "string" || !prompt.trim() || prompt.length > 8000) return reply(400, {});
    const hasAttachment = data !== undefined || mime !== undefined;
    if (hasAttachment && (typeof data !== "string" || !data.length || data.length > 19573420 ||
        !(mime === "application/pdf" || /^image\/(jpeg|png|webp)$/.test(mime) || mime === "audio/webm" || mime === "audio/mp4" || mime === "audio/ogg" || /^video\/[a-z0-9.+-]+$/i.test(mime)))) return reply(400, {});
    const parts = hasAttachment ? [{inline_data:{mime_type:mime,data}},{text:prompt}] : [{text:prompt}];
    const model = Deno.env.get("GEMINI_MODEL") || "gemini-3.5-flash-lite";
    const generate = (search: boolean) => fetch("https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent", {
      method:"POST", headers:{"Content-Type":"application/json","x-goog-api-key":key},
      body:JSON.stringify({contents:[{parts}], ...(search ? {tools:[{google_search:{}}]} : {})}),
    });
    let result = await generate(!hasAttachment);
    if (!hasAttachment && [400,403,429].includes(result.status)) {
      console.warn("studyt-tutor web search unavailable", result.status);
      await result.body?.cancel();
      result = await generate(false);
    }
    if (!result.ok) {
      const failure = await result.json().catch(() => null);
      const reason = failure?.error?.details?.find((item: {reason?: string}) => item.reason)?.reason;
      console.error("studyt-tutor Gemini HTTP", result.status, failure?.error?.status ?? "", reason ?? "", "model", model);
      return reply(result.status === 429 ? 429 : 502, {});
    }
    const payload = await result.json();
    const answer = payload.candidates?.[0]?.content?.parts?.map((part:{text?:string})=>part.text || "").join("\n");
    if (!answer?.trim()) {
      console.error("studyt-tutor Gemini empty answer", payload.promptFeedback?.blockReason ?? "", payload.candidates?.[0]?.finishReason ?? "");
      return reply(502,{});
    }
    const chunks = payload.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources = Array.from(new Map<string, {url: string; title: string}>(
      chunks.flatMap((chunk: {web?: {uri?: string; title?: string}}) => {
        const url = chunk.web?.uri;
        return url?.startsWith("https://") ? [[url, {url,title:chunk.web?.title || url}] as const] : [];
      })
    ).values()).slice(0,8);
    return reply(200,{answer,sources,webUnavailable:!hasAttachment&&!sources.length});
  } catch (error) {
    console.error("studyt-tutor request failed", error instanceof Error ? error.name : "UnknownError");
    return reply(502,{});
  }
});
