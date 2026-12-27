# Governança operacional — práticas ITIL

## Catálogo inicial
| Campo | Definição |
|---|---|
| Serviço | Site institucional SITUA |
| Beneficiários | Visitantes e equipe comercial |
| Valor | Informações e recebimento de contatos |
| Dependências | Cloudflare, GitHub, Turnstile, Resend, Google Workspace |
| Serviço de contato | contato@situa.ai |
| Papéis | Responsável pelo serviço, técnico e atendimento — a formalizar |

## Práticas prioritárias
| Prática | Aplicação |
|---|---|
| Service desk e solicitações | Centralizar, classificar, encaminhar e confirmar atendimento |
| Incidentes | Priorizar por impacto e urgência; restaurar e confirmar |
| Problemas | Investigar causas e converter prevenção em melhorias |
| Monitoramento e eventos | Verificar HTTPS, disponibilidade, formulário, entrega e build |
| Habilitação de mudanças | Classificar risco, autorizar, testar, prever reversão |
| Liberação e implantação | Versionar, revisar, publicar, testar e registrar |
| Configuração/ativos | Relacionar dependências, responsáveis e fonte de verdade |
| Nível de serviço | Definir metas realistas e acompanhar evidências |
| Segurança e fornecedores | Acesso mínimo necessário, configuração e dependências |
| Melhoria contínua | Backlog priorizado, revisão e acompanhamento |

## Fluxo de alteração
```mermaid
flowchart TD
    A["Pedido e motivo"] --> B["Impacto e risco"]
    B --> C["Plano de testes e reversão"]
    C --> D["Aprovação"]
    D --> E["Revisão, documentação e implantação"]
    E --> F{"Validação"}
    F -->|"OK"| G["Evidência e encerramento"]
    F -->|"Falha"| H["Reverter ou mitigar; incidente"]
    H --> B
```
- Padrão: repetível, baixo risco, procedimento testado e previamente autorizado.
- Normal: avaliação e aprovação proporcionais ao risco.
- Emergencial: autorização adequada, mitigação imediata e revisão posterior.

Mudança de arquitetura: atualizar arc42/C4 e criar ADR quando relevante. Mudanças fora do Git devem documentar efeito e teste; PR não substitui autorização operacional.

## Incidentes e solicitações
Prioridades propostas: P1 interrupção crítica ou segurança grave (escalar imediatamente); P2 degradação importante; P3 impacto limitado; P4 baixa urgência. Distinguir solicitação de incidente. Registrar sintomas, impacto, responsável, ação, recuperação e necessidade de gestão de problema. Tempos de resposta e resolução a definir com a capacidade da equipe.

## Monitoramento e melhoria
Validação proposta após cada mudança: HTTPS nos dois endereços; contato legítimo em teste autorizado e entrega real; verificação controlada de rejeição antispam; status de build; dependências externas. Revisão periódica de disponibilidade, tempo de restauração, mudanças bem-sucedidas, recorrências e entregabilidade. Proposta inicial de revisão mensal; definição de SLO/SLA, responsáveis, alertas e ferramentas depende de aprovação e configuração. Não afirmar que há monitoramento contínuo sem evidência.

## Registros
Utilizar [modelos](templates.md) em ambiente privado. Catálogo detalhado, credenciais, histórico de chamados, logs, dados pessoais e evidências internas nunca devem ser publicados neste repositório. Adoção proporcional das práticas [ITIL](https://www.peoplecert.org/help-and-support/faq-itil); não é certificação.
