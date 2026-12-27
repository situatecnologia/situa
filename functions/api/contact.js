export async function onRequestPost(context) {
  try {
    const { request, env } = context;

    // Só o site canônico deve originar envios por navegador. A verificação
    // Turnstile continua obrigatória, inclusive para clientes sem cabeçalho Origin.
    const origin = request.headers.get("origin");
    const fetchSite = request.headers.get("sec-fetch-site");
    if ((origin !== null && origin !== "https://situa.ai") ||
        fetchSite === "cross-site" || fetchSite === "same-site") {
      return json({ ok: false, error: "Origem não autorizada." }, 403);
    }

    const contentType = (request.headers.get("content-type") || "")
      .split(";", 1)[0].trim().toLowerCase();
    const encoding = (request.headers.get("content-encoding") || "identity").trim().toLowerCase();
    if (contentType !== "application/json" || encoding !== "identity") {
      return json(
        { ok: false, error: "Content-Type inválido. Use application/json." },
        415
      );
    }

    const parsed = await readBoundedJson(request);
    if (!parsed.ok) {
      return json({ ok: false, error: parsed.status === 413 ? "Mensagem muito grande." : "Dados inválidos." }, parsed.status);
    }
    const body = parsed.body;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return json({ ok: false, error: "Dados inválidos." }, 400);
    }

    const nome = sanitizeText(body.nome, 120);
    const email = sanitizeEmail(body.email);
    const mensagem = sanitizeText(body.mensagem, 4000);

    if (!nome || !email || !mensagem) {
      return json(
        { ok: false, error: "Nome, email e mensagem são obrigatórios." },
        400
      );
    }

    // A validação é obrigatória no servidor, inclusive para chamadas diretas à API.
    const token = body["cf-turnstile-response"];
    if (typeof token !== "string" || !token.trim() || token.length > 2048) {
      return json({ ok: false, code: "TURNSTILE_INVALID", error: "Verificação de segurança necessária." }, 403);
    }

    if (!env.TURNSTILE_SECRET_KEY) {
      console.error("Turnstile não configurado no ambiente.");
      return json({ ok: false, code: "TURNSTILE_UNAVAILABLE", error: "Verificação de segurança indisponível." }, 503);
    }

    let verification;
    try {
      const verificationRequest = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          secret: env.TURNSTILE_SECRET_KEY,
          response: token,
        }),
        signal: AbortSignal.timeout(10000),
      });
      if (!verificationRequest.ok) throw new Error("Siteverify indisponível");
      verification = await verificationRequest.json();
    } catch (_) {
      return json({ ok: false, code: "TURNSTILE_UNAVAILABLE", error: "Verificação de segurança indisponível." }, 503);
    }
    if (verification?.success !== true || verification.hostname !== "situa.ai" || verification.action !== "contact") {
      return json({ ok: false, code: "TURNSTILE_INVALID", error: "Verificação de segurança inválida ou expirada." }, 403);
    }

    // O destinatário institucional não depende de configuração externa.
    const contactRecipient = "contato@situa.ai";
    if (!env.RESEND_API_KEY || !env.FROM_EMAIL) {
      return json(
        { ok: false, error: "Variáveis de ambiente não configuradas." },
        500
      );
    }

    // Não encaminhar metadados de navegação desnecessários por e-mail.
    const html = `
      <div style="font-family:Arial,Helvetica,sans-serif;line-height:1.6;color:#111827;">
        <h2 style="margin:0 0 16px;">Novo lead recebido no site da SITUA</h2>

        <table cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:720px;border-collapse:collapse;">
          <tr>
            <td style="padding:10px 0;border-bottom:1px solid #e5e7eb;"><strong>Nome</strong></td>
            <td style="padding:10px 0;border-bottom:1px solid #e5e7eb;">${escapeHtml(nome)}</td>
          </tr>
          <tr>
            <td style="padding:10px 0;border-bottom:1px solid #e5e7eb;"><strong>Email</strong></td>
            <td style="padding:10px 0;border-bottom:1px solid #e5e7eb;">${escapeHtml(email)}</td>
          </tr>
        </table>

        <div style="margin-top:20px;">
          <strong>Mensagem</strong>
          <div style="margin-top:8px;padding:14px 16px;border:1px solid #e5e7eb;border-radius:10px;background:#f9fafb;white-space:pre-wrap;">
${escapeHtml(mensagem)}
          </div>
        </div>
      </div>
    `;

    let resendResponse;
    try {
      resendResponse = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
        },
        body: JSON.stringify({
          from: env.FROM_EMAIL,
          to: [contactRecipient],
          subject: `Novo lead no site SITUA — ${nome}`,
          reply_to: email,
          html,
        }),
        signal: AbortSignal.timeout(10000),
      });
    } catch (_) {
      return json({ ok: false, error: "Serviço de entrega temporariamente indisponível." }, 502);
    }

    if (!resendResponse.ok) {
      console.error("Falha no envio do formulário SITUA. Status:", resendResponse.status);
      return json(
        { ok: false, error: "Falha ao enviar e-mail." },
        502
      );
    }

    return json({ ok: true, message: "Lead enviado com sucesso." }, 200);
  } catch (error) {
    return json(
      {
        ok: false,
        error: "Erro interno ao processar o formulário.",
      },
      500
    );
  }
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function sanitizeText(value, maxLength = 1000) {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, maxLength);
}

function sanitizeEmail(value) {
  if (typeof value !== "string") return "";
  const email = value.trim().toLowerCase();
  if (email.length > 254 || /[\u0000-\u001f\u007f]/.test(email)) return "";
  const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  return isValid ? email : "";
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// Limitar o tamanho real do fluxo, inclusive sem Content-Length.
// 32 KiB comportam os campos legítimos, suas expansões JSON e o token.
const MAX_BODY_BYTES = 32 * 1024;
async function readBoundedJson(request) {
  const declared = request.headers.get("content-length");
  if (declared !== null) {
    if (!/^\d+$/.test(declared)) return { ok: false, status: 400 };
    if (Number(declared) > MAX_BODY_BYTES) return { ok: false, status: 413 };
  }
  if (!request.body) return { ok: false, status: 400 };
  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let raw = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_BYTES) {
        await reader.cancel().catch(() => {});
        return { ok: false, status: 413 };
      }
      raw += decoder.decode(value, { stream: true });
    }
    raw += decoder.decode();
    return { ok: true, body: JSON.parse(raw) };
  } catch (_) {
    await reader.cancel().catch(() => {});
    return { ok: false, status: 400 };
  } finally {
    reader.releaseLock();
  }
}
