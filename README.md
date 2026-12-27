# situa
Site institucional da SITUA

## Publicação

O projeto utiliza Cloudflare Workers com assets estáticos e função server-side para `POST /api/contact`.

O comando `npx wrangler deploy` executa o build estático antes da implantação. O conteúdo público é gerado em `dist/`.

Configurar o segredo `RESEND_API_KEY` no ambiente de produção do Worker, não no Git. O remetente padrão `site@envios.situa.ai` deve pertencer a domínio verificado no Resend; o endereço de destino é `contato@situa.ai`.

## Proteção contra spam

O formulário utiliza Cloudflare Turnstile no modo gerenciado, com widget limitado ao hostname `situa.ai` e ação `contact`. A chave pública está no HTML; configure `TURNSTILE_SECRET_KEY` como segredo do Worker de produção, nunca no Git. O endpoint valida o token, o hostname e a ação via Siteverify antes de enviar ao Resend. Mantenha o segredo e o widget ativo, pois a API falha de forma segura quando a validação não está disponível.

## Documentação e governança

Consulte [docs/README.md](docs/README.md) para arquitetura C4 + arc42, ADRs e governança operacional baseada em ITIL.

## Segurança e testes

O domínio de produção é exclusivo; o endpoint de contato limita tipo, origem, método e tamanho de entrada antes de integrações externas. Headers de segurança são aplicados a assets e API. Para testar sem enviar e-mail real: `node --test tests/contact.test.mjs`. O site deve ser validado em HTTPS após implantação; detalhes operacionais permanecem restritos.
