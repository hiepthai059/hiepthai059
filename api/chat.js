// Tuỳ chọn: bật trợ lý AI thật bằng Claude trên Vercel.
// 1) Vercel > Settings > Environment Variables: thêm ANTHROPIC_API_KEY
// 2) Trong index.html, đặt window.MT_AI_ENDPOINT = "/api/chat"
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const body = req.body || {};
  const messages = (Array.isArray(body.messages) ? body.messages : [])
    .slice(-10)
    .map((m) => ({ role: m.role === "assistant" ? "assistant" : "user", content: String(m.content || "").slice(0, 500) }));
  const context = String(body.context || "").slice(0, 4000);
  if (!messages.length) return res.status(400).json({ error: "no messages" });
  const system =
    "Bạn là trợ lý của nhiếp ảnh gia Mặt Tròn Thích Đi Chụp (Hà Nội). Trả lời ngắn gọn, thân thiện, bằng tiếng Việt. " +
    "Chỉ dùng thông tin trong bảng giá dưới đây; nếu không có thông tin hoặc giá ghi 'Inbox báo giá' thì nói bạn inbox page hoặc Zalo để được báo giá. Không tự bịa giá, ưu đãi hay lịch trống.\n\nBẢNG GIÁ:\n" +
    context;
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": process.env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: "claude-haiku-5-5", max_tokens: 400, system, messages }),
    });
    const j = await r.json();
    const reply = j && j.content && j.content[0] && j.content[0].text;
    if (!reply) return res.status(502).json({ error: "no reply" });
    return res.status(200).json({ reply });
  } catch (e) {
    return res.status(500).json({ error: "failed" });
  }
}
