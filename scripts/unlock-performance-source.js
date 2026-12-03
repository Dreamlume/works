(() => {
  const form = document.querySelector('[data-evidence-unlock]');
  if (!form) return;

  const input = form.querySelector('input');
  const button = form.querySelector('button');
  const status = form.querySelector('[data-evidence-status]');
  const decode = base64 => Uint8Array.from(atob(base64), character => character.charCodeAt(0));
  document.querySelector('[data-performance-source-open]').addEventListener('click', () => input.focus());

  form.addEventListener('submit', async event => {
    event.preventDefault();
    button.disabled = true;
    status.textContent = '正在解锁…';
    const password = input.value;
    input.value = '';

    try {
      const response = await fetch('./performance-source.enc.json');
      if (!response.ok) throw new Error('Missing evidence');
      const { salt, iv, iterations, encrypted } = await response.json();
      const material = await crypto.subtle.importKey(
        'raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']
      );
      const key = await crypto.subtle.deriveKey(
        { name: 'PBKDF2', salt: decode(salt), iterations, hash: 'SHA-256' },
        material, { name: 'AES-GCM', length: 256 }, false, ['decrypt']
      );
      const plaintext = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: decode(iv) }, key, decode(encrypted));
      form.parentElement.innerHTML = new TextDecoder().decode(plaintext);
      document.querySelector('#performance-source-title').setAttribute('tabindex', '-1');
      document.querySelector('#performance-source-title').focus();
    } catch (error) {
      status.textContent = error.name === 'OperationError' ? '密码错误，请重试。' : '暂时无法解锁，请刷新后重试。';
      input.focus();
    } finally {
      button.disabled = false;
    }
  });
})();
