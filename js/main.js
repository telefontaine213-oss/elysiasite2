// Main interactions: hamburger + copy buttons + smooth anchors
document.addEventListener('DOMContentLoaded', () => {
  // Hamburger menu
  const hamburger = document.querySelector('.hamburger');
  const menu = document.querySelector('.menu');
  if(hamburger && menu){
    hamburger.addEventListener('click', () => {
      menu.classList.toggle('open');
      const expanded = hamburger.getAttribute('aria-expanded') === 'true';
      hamburger.setAttribute('aria-expanded', (!expanded).toString());
    });
  }

  // Copy buttons
  document.querySelectorAll('.btn.copy').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-copy-target');
      const el = document.querySelector(target);
      if(el){
        navigator.clipboard.writeText((el.textContent || '').trim()).then(() => {
          const old = btn.textContent;
          btn.textContent = 'Copié !';
          setTimeout(()=> btn.textContent = old, 1200);
        });
      }
    });
  });

  // Refresh buttons -> call global function from status.js
  document.querySelectorAll('.btn.refresh').forEach(btn => {
    btn.addEventListener('click', () => {
      const kind = btn.getAttribute('data-kind');
      if(window.refreshStatus){
        window.refreshStatus(kind);
      }
    });
  });
});
