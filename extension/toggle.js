// Applies the popup's on/off switch to open X tabs, instantly and without reloading.
// Runs in the extension's isolated world (it needs extension storage); the views
// themselves are drawn by content.js in the page's world.
(() => {
  const api = globalThis.browser ?? globalThis.chrome;
  const root = document.documentElement;

  const style = document.createElement('style');
  style.textContent = 'html[data-tvb-off] [data-tvb-views]{display:none!important}';
  root.appendChild(style);

  const apply = (enabled) => root.toggleAttribute('data-tvb-off', !enabled);

  api.storage.local.get({ enabled: true }).then(({ enabled }) => apply(enabled));
  api.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.enabled) apply(changes.enabled.newValue !== false);
  });
})();
