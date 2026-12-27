# ADR-0003 — Turnstile e validação no servidor
Data de registro: 27/12/2026 | Aceito (retrospectivo).

**Contexto:** mitigar envios automatizados sem fricção desnecessária aos visitantes.

**Alternativas:** validação só no cliente; CAPTCHA tradicional; desafio gerenciado com validação server-side.

**Decisão:** Turnstile gerenciado e validação obrigatória no servidor antes do envio, com falha segura se a verificação não funcionar.

**Consequências:** reduz parte do abuso, mas não elimina todo spam; exige disponibilidade da integração e testes de rejeição. Contato direto por e-mail é alternativa.

**Evidência:** [PR #6](https://github.com/situatecnologia/situa/pull/6).
