# ADR-0001 — Cloudflare Workers e assets estáticos
Data de registro: 27/12/2026 | Aceito (retrospectivo).

**Contexto:** disponibilizar o site institucional e processar contatos no servidor sem gerenciar infraestrutura dedicada.

**Alternativas:** hospedagem estática com API separada; servidor full-stack; solução gerenciada no edge.

**Decisão:** Cloudflare Workers com assets estáticos, processamento server-side e fonte versionada no GitHub.

**Consequências:** implantação simples e conjunta; dependência do provedor e necessidade de gestão de configuração e build. SITUA Gestão terá arquitetura própria.

**Evidências:** [wrangler.jsonc](../../wrangler.jsonc), [worker.js](../../worker.js).
