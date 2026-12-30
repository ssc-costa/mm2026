const menuButton = document.querySelector('[data-menu-button]');
const mobilePanel = document.querySelector('[data-mobile-panel]');

if (menuButton && mobilePanel) {
  const setMenuOpen = (isOpen) => {
    mobilePanel.classList.toggle('open', isOpen);
    menuButton.setAttribute('aria-expanded', String(isOpen));
  };
  menuButton.addEventListener('click', () => {
    setMenuOpen(!mobilePanel.classList.contains('open'));
  });
  // Close the sticky navigation before the browser follows an in-page link.
  // Otherwise the expanded menu can cover the quote form after scrolling.
  mobilePanel.addEventListener('click', (event) => {
    if (event.target.closest('a[href]')) setMenuOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobilePanel.classList.contains('open')) {
      setMenuOpen(false);
      menuButton.focus();
    }
  });
  window.addEventListener('resize', () => {
    if (getComputedStyle(menuButton).display === 'none') setMenuOpen(false);
  });
}

document.querySelectorAll('[data-year]').forEach((node) => {
  node.textContent = new Date().getFullYear();
});
