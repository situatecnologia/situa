# Arquitetura — site institucional SITUA (arc42)

Baseline em 27/12/2026: código do commit 53752aac199749d7b776f65b08170c78d8935cf4 e configuração de www validada. Adaptado às 12 seções do [arc42](https://arc42.org/overview/).

## 1. Introdução e objetivos
Apresentar a SITUA e suas verticais e receber contatos comerciais. Partes interessadas: visitantes, equipe comercial, responsável de serviço e equipe técnica. Prioridades: disponibilidade, segurança, entregabilidade, manutenção simples e usabilidade. A SITUA Gestão é apresentada como plataforma em desenvolvimento.

## 2. Restrições
Repositório público; nenhuma credencial/dado pessoal versionado. Preservar recebimento de e-mails. Usar HTTPS e gerenciar dependências externas.

## 3. Contexto e escopo
[C4: contexto e interfaces](c4.md). Navegador, Turnstile, Resend e Google Workspace. Fora do escopo: conta de cliente, CRM, ERP, gestão multiempresa, dados bancários, cartões e pagamentos (terão arquitetura própria).

## 4. Estratégia da solução
Frontend estático, Worker server-side, proteção antispam antes do envio, integração transacional e recebimento institucional. Priorizar simplicidade e separação de responsabilidades.

## 5. Blocos de construção
| Artefato | Responsabilidade |
|---|---|
| index.html e assets/ | Interface pública |
| worker.js | Roteamento e acesso a assets |
| functions/api/contact.js | Validação da entrada, antispam e envio |
| scripts/build-site.mjs | Geração de dist/ somente com recursos públicos |
| wrangler.jsonc | Configuração de build e Worker |

Ver [C4: containers e componentes](c4.md).

## 6. Execução
```mermaid
sequenceDiagram
    actor V as Visitante
    participant N as Navegador
    participant T as Turnstile
    participant W as Worker
    participant R as Resend
    participant G as Google Workspace
    V->>N: Preenche formulário
    N->>T: Verificação
    T-->>N: Token
    N->>W: POST /api/contact
    W->>T: Valida token
    alt Validação bem-sucedida
        W->>R: Solicita envio
        alt Aceito pelo provedor
            R-->>W: Aceito
            W-->>N: Confirmação
            R->>G: Entrega assíncrona
        else Falha de envio
            W-->>N: Erro
        end
    else Validação inválida ou indisponível
        W-->>N: Não envia e informa falha
    end
```
Aceitação pelo provedor não é confirmação de entrega na caixa. Validar ambos em testes autorizados. O contato direto por e-mail é alternativa.

## 7. Implantação
GitHub main → Workers Builds → Worker e dist/. Domínio primário situa.ai, alias www redirecionado permanentemente, caminho e consulta preservados, TLS gerenciado. DNS e provedores têm configuração externa ao Git. Ver [C4: implantação](c4.md).

## 8. Conceitos transversais
Validação server-side, HTTPS, conteúdo executável restrito por CSP, proteção contra enquadramento, limites de requisição, proteção de segredos e minimização de dados de contatos; falha segura na verificação. Publicação restrita ao domínio institucional. Revisão e testes a cada mudança relevante. Observabilidade habilitada no Worker; monitoramento contínuo e metas dependem de implantação/validação. Evitar divulgar dados reais em issues e evidências.

## 9. Decisões
Ver [ADRs](../adr/README.md).

## 10. Requisitos de qualidade
| Cenário | Critério de aceitação proposto |
|---|---|
| Acesso | HTTPS válido; alias redireciona ao principal |
| Contato | Teste autorizado confirma aceitação e entrega |
| Validação inválida | Nenhum envio efetuado |
| Atualização | Build, smoke test e revisão do escopo afetado |
Esses critérios não constituem SLA contratual. Metas quantitativas serão aprovadas pelo responsável.

## 11. Riscos e pendências
Dependência de provedores externos; estabelecer alertas, responsáveis, gestão de incidentes e mudanças. Definir isolamento multiempresa, autenticação, autorização server-side, segregação de dados, trilha de auditoria e recuperação verificável para SITUA Gestão antes de dados reais. Acompanhar no ambiente operacional autorizado.

## 12. Glossário
Lead: contato comercial; Worker: aplicação server-side; Turnstile: verificação de interação; ADR: registro de decisão; PR: proposta de integração de alteração; ITIL: framework de gestão de produtos e serviços de TI.
