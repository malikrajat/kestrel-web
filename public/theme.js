/* Runs before first paint so the saved theme never flashes. Shared by the main
   page and the static documents. Kept tiny and dependency-free on purpose. */
(function () {
  var root = document.documentElement;
  try {
    var stored = localStorage.getItem('kestrel-theme');
    var prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
    var theme = stored === 'light' || stored === 'dark' ? stored : prefersLight ? 'light' : 'dark';
    root.dataset.theme = theme;
    var water = localStorage.getItem('kestrel-water');
    root.dataset.water = water === 'off' ? 'off' : 'on';
  } catch (error) {
    root.dataset.theme = 'dark';
    root.dataset.water = 'on';
  }
  root.classList.add('js');
})();
