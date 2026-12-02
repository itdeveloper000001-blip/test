// Плавный переход на второй подарок (добавлено; основной script.js не тронут)
(function () {
  function go(url) {
    if (document.body.classList.contains("leaving")) return;
    document.body.classList.add("leaving");

    // музыку первой части плавно приглушаем
    if (typeof song !== "undefined" && !song.paused) {
      // iPhone не даёт менять громкость из кода, поэтому пауза не должна зависеть от volume
      let steps = 0;
      const t = setInterval(function () {
        steps++;
        try { song.volume = Math.max(0, song.volume - 0.08); } catch (e) {}
        if (steps >= 12 || song.volume <= 0) { song.pause(); clearInterval(t); }
      }, 70);
    }
    setTimeout(function () { location.href = url; }, 900);
  }

  document.querySelectorAll("[data-go]").forEach(function (b) {
    b.addEventListener("click", function () { go(b.dataset.go); });
  });

  // если вернулись назад кнопкой браузера - убрать затемнение
  window.addEventListener("pageshow", function () {
    document.body.classList.remove("leaving");
  });
})();
