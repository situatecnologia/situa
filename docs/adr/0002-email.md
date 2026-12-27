# ADR-0002 — Envio transacional dedicado
Data de registro: 27/12/2026 | Aceito (retrospectivo).

**Contexto:** entregar contatos comerciais sem interferir no recebimento institucional.

**Alternativas:** SMTP próprio; serviço transacional; integração de atendimento dedicada.

**Decisão:** enviar contatos via Resend com domínio de envio verificado, recebido no Google Workspace, mantendo serviços de recebimento existentes.

**Consequências:** separação de responsabilidades, dependência da autenticação e disponibilidade de e-mail; acompanhar entregabilidade e confirmar recepção real nos testes.

**Evidência:** [README](../../README.md).
