// Loads the lessons, icons, pictures and the program, and starts it. What the program needs from the page is in __italiano.
(function () {
  var it = window.__italiano = { content: {}, icons: {}, pictures: {}, errors: [] };

  it.log = function (s) {
    it.errors.push(s);
    console.error('[italiano] ' + s);
  };
  var hide;
  it.toast = function (s, ms) {
    var t = document.getElementById('toast');
    t.textContent = s;
    t.className = 'on';
    clearTimeout(hide);
    hide = setTimeout(function () { t.className = ''; }, ms);
  };

  // iPhones only allow sound and speech after a touch.
  function wake() {
    if (!it.audio) {
      var A = window.AudioContext || window.webkitAudioContext;
      if (A) it.audio = new A();
    }
    if (it.audio && it.audio.state !== 'running') it.audio.resume();
    if (!it.spoke && window.speechSynthesis) {
      it.spoke = true;
      var u = new SpeechSynthesisUtterance(' ');
      u.volume = 0;
      speechSynthesis.speak(u);
    }
  }
  addEventListener('pointerup', wake, true);
  addEventListener('keydown', wake, true);

  // The keyboard makes the visible part smaller: the app follows, as on Android.
  var v = window.visualViewport;
  function fit() {
    document.documentElement.style.setProperty('--h', Math.round(v ? v.height : innerHeight) + 'px');
    document.documentElement.classList.toggle('keys', !!v && innerHeight - v.height > 120);
    scrollTo(0, 0);
  }
  (v || window).addEventListener('resize', fit);
  fit();

  if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js');

  // On an iPhone it belongs on the home screen: what you'd practise in Safari itself stays behind there.
  var iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var installed = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  function install() {
    return new Promise(function (ok) {
      if (!iphone || installed || sessionStorage.browser) return ok();
      var b = document.getElementById('install');
      b.innerHTML = '<img src="icon-180.png" alt=""><h1>Italiano</h1><ol><li><svg viewBox="0 0 24 24" aria-label="Deel"><path d="M12 15V3m0 0L8 7m4-4 4 4M7 10H5v11h14V10h-2"/></svg><span>Tik op Deel</span></li>'
        + '<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3zM12 8v8M8 12h8"/></svg><span>Zet op beginscherm</span></li></ol><button>Toch hier openen</button>';
      b.hidden = false;
      b.querySelector('button').onclick = function () { sessionStorage.browser = 1; b.hidden = true; ok(); };
    });
  }

  function picture(p) {
    return new Promise(function (ok) {
      var i = new Image();
      i.onload = function () { it.pictures[p] = i; ok(); };
      i.onerror = ok;
      i.src = p;
    });
  }
  function program() {
    return new Promise(function (ok, no) {
      var s = document.createElement('script');
      s.src = 'italiano.js';
      s.onload = ok;
      s.onerror = no;
      document.body.appendChild(s);
    });
  }
  var fonts = document.fonts ? Promise.all([400, 600, 700].map(function (w) { return document.fonts.load(w + ' 16px Figtree').catch(function () {}); })) : 0;
  Promise.all([
    fetch('data.json').then(function (r) { return r.json(); }).then(function (d) {
      it.content = d.content;
      it.icons = d.icons;
      return Promise.all(d.pictures.map(picture));
    }), program(), fonts
  ]).then(install).then(function () { main([]); }).catch(function (e) {
    it.log('start: ' + e);
    document.getElementById('app').innerHTML = '<p class="sorry">Italiano kon niet laden. Kijk of je internet hebt en probeer opnieuw.</p>';
  });
})();
