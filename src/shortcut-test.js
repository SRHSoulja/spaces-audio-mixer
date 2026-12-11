// Run this first in Shortcuts, from Safari's Share menu.
(() => {
  try {
    const old = document.getElementById('xsm-shortcut-test');
    if (old) old.remove();
    const panel = document.createElement('section');
    panel.id = 'xsm-shortcut-test';
    panel.style.cssText = 'position:fixed;top:16px;left:16px;z-index:2147483647;max-width:calc(100vw - 64px);padding:18px;border-radius:12px;background:#15202b;color:white;font:16px/1.5 system-ui;box-shadow:0 8px 32px #0008';
    const message = document.createElement('p');
    message.textContent = 'Safari script test passed. This confirms page access only; audio mixing has not been tested.';
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = 'Dismiss';
    close.style.cssText = 'padding:12px;font:inherit';
    close.onclick = () => panel.remove();
    panel.append(message, close);
    document.body.appendChild(panel);
    completion({ pageAccess: true });
  } catch (error) {
    completion({ pageAccess: false, error: String(error.message || error) });
  }
})();
