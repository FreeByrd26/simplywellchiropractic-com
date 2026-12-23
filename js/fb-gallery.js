/* fb-gallery.js — carousel for platform Gallery widgets (layout "carousel").
   build_site.py renders every photo of the widget into a .fb-carousel-track (scroll-snap) and keeps the
   widget's own .tos-prev / .tos-next arrows; this makes the arrows page through the track, optionally
   auto-advances, and asks the platform JS to lazy-load backgrounds as slides come into view. */
(function () {
  function init(widget) {
    var track = widget.querySelector('.fb-carousel-track');
    if (!track || track.dataset.fbReady) return;
    track.dataset.fbReady = '1';
    var prev = widget.querySelector('.tos-prev'), next = widget.querySelector('.tos-next');
    var items = track.children;
    function step() { return items.length ? items[0].getBoundingClientRect().width + 2 : track.clientWidth; }
    function perView() { return Math.max(1, Math.round(track.clientWidth / step())); }
    // load the photos of the slides at (and next to) a scroll position, without waiting for the lazy observer
    function loadAround(left) {
      var from = left - step(), to = left + track.clientWidth + step();
      for (var i = 0; i < items.length; i++) {
        var l = items[i].offsetLeft;
        if (l + items[i].offsetWidth >= from && l <= to && window.WebPlatform && WebPlatform._applyGalleryLazyBg) WebPlatform._applyGalleryLazyBg(items[i]);
      }
    }
    function page(dir) {
      var max = track.scrollWidth - track.clientWidth, by = step() * perView(), to = track.scrollLeft + dir * by;
      if (dir > 0 && track.scrollLeft >= max - 2) to = 0;              // wrap to the start
      if (dir < 0 && track.scrollLeft <= 2) to = max;                  // wrap to the end
      to = Math.max(0, Math.min(max, to));
      loadAround(to);
      track.scrollTo({ left: to, behavior: 'smooth' });
    }
    function update() {
      var max = track.scrollWidth - track.clientWidth, single = max < 2;
      if (prev) prev.style.display = single ? 'none' : '';
      if (next) next.style.display = single ? 'none' : '';
    }
    if (prev) prev.addEventListener('click', function (e) { e.preventDefault(); page(-1); });
    if (next) next.addEventListener('click', function (e) { e.preventDefault(); page(1); });
    track.addEventListener('scroll', function () { loadAround(track.scrollLeft); }, { passive: true });
    loadAround(0);
    var every = parseInt(track.dataset.autoplay || '0', 10);
    if (every > 0) {
      var timer = setInterval(function () { page(1); }, every);
      track.addEventListener('pointerenter', function () { clearInterval(timer); });
    }
    window.addEventListener('resize', update);
    update();
  }
  function all() { document.querySelectorAll('.widget.gallery').forEach(init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', all); else all();
})();
