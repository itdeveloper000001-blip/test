// «Оживление» второго подарка (добавлено; основной js/script.js не тронут)
(function () {
  'use strict';

  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = matchMedia('(pointer: fine)').matches;
  var body = document.body;
  var rand = function (a, b) { return a + Math.random() * (b - a); };
  var pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
  var COLORS = ['#f18cb5', '#ffb3cf', '#b8a5ff', '#f3c4db'];

  /* 1. Следим за музыкой: пока играет песня, на body висит класс music_on */
  var playing = new Set();
  var watched = new WeakSet();
  var origPlay = HTMLMediaElement.prototype.play;
  function syncMusic() { body.classList.toggle('music_on', playing.size > 0); }
  HTMLMediaElement.prototype.play = function () {
    var el = this;
    if (!watched.has(el)) {
      watched.add(el);
      el.addEventListener('playing', function () { if (el.muted) return; playing.add(el); syncMusic(); });
      ['pause', 'ended', 'emptied', 'error'].forEach(function (ev) {
        el.addEventListener(ev, function () { playing.delete(el); syncMusic(); });
      });
    }
    return origPlay.apply(el, arguments);
  };

  /* 2. Полоска прокрутки сверху */
  var bar = document.createElement('div');
  bar.className = 'alive_progress';
  body.appendChild(bar);
  var ticking = false;
  function updateBar() {
    var h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')';
    ticking = false;
  }
  addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(updateBar); }
  }, { passive: true });
  updateBar();

  /* 3. Большое бьющееся сердце с орбитой в первом экране */
  var hero = document.querySelector('.hero');
  if (hero) {
    var orb = document.createElement('div');
    orb.className = 'alive_orb';
    orb.setAttribute('aria-hidden', 'true');
    orb.innerHTML =
      '<i class="orb_ring"></i><i class="orb_ring r2"></i>' +
      '<svg viewBox="0 0 24 24"><defs><linearGradient id="aliveGrad" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#ffb3cf"/><stop offset="1" stop-color="#a98bff"/></linearGradient></defs>' +
      '<path fill="url(#aliveGrad)" d="M12 21.35 10.55 20.03C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35Z"/></svg>' +
      '<div class="orb_orbit">' +
      '<b style="--a:0deg;--fs:18px">✦</b>' +
      '<b style="--a:100deg;--fs:14px;--c:#b8a5ff">♥</b>' +
      '<b style="--a:200deg;--fs:16px">✦</b>' +
      '<b style="--a:290deg;--fs:12px;--c:#ffb3cf">♥</b>' +
      '</div>';
    hero.appendChild(orb);
  }

  if (!RM) {
    /* 4. Медленно всплывающие сердечки на заднем плане */
    var layer = document.createElement('div');
    layer.className = 'alive_hearts';
    layer.setAttribute('aria-hidden', 'true');
    var count = (navigator.hardwareConcurrency || 4) < 4 ? 8 : 14;
    for (var i = 0; i < count; i++) {
      var h = document.createElement('i');
      h.textContent = '♥';
      h.style.setProperty('--x', rand(2, 96) + 'vw');
      h.style.setProperty('--s', rand(12, 30) + 'px');
      h.style.setProperty('--c', pick(COLORS));
      h.style.setProperty('--o', rand(0.12, 0.34).toFixed(2));
      h.style.setProperty('--d', rand(16, 30) + 's');
      h.style.setProperty('--dl', rand(-30, 0) + 's');
      h.style.setProperty('--sw', rand(-60, 60) + 'px');
      h.style.setProperty('--b', (Math.random() < 0.35 ? 1.5 : 0) + 'px');
      layer.appendChild(h);
    }
    body.appendChild(layer);

    /* 5. Искорки за курсором и взрыв сердечек по клику / тапу */
    var sparkCap = 60;
    function spark(x, y, opts) {
      if (document.querySelectorAll('.alive_spark').length > sparkCap) return;
      var s = document.createElement('i');
      s.className = 'alive_spark';
      s.textContent = opts.ch;
      s.style.setProperty('--x', x + 'px');
      s.style.setProperty('--y', y + 'px');
      s.style.setProperty('--dx', opts.dx + 'px');
      s.style.setProperty('--dy', opts.dy + 'px');
      s.style.setProperty('--s', opts.size + 'px');
      s.style.setProperty('--c', pick(COLORS));
      s.addEventListener('animationend', function () { s.remove(); });
      body.appendChild(s);
    }
    var lastTrail = 0;
    if (FINE) {
      addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        var now = performance.now();
        if (now - lastTrail < 70) return;
        lastTrail = now;
        spark(e.clientX, e.clientY, { ch: Math.random() < 0.5 ? '♥' : '✦', size: rand(8, 14), dx: rand(-18, 18), dy: rand(-46, -22) });
      }, { passive: true });
    }
    addEventListener('pointerdown', function (e) {
      if (e.target.closest && e.target.closest('.lightbox')) return;
      for (var k = 0; k < 7; k++) {
        var ang = (Math.PI * 2 * k) / 7 + rand(-0.3, 0.3);
        var dist = rand(34, 70);
        spark(e.clientX, e.clientY, { ch: '♥', size: rand(11, 20), dx: Math.cos(ang) * dist, dy: Math.sin(ang) * dist - 16 });
      }
    }, { passive: true });

    /* 6. Плавное появление блоков при прокрутке */
    if ('IntersectionObserver' in window) {
      var rv = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); rv.unobserve(en.target); }
        });
      }, { threshold: 0.15 });
      document.querySelectorAll('.section_heading, .filters, .footer').forEach(function (el) {
        el.classList.add('rv');
        rv.observe(el);
      });
    }
  }

  /* 7. Подсказка под кнопками, пока ничего не выбрано */
  var filtersNav = document.querySelector('.filters');
  var hint = null;
  if (filtersNav) {
    hint = document.createElement('p');
    hint.className = 'alive_hint';
    hint.textContent = '✨ нажми на любую кнопку — появятся фото и заиграет музыка';
    filtersNav.insertAdjacentElement('afterend', hint);
  }

  /* 8. Фото появляются по очереди, когда доходят до экрана */
  var cards = function () { return Array.prototype.slice.call(document.querySelectorAll('.photo_card')); };
  var cardIO = null;
  if (!RM && 'IntersectionObserver' in window) {
    cardIO = new IntersectionObserver(function (entries) {
      var vis = entries.filter(function (e) { return e.isIntersecting; })
        .sort(function (a, b) {
          var ra = a.boundingClientRect, rb = b.boundingClientRect;
          return (ra.top - rb.top) || (ra.left - rb.left);
        });
      vis.forEach(function (en, idx) {
        var c = en.target;
        c.style.setProperty('--i', Math.min(idx, 10));
        c.classList.remove('pre');
        c.classList.add('appear');
        c.addEventListener('animationend', function (ev) {
          if (ev.animationName === 'alive_card') c.classList.remove('appear');
        });
        cardIO.unobserve(c);
      });
    }, { threshold: 0.08 });
  }

  var lastFilter = null;
  document.querySelectorAll('.filter').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var cat = btn.dataset.filter;
      if (cat === 'stop') return;

      if (hint) {
        hint.classList.add('gone');
        var hnode = hint; hint = null;
        setTimeout(function () { hnode.remove(); }, 700);
      }

      if (cat === lastFilter) return;   // та же категория: фото заново не мигаем
      lastFilter = cat;

      if (cardIO) {
        cardIO.disconnect();
        cards().forEach(function (c) {
          c.classList.remove('appear');
          if (!c.hidden) { c.classList.add('pre'); cardIO.observe(c); }
          else c.classList.remove('pre');
        });
      }
    });
  });

  /* 9. Лёгкий «параллакс» фото под мышкой */
  var gallery = document.querySelector('.imgs');
  if (gallery && FINE && !RM) {
    gallery.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var c = e.target.closest('.photo_card');
      if (!c) return;
      var r = c.getBoundingClientRect();
      c.style.setProperty('--tx', (((e.clientX - r.left) / r.width - 0.5) * -14).toFixed(1) + 'px');
      c.style.setProperty('--ty', (((e.clientY - r.top) / r.height - 0.5) * -14).toFixed(1) + 'px');
    });
    gallery.addEventListener('pointerout', function (e) {
      var c = e.target.closest && e.target.closest('.photo_card');
      if (c && !c.contains(e.relatedTarget)) {
        c.style.setProperty('--tx', '0px');
        c.style.setProperty('--ty', '0px');
      }
    });
  }

  /* 10. Просмотр фото: плавная смена кадра и свайпы пальцем */
  var lb = document.querySelector('.lightbox');
  var lbImg = document.querySelector('.lightbox_image');
  if (lb && lbImg) {
    lbImg.addEventListener('load', function () {
      lbImg.classList.remove('pop');
      void lbImg.offsetWidth;
      lbImg.classList.add('pop');
    });
    var sx = 0, sy = 0;
    lb.addEventListener('touchstart', function (e) {
      sx = e.changedTouches[0].clientX; sy = e.changedTouches[0].clientY;
    }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - sx;
      var dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        var b = lb.querySelector(dx < 0 ? '.lightbox_nav.next' : '.lightbox_nav.prev');
        if (b) b.click();
      }
    }, { passive: true });
  }
})();
