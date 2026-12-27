import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker.js";

const originalFetch = globalThis.fetch;
const environment = { TURNSTILE_SECRET_KEY: "test-secret", RESEND_API_KEY: "test-resend", FROM_EMAIL: "Test <test@example.com>" };
const valid = { nome: "Teste <seguro>", email: "teste@example.com", mensagem: "Consulta <script>alert(1)</script>", "cf-turnstile-response": "test-token" };
const verification = { success: true, hostname: "situa.ai", action: "contact" };

function request(body = valid, opt = {}) {
  const headers = { "Content-Type": "application/json", Origin: "https://situa.ai", "Sec-Fetch-Site": "same-origin", ...opt.headers };
  return new Request(opt.url ?? "https://situa.ai/api/contact", { method: opt.method ?? "POST", headers, ...(opt.method === "GET" || opt.method === "OPTIONS" ? {} : { body: typeof body === "string" ? body : JSON.stringify(body) }) });
}

test("controles de segurança do formulário", async t => {
  let calls = [];
  let check = verification;
  let mode = "";
  globalThis.fetch = async (url, options) => {
    calls.push({url, options});
    if (url.includes("siteverify")) {
      if (mode === "verify-unavailable") throw Error("offline");
      return Response.json(check);
    }
    if (url.includes("api.resend.com")) {
      if (mode === "send-unavailable") throw Error("offline");
      if (mode === "send-failure") return Response.json({}, {status: 503});
      return Response.json({id:"simulated"});
    }
    throw Error("unexpected outbound request");
  };
  const cases = [
    ["método inválido",request(valid,{method:"GET"}),405],
    ["preflight não autorizado",request(valid,{method:"OPTIONS"}),405],
    ["hostname alternativo",request(valid,{url:"https://example.workers.dev/api/contact"}),403],
    ["origem não autorizada",request(valid,{headers:{Origin:"https://example.org"}}),403],
    ["origem null",request(valid,{headers:{Origin:"null"}}),403],
    ["fetch cross-site",request(valid,{headers:{"Sec-Fetch-Site":"cross-site"}}),403],
    ["mídia inválida",request(valid,{headers:{"Content-Type":"text/plain"}}),415],
    ["mídia semelhante inválida",request(valid,{headers:{"Content-Type":"application/json-other"}}),415],
    ["encoding inválido",request(valid,{headers:{"Content-Encoding":"gzip"}}),415],
    ["acima do limite declarado",request(valid,{headers:{"Content-Length":"50000"}}),413],
    ["acima do limite real",request("x".repeat(33000)),413],
    ["tamanho real excede declarado",request("x".repeat(33000),{headers:{"Content-Length":"12"}}),413],
    ["JSON inválido",request("{"),400],
    ["objeto inválido",request("[]"),400],
    ["e-mail muito longo",request({...valid,email:"a".repeat(255)+"@example.com"}),400],
    ["e-mail com controle",request({...valid,email:"a\u0000b@example.com"}),400],
    ["token ausente",request({...valid,"cf-turnstile-response":""}),403],
    ["token demasiado longo",request({...valid,"cf-turnstile-response":"x".repeat(2049)}),403]
  ];
  try {
    for (const [name, req, status] of cases) await t.test(name, async () => {
      calls = [];
      const response = await worker.fetch(req, environment);
      assert.equal(response.status,status);
      assert.equal(calls.length,0, "não deve chamar provedor");
      assert.equal(response.headers.get("Cache-Control"),"no-store");
      assert.equal(response.headers.get("X-Content-Type-Options"),"nosniff");
      assert.equal(response.headers.get("X-Frame-Options"),"DENY");
      assert.equal(response.headers.get("Access-Control-Allow-Origin"),null);
    });
    await t.test("token inválido, host e ação incompatíveis", async () => {
      for (const reply of [{success:false},{...verification,hostname:"other.example"},{...verification,action:"other"}]) {
        calls=[]; check=reply;
        assert.equal((await worker.fetch(request(),environment)).status,403);
        assert.equal(calls.length,1);
      }
      check=verification;
    });
    await t.test("ausência de segredo Turnstile",async () => {
      calls=[];
      assert.equal((await worker.fetch(request(),{...environment,TURNSTILE_SECRET_KEY:undefined})).status,503);
      assert.equal(calls.length,0);
    });
    await t.test("serviço de verificação indisponível",async () => {
      calls=[]; mode="verify-unavailable";
      assert.equal((await worker.fetch(request(),environment)).status,503);
      assert.equal(calls.length,1); mode="";
    });
    await t.test("provedor de e-mail indisponível e rejeição",async () => {
      for (const errorMode of ["send-unavailable","send-failure"]) { calls=[]; mode=errorMode;
        assert.equal((await worker.fetch(request(),environment)).status,502); assert.equal(calls.length,2);
      } mode="";
    });
    await t.test("envio válido, escapes e minimização de dados",async () => {
      calls=[]; const response=await worker.fetch(request(valid,{headers:{"Content-Type":"application/json; charset=utf-8","CF-Connecting-IP":"192.0.2.1","User-Agent":"private-test-agent"}}),environment);
      assert.equal(response.status,200); assert.equal(calls.length,2);
      const sent=JSON.parse(calls[1].options.body);
      assert.deepEqual(sent.to,["contato@situa.ai"]); assert.equal(sent.reply_to,valid.email);
      assert.ok(sent.html.includes("&lt;script&gt;")); assert.ok(!sent.html.includes("<script>"));
      assert.ok(!sent.html.includes("192.0.2.1")); assert.ok(!sent.html.includes("private-test-agent")); assert.ok(!sent.html.includes("<strong>IP</strong>"));
      assert.ok(calls[1].options.signal);
    });
    await t.test("validar mensagem legítima com Unicode", async () => {
      calls=[];assert.equal((await worker.fetch(request({...valid,mensagem:"🌐".repeat(2000)}),environment)).status,200);assert.equal(calls.length,2);
    });
    await t.test("rota API inexistente",async () => {
      const response=await worker.fetch(new Request("https://situa.ai/api/unknown"),environment);
      assert.equal(response.status,404);assert.equal(response.headers.get("Cache-Control"),"no-store");
    });
  } finally { globalThis.fetch = originalFetch; }
});
