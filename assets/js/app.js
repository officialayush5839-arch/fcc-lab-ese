(function () {
  'use strict';

  /* 1. Service Worker Registration */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/service-worker.js', { scope: '/' }).catch(function (err) {
        console.warn('Service worker registration failed:', err);
      });
    });
  }

  /* 2. Offline / Online Status Indicator */
  var offlineBadge = document.getElementById('offline-indicator');
  function updateOnlineStatus() {
    if (!offlineBadge) return;
    offlineBadge.hidden = navigator.onLine;
  }
  window.addEventListener('online', updateOnlineStatus);
  window.addEventListener('offline', updateOnlineStatus);
  updateOnlineStatus();

  /* 3. PWA Installation Prompt & Instructions */
  var installBtn = document.getElementById('install-btn');
  var installHint = document.getElementById('install-hint');
  var deferredPrompt = null;

  function isStandalone() {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    );
  }

  function updateInstallUI() {
    if (isStandalone()) {
      if (installBtn) installBtn.hidden = true;
      if (installHint) installHint.hidden = true;
      return;
    }

    if (deferredPrompt) {
      if (installBtn) installBtn.hidden = false;
      if (installHint) installHint.hidden = true;
    } else {
      if (installBtn) installBtn.hidden = true;
      if (installHint) {
        var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
        installHint.hidden = false;
        installHint.textContent = isIOS
          ? 'Install on iOS: tap Share in Safari, then choose "Add to Home Screen".'
          : 'Install App: open your browser menu and select "Install app" or "Add to Home screen".';
      }
    }
  }

  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    deferredPrompt = event;
    updateInstallUI();
  });

  if (installBtn) {
    installBtn.addEventListener('click', async function () {
      if (!deferredPrompt) return;
      installBtn.disabled = true;
      deferredPrompt.prompt();
      try {
        await deferredPrompt.userChoice;
      } finally {
        deferredPrompt = null;
        installBtn.disabled = false;
        updateInstallUI();
      }
    });
  }

  window.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    updateInstallUI();
  });

  updateInstallUI();

  /* 4. Code Block Copy Functionality (with Clipboard API + execCommand fallback) */
  function fallbackCopyText(text) {
    var textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);

    var copied = false;
    try {
      copied = document.execCommand('copy');
    } catch (err) {
      copied = false;
    }
    document.body.removeChild(textarea);
    return copied;
  }

  async function copyPlainText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (err) {
        return fallbackCopyText(text);
      }
    }
    return fallbackCopyText(text);
  }

  document.querySelectorAll('pre').forEach(function (preElement) {
    if (preElement.closest('.code-block')) return;

    var wrapper = document.createElement('div');
    wrapper.className = 'code-block';

    var header = document.createElement('div');
    header.className = 'code-block-header';

    var label = document.createElement('span');
    label.className = 'code-block-label';
    label.textContent = 'Command / Snippet';

    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy-btn';
    button.textContent = 'Copy Code';
    button.setAttribute('aria-label', 'Copy code to clipboard');

    var resetTimer = null;
    button.addEventListener('click', async function () {
      var codeEl = preElement.querySelector('code');
      var plainText = (codeEl ? codeEl.textContent : preElement.textContent) || '';
      var ok = await copyPlainText(plainText);

      if (resetTimer) {
        clearTimeout(resetTimer);
      }

      if (ok) {
        button.textContent = 'Copied!';
        button.classList.add('is-copied');
      } else {
        button.textContent = 'Copy failed';
      }

      resetTimer = setTimeout(function () {
        button.textContent = 'Copy Code';
        button.classList.remove('is-copied');
      }, 1600);
    });

    header.appendChild(label);
    header.appendChild(button);

    preElement.parentNode.insertBefore(wrapper, preElement);
    wrapper.appendChild(header);
    wrapper.appendChild(preElement);
  });

  /* 5. Active Question Highlighting & Topbar Indicator */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.question-nav a[href^="#q"]'));
  var activeBadge = document.getElementById('active-question-badge');
  var navById = {};

  navLinks.forEach(function (link) {
    var id = link.getAttribute('href').slice(1);
    navById[id] = link;

    link.addEventListener('click', function () {
      setActiveQuestion(id);
    });
  });

  function setActiveQuestion(id) {
    navLinks.forEach(function (link) {
      var isMatch = link.getAttribute('href') === '#' + id;
      link.classList.toggle('is-active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    if (activeBadge && id) {
      activeBadge.textContent = id.toUpperCase();
    }
  }

  var questionHeadings = Array.prototype.slice.call(document.querySelectorAll('.question h2[id^="q"]'));
  if ('IntersectionObserver' in window && questionHeadings.length > 0) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActiveQuestion(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-75px 0px -70% 0px',
        threshold: 0
      }
    );

    questionHeadings.forEach(function (heading) {
      observer.observe(heading);
    });
  }

  if (window.location.hash && navById[window.location.hash.slice(1)]) {
    setActiveQuestion(window.location.hash.slice(1));
  } else if (questionHeadings.length > 0) {
    setActiveQuestion(questionHeadings[0].id);
  }
})();
