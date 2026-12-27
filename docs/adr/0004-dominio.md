# ADR-0004 — Domínio principal e alias www
Data de registro: 27/12/2026 | Aceito (retrospectivo).

**Contexto:** aceitar os dois endereços e manter uma referência única do conteúdo.

**Alternativas:** servir dois hostnames diretamente ou redirecionar o alias.

**Decisão:** https://situa.ai como canônico; www.situa.ai redireciona permanentemente para HTTPS no principal, mantendo caminho e parâmetros.

**Consequências:** menos duplicidade e compatibilidade com hostname do formulário; mudanças futuras de DNS/TLS e regras requerem validação.

**Evidência:** regra habilitada e teste externo 301 → 200; acesso real validado em 27/12/2026.
