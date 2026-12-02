const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" }
});

const clean = value => String(value ?? "").trim();

export async function onRequestGet({ request, env }) {
  if (!env.REVIEWS_DB) return json({ error: "Хранилище отзывов пока не подключено." }, 503);
  const url = new URL(request.url);
  const limit = Math.min(Math.max(Number(url.searchParams.get("limit")) || 20, 1), 40);
  const { results = [] } = await env.REVIEWS_DB.prepare(
    "SELECT id, name, vehicle, rating, message, created_at FROM reviews WHERE status = 'approved' ORDER BY created_at DESC LIMIT ?"
  ).bind(limit).all();
  return json({ reviews: results });
}

export async function onRequestPost({ request, env }) {
  if (!env.REVIEWS_DB) return json({ error: "Хранилище отзывов пока не подключено." }, 503);
  const origin = request.headers.get("Origin");
  if (origin && new URL(request.url).origin !== origin) return json({ error: "Недопустимый источник запроса." }, 403);
  if (!request.headers.get("content-type")?.includes("application/json")) return json({ error: "Ожидается JSON." }, 415);

  let body;
  try { body = await request.json(); } catch { return json({ error: "Не удалось прочитать форму." }, 400); }

  // Honeypot for simple automated spam.
  if (clean(body.website)) return json({ ok: true });
  const name = clean(body.name).replace(/\s+/g, " ");
  const vehicle = clean(body.vehicle).replace(/\s+/g, " ");
  const message = clean(body.message);
  const rating = Number(body.rating);

  if (name.length < 2 || name.length > 50) return json({ error: "Укажите имя длиной от 2 до 50 символов." }, 400);
  if (vehicle.length > 60) return json({ error: "Слишком длинное название автомобиля." }, 400);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return json({ error: "Выберите оценку от 1 до 5." }, 400);
  if (message.length < 15 || message.length > 1200) return json({ error: "Отзыв должен содержать от 15 до 1200 символов." }, 400);

  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip + "|" + new URL(request.url).hostname));
  const ipHash = [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, "0")).join("");
  const recent = await env.REVIEWS_DB.prepare(
    "SELECT COUNT(*) AS total FROM review_submissions WHERE ip_hash = ? AND created_at >= datetime('now', '-1 day')"
  ).bind(ipHash).first();
  if ((recent?.total || 0) >= 3) return json({ error: "С этого устройства уже отправлено несколько отзывов. Попробуйте позже." }, 429);

  await env.REVIEWS_DB.batch([
    env.REVIEWS_DB.prepare(
      "INSERT INTO reviews (name, vehicle, rating, message, status) VALUES (?, ?, ?, ?, 'pending')"
    ).bind(name, vehicle || null, rating, message),
    env.REVIEWS_DB.prepare("INSERT INTO review_submissions (ip_hash) VALUES (?)").bind(ipHash)
  ]);

  return json({ ok: true, message: "Спасибо! Отзыв отправлен и появится на сайте после проверки." }, 201);
}
