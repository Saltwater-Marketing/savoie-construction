// Portfolio lightbox: tap a photo to enlarge, arrows and swipe to move through its section.
(function () {
  var dlg = document.querySelector(".lightbox");
  if (!dlg || !dlg.showModal) return;
  var img = dlg.querySelector("img"), cap = dlg.querySelector(".lb-cap");
  var set = [], i = 0, startX = null;
  function show(n) {
    i = (n + set.length) % set.length;
    var a = set[i];
    img.src = a.getAttribute("href");
    img.alt = a.dataset.cap || "";
    cap.textContent = a.dataset.cap || "";
  }
  document.querySelectorAll("a[data-lb]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      set = Array.prototype.slice.call(document.querySelectorAll('a[data-lb="' + a.dataset.lb + '"]'));
      show(set.indexOf(a));
      dlg.showModal();
    });
  });
  dlg.querySelector(".lb-close").addEventListener("click", function () { dlg.close(); });
  dlg.querySelector(".lb-prev").addEventListener("click", function () { show(i - 1); });
  dlg.querySelector(".lb-next").addEventListener("click", function () { show(i + 1); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg || e.target.classList.contains("lb-inner")) dlg.close(); });
  dlg.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") show(i - 1);
    if (e.key === "ArrowRight") show(i + 1);
  });
  dlg.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, { passive: true });
  dlg.addEventListener("touchend", function (e) {
    if (startX === null) return;
    var dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) show(dx < 0 ? i + 1 : i - 1);
    startX = null;
  });
  dlg.addEventListener("close", function () { img.removeAttribute("src"); });
})();
