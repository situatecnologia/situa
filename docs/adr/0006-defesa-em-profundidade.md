# ADR-0006 — Superfície pública mínima e segurança em camadas

Data: 27/12/2026 | Estado: Aceito como decisão de hardening; validar implantação separadamente.

**Contexto:** proteger o serviço institucional desde sua origem sem prejudicar visitantes, e-mail ou serviços de terceiros.

**Alternativas:** confiar apenas no provedor de edge e antispam; impor controles também no navegador e servidor; criar infraestrutura de segurança dedicada.

**Decisão:** restringir a publicação ao domínio institucional, limitar e validar requisições, separar conteúdo executável de HTML, aplicar política de conteúdo e cabeçalhos de proteção, manter antispam obrigatório, limitar esperas de integrações e minimizar dados encaminhados por e-mail. Usar proteção de taxa no edge quando disponível, com escopo e validação proporcionais.

**Consequências:** menor superfície exposta e defesa em profundidade sem novo provedor. CSP permite estilos inline exigidos pelo layout/widget, mas não scripts inline. HSTS restrito ao hostname, sem incluir subdomínios. Alterações devem passar por testes locais e validação real do formulário; observar erros e ter reversão disponível. Reavaliar antes de implantar funcionalidades autenticadas.
