/* Static documents: theme toggle + tiny conveniences. No tracking, no network. */
(function () {
  var root = document.documentElement;
  var buttons = Array.prototype.slice.call(document.querySelectorAll('[data-theme-toggle]'));

  function render() {
    var light = root.dataset.theme === 'light';
    buttons.forEach(function (button) {
      var label = light ? 'Switch to the dark theme' : 'Switch to the light theme';
      button.setAttribute('aria-label', label);
      button.setAttribute('title', label);
    });
  }

  function apply(theme, persist) {
    root.dataset.theme = theme;
    if (persist) {
      try {
        localStorage.setItem('kestrel-theme', theme);
      } catch (error) {
        /* storage may be unavailable; the choice still lasts for this page */
      }
    }
    render();
    try {
      document.dispatchEvent(new CustomEvent('kestrel-theme-change', { detail: theme }));
    } catch (error) {
      /* older engines without CustomEvent constructor still get the theme */
    }
  }

  buttons.forEach(function (button) {
    button.addEventListener('click', function () {
      apply(root.dataset.theme === 'light' ? 'dark' : 'light', true);
    });
  });

  window.addEventListener('storage', function (event) {
    if (event.key === 'kestrel-theme' && (event.newValue === 'light' || event.newValue === 'dark')) {
      apply(event.newValue, false);
    }
  });

  document.querySelectorAll('[data-year]').forEach(function (node) {
    node.textContent = String(new Date().getFullYear());
  });

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(
        function () {
          return true;
        },
        function () {
          return fallbackCopy(text);
        },
      );
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    try {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      var ok = document.execCommand('copy');
      area.remove();
      return ok;
    } catch (error) {
      return false;
    }
  }

  document.querySelectorAll('[data-copy-value], [data-copy-target]').forEach(function (button) {
    var label = button.getAttribute('data-label') || button.textContent;
    var timer = 0;
    button.addEventListener('click', function () {
      var value = button.getAttribute('data-copy-value');
      if (value === null) {
        var target = document.getElementById(button.getAttribute('data-copy-target') || '');
        value = target ? target.innerText : '';
      }
      copyText(value).then(function (ok) {
        button.textContent = ok ? button.getAttribute('data-copied-label') || 'Copied' : 'Select and copy';
        clearTimeout(timer);
        timer = window.setTimeout(function () {
          button.textContent = label;
        }, 2200);
      });
    });
  });

  document.querySelectorAll('[data-share-native]').forEach(function (button) {
    if (!navigator.share) return;
    button.hidden = false;
    button.addEventListener('click', function () {
      navigator
        .share({
          title: button.getAttribute('data-share-title') || document.title,
          text: button.getAttribute('data-share-text') || '',
          url: button.getAttribute('data-share-url') || location.href,
        })
        .catch(function () {});
    });
  });

  render();
})();
