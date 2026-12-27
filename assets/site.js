const menuBtn = document.getElementById('menuBtn');
const navLinks = document.getElementById('navLinks');
const year = document.getElementById('year');
year.textContent = new Date().getFullYear();

menuBtn?.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});
  
navLinks?.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => navLinks.classList.remove('open'));
});

// Envio via Cloudflare Worker, com validação Turnstile no servidor.
const form = document.getElementById('contactForm');
const status = document.getElementById('formStatus');

form?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const submitButton = form.querySelector('button[type="submit"]');
  if (submitButton?.disabled) return;
  const data = Object.fromEntries(new FormData(form).entries());

  // O widget cria cf-turnstile-response; o servidor verifica o token.
  if (!data['cf-turnstile-response']) {
    status.dataset.state = 'error';
    status.textContent = 'Aguarde a verificação de segurança ou conclua o desafio, se exibido. Se não funcionar, escreva para contato@situa.ai.';
    return;
  }
  status.dataset.state = 'sending';
  status.textContent = 'Enviando...';
  if (submitButton) submitButton.disabled = true;

  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    if (res.status === 429) {
      status.dataset.state = 'error';
      status.textContent = 'Muitas tentativas em pouco tempo. Aguarde um momento antes de tentar novamente.';
      return;
    }
    const result = await res.json().catch(() => null);
    if (!res.ok || result?.ok !== true) {
      if (result?.code === 'TURNSTILE_INVALID') {
        status.dataset.state = 'error';
        status.textContent = 'A verificação de segurança expirou ou não foi concluída. Aguarde a nova verificação e tente novamente.';
        return;
      }
      if (result?.code === 'TURNSTILE_UNAVAILABLE') {
        status.dataset.state = 'error';
        status.textContent = 'A verificação de segurança está temporariamente indisponível. Tente novamente ou escreva para contato@situa.ai.';
        return;
      }
      throw new Error('Falha ao enviar');
    }
    status.dataset.state = 'success';
    status.textContent = 'Mensagem enviada com sucesso! Obrigado pelo contato.';
    form.reset();
  } catch (err) {
    status.dataset.state = 'error';
    status.textContent = 'Não foi possível enviar. Tente novamente ou escreva para contato@situa.ai.';
  } finally {
    // Tokens são de uso único. Preserve a mensagem em caso de falha.
    try { window.turnstile?.reset(); } catch (_) {}
    if (submitButton) submitButton.disabled = false;
  }
});
