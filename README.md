# situa
Site institucional da SITUA

## Publicação

O projeto utiliza Cloudflare Workers com assets estáticos e função server-side para `POST /api/contact`.

O comando `npx wrangler deploy` executa o build estático antes da implantação. O conteúdo público é gerado em `dist/`.

Configurar o segredo `RESEND_API_KEY` no ambiente de produção do Worker, não no Git. O remetente padrão `site@envios.situa.ai` deve pertencer a domínio verificado no Resend; o endereço de destino é `contato@situa.ai`.
