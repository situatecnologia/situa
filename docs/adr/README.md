# ADRs — decisões arquiteturais

| ADR | Assunto | Estado |
|---|---|---|
| [0001](0001-hospedagem.md) | Cloudflare Workers e assets estáticos | Aceito (retrospectivo) |
| [0002](0002-email.md) | Envio transacional dedicado | Aceito (retrospectivo) |
| [0003](0003-antispam.md) | Turnstile com verificação no servidor | Aceito (retrospectivo) |
| [0004](0004-dominio.md) | Domínio principal e alias www | Aceito (retrospectivo) |
| [0005](0005-padrao.md) | Padrão C4, arc42, ADRs e ITIL | Aceito (diretriz SITUA) |
| [0006](0006-defesa-em-profundidade.md) | Superfície pública mínima e segurança em camadas | Aceito — implantação sujeita a validação |

Os ADRs retrospectivos documentam o que foi implementado; alternativas listadas são opções retrospectivas, não evidência de avaliação formal original.

## Modelo para novos ADRs
- Título numerado, data, estado (Proposto/Aceito/Rejeitado/Substituído/Descontinuado), responsável, referências.
- Contexto: problema, requisitos e restrições.
- Alternativas: comparação, critérios e incertezas.
- Decisão: escolha e razão.
- Consequências: benefícios, compromissos, riscos e implicações operacionais.
- Evidência e referências: PR ou mudança pertinente (somente informação compartilhável).

Uma decisão substituída merece novo ADR com referência cruzada; não apagar a decisão histórica. Não criar ADR para ajustes rotineiros.
