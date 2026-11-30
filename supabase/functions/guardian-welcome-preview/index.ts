import { createClient } from "npm:@supabase/supabase-js@2.49.4";
import webpush from "npm:web-push@3.6.7";

const origin = "https://micronmonkey.github.io";
const headers = {
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Headers": "authorization,apikey,content-type",
  "Access-Control-Allow-Methods": "POST,OPTIONS",
  "Content-Type": "application/json",
  "Cache-Control": "no-store"
};
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false }
});
const pushHosts = ["fcm.googleapis.com", "updates.push.services.mozilla.com", "web.push.apple.com", "notify.windows.com"];

function reply(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { headers, status });
}

function allowedEndpoint(value: unknown) {
  if (typeof value !== "string" || value.length > 2048) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && !url.port &&
      pushHosts.some(host => url.hostname === host || url.hostname.endsWith("." + host));
  } catch {
    return false;
  }
}

function isEncodedKey(value: unknown, maxLength: number) {
  return typeof value === "string" && value.length <= maxLength && /^[\w-]+={0,2}$/.test(value);
}

async function isAdmin(request: Request) {
  const token = request.headers.get("Authorization")?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) return false;
  const { data, error } = await db.auth.getUser(token);
  if (error || !data.user) return false;
  const { data: admin, error: adminError } = await db.from("guardian_v3_admins")
    .select("user_id").eq("user_id", data.user.id).maybeSingle();
  if (adminError) throw adminError;
  return Boolean(admin);
}

Deno.serve(async request => {
  if (request.method === "OPTIONS") return new Response(null, { headers });
  if (request.method !== "POST") return reply({ error: "Method not allowed" }, 405);

  try {
    if (!await isAdmin(request)) return reply({ error: "Administrator authorization required" }, 403);
    const { action, id, subscription } = await request.json();
    if (action !== "key" && action !== "subscribe") return reply({ error: "Unknown action" }, 400);

    const { data: keys, error } = await db.from("guardian_v3_keys")
      .select("public_key,private_key").eq("id", 1).single();
    if (error || !keys) return reply({ error: "Push configuration unavailable" }, 503);
    if (action === "key") return reply({ publicKey: keys.public_key });

    if (typeof id !== "string" || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id) ||
      !allowedEndpoint(subscription?.endpoint) ||
      !isEncodedKey(subscription?.keys?.p256dh, 150) ||
      !isEncodedKey(subscription?.keys?.auth, 80)) {
      return reply({ error: "Invalid preview subscription" }, 400);
    }

    await webpush.sendNotification({
      endpoint: subscription.endpoint,
      keys: { p256dh: subscription.keys.p256dh, auth: subscription.keys.auth }
    }, JSON.stringify({
      id,
      title: "🐵 謝謝你訂閱光光猴！",
      body: "訂閱成功！這是歡迎通知測試。"
    }), {
      TTL: 60,
      timeout: 8000,
      urgency: "high",
      vapidDetails: { subject: origin + "/", publicKey: keys.public_key, privateKey: keys.private_key }
    });
    return reply({ accepted: true });
  } catch {
    return reply({ error: "Welcome push could not be sent" }, 502);
  }
});
