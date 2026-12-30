const express = require("express");
const { createClient } = require("@supabase/supabase-js");
const path = require("path");

const app = express();
app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ADMIN_PASSWORD } = process.env;
if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY || !ADMIN_PASSWORD) {
  console.error("Missing SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, or ADMIN_PASSWORD");
  process.exit(1);
}
const db = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

function admin(req, res, next) {
  if (req.headers["x-admin-password"] !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: "รหัสแอดมินไม่ถูกต้อง" });
  }
  next();
}

app.get("/api/config", async (_req, res) => {
  const { data, error } = await db.from("settings").select("key,value");
  if (error) return res.status(500).json({ error: error.message });
  const s = Object.fromEntries((data || []).map(x => [x.key, x.value]));
  res.json({
    title: s.title || "NONGTUNG CANVA FREE",
    followUrl: s.follow_url || "https://x.com/",
    repostUrl: s.repost_url || "https://x.com/",
    active: s.active !== "false"
  });
});

app.post("/api/claim", async (req, res) => {
  const { completed } = req.body || {};
  if (completed !== true) return res.status(400).json({ error: "กรุณายืนยันว่าทำภารกิจครบแล้ว" });
  // This is a self-confirmation flow. It does not independently verify X follows/reposts.
  const { data, error } = await db.rpc("claim_canva_link");
  if (error) return res.status(400).json({ error: error.message });
  res.json({ link: data });
});

app.post("/api/admin/login", (req, res) => {
  if ((req.body || {}).password !== ADMIN_PASSWORD) return res.status(401).json({ error: "รหัสผ่านไม่ถูกต้อง" });
  res.json({ ok: true });
});

app.get("/api/admin/stats", admin, async (_req, res) => {
  const [{ count: total }, { count: remaining }] = await Promise.all([
    db.from("claims").select("*", { count: "exact", head: true }),
    db.from("canva_links").select("*", { count: "exact", head: true }).eq("used", false)
  ]);
  res.json({ total: total || 0, remaining: remaining || 0 });
});

app.post("/api/admin/stock", admin, async (req, res) => {
  const raw = String((req.body || {}).text || "");
  const links = raw.split(";").map(x => x.trim()).filter(Boolean);
  if (!links.length) return res.status(400).json({ error: "ไม่พบลิงก์สำหรับเติมสต็อก" });
  const unique = [...new Set(links)];
  const rows = unique.map(url => ({ url, used: false }));
  const { error } = await db.from("canva_links").insert(rows);
  if (error) return res.status(400).json({ error: error.message });
  res.json({ inserted: rows.length });
});

app.post("/api/admin/settings", admin, async (req, res) => {
  const body = req.body || {};
  const rows = [
    { key: "title", value: String(body.title || "NONGTUNG CANVA FREE") },
    { key: "follow_url", value: String(body.followUrl || "https://x.com/") },
    { key: "repost_url", value: String(body.repostUrl || "https://x.com/") },
    { key: "active", value: body.active ? "true" : "false" }
  ];
  const { error } = await db.from("settings").upsert(rows, { onConflict: "key" });
  if (error) return res.status(400).json({ error: error.message });
  res.json({ ok: true });
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`NONGTUNG CANVA FREE running on ${port}`));