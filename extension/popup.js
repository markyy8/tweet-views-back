const api = globalThis.browser ?? globalThis.chrome;
const toggle = document.getElementById('enabled');
const status = document.getElementById('status');

document.getElementById('version').textContent = 'v' + api.runtime.getManifest().version;

function render(enabled) {
  toggle.checked = enabled;
  status.textContent = enabled ? 'Back on every post' : 'Hidden, like X wants';
}

api.storage.local.get({ enabled: true }).then(({ enabled }) => render(enabled));

toggle.addEventListener('change', () => {
  render(toggle.checked);
  api.storage.local.set({ enabled: toggle.checked });
});
