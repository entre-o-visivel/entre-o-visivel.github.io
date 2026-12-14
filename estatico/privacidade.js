import { apagarTudo } from './util.js';
const b = document.getElementById('apagar'); b.hidden = false;
b.addEventListener('click', async () => {
  apagarTudo();
  try { for (const r of await navigator.serviceWorker.getRegistrations()) if (r.scope.startsWith(new URL('./', location.href).href)) await r.unregister(); for (const c of await caches.keys()) if (c.startsWith('evi-')) await caches.delete(c); } catch { /* sem cópia guardada */ }
  ['texto', 'cores', 'espaco', 'foco'].forEach((k) => document.documentElement.removeAttribute('data-' + k));
  document.getElementById('apagado').textContent = 'Pronto. Tudo deste site foi apagado deste aparelho.';
});
