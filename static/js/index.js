// MediPrism project page interactions
(function () {
  // ---------- Tabs (sliding ink + directional entrance) ----------
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tabs .tab"));
  var ink = document.querySelector(".tab-ink");
  var current = 0;
  function moveInk() {
    var t = tabs[current];
    if (!ink || !t) return;
    ink.style.width = t.offsetWidth + "px";
    ink.style.transform = "translateX(" + t.offsetLeft + "px)";
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () {
      if (i === current) return;
      var dir = i > current ? "from-right" : "from-left";
      current = i;
      tabs.forEach(function (t) { t.classList.toggle("is-active", t === tab); });
      document.querySelectorAll(".tab-panel").forEach(function (p) {
        var on = p.id === "tab-" + tab.dataset.tab;
        p.classList.remove("from-left", "from-right", "is-active");
        if (on) { void p.offsetWidth; p.classList.add(dir, "is-active"); }
      });
      moveInk();
    });
  });
  moveInk();
  window.addEventListener("resize", moveInk);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveInk);

  // ---------- Lightbox ----------
  var lb = document.createElement("div");
  lb.className = "lightbox";
  lb.innerHTML = '<button class="lightbox-close" aria-label="关闭">&times;</button><img alt="">';
  document.body.appendChild(lb);
  var lbImg = lb.querySelector("img");
  document.querySelectorAll(".shot img, .chart img, .honor-item img").forEach(function (img) {
    img.addEventListener("click", function () {
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt;
      lb.classList.add("open");
    });
  });
  function closeLb() { lb.classList.remove("open"); }
  lb.addEventListener("click", closeLb);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeLb(); });

  // ---------- Nav / back-to-top / active link ----------
  var nav = document.querySelector(".topnav");
  var topBtn = document.querySelector(".scroll-to-top");
  var links = Array.prototype.slice.call(document.querySelectorAll(".topnav-links a"));
  var targets = links.map(function (a) { return document.querySelector(a.getAttribute("href")); });
  var progress = document.querySelector(".progress");
  function onScroll() {
    var y = window.scrollY;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";
    nav.classList.toggle("visible", y > 380);
    topBtn.classList.toggle("visible", y > 600);
    var current = -1;
    targets.forEach(function (t, i) { if (t && t.getBoundingClientRect().top < 120) current = i; });
    links.forEach(function (a, i) { a.classList.toggle("active", i === current); });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  topBtn.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });

  // ---------- Reveal on scroll ----------
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.06 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  // ---------- Architecture arrows: draw in when visible, loops keep flowing ----------
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll(".arch-fig svg").forEach(function (svg) {
    var draws = [];
    svg.querySelectorAll("path").forEach(function (p) {
      var hasMarker = p.getAttribute("marker-end") || (p.parentNode.getAttribute && p.parentNode.getAttribute("marker-end"));
      if (!hasMarker) return;
      if (p.getAttribute("stroke-dasharray")) { p.classList.add("flowing"); return; }
      if (reduce) return;
      var len = p.getTotalLength();
      p.style.strokeDasharray = len;
      p.style.strokeDashoffset = len;
      p.style.opacity = 0;
      p.classList.add("draw");
      draws.push(p);
    });
    if (!draws.length) return;
    function run() {
      draws.forEach(function (p, i) {
        p.style.transitionDelay = (i * 110) + "ms";
        p.style.strokeDashoffset = 0;
        p.style.opacity = 1;
      });
    }
    if ("IntersectionObserver" in window) {
      var aio = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { run(); aio.disconnect(); } });
      }, { threshold: 0.3 });
      aio.observe(svg);
    } else { run(); }
  });

  // ---------- Count-up stats ----------
  function countUp(el) {
    var raw = el.dataset.count;
    var target = parseFloat(raw);
    var decimals = (raw.split(".")[1] || "").length;
    var comma = el.dataset.comma === "1";
    var start = performance.now();
    function fmt(v) {
      var s = v.toFixed(decimals);
      return comma ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ",") : s;
    }
    (function step(now) {
      var p = Math.min(1, (now - start) / 1200);
      el.textContent = fmt(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    })(start);
  }
  if ("IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { countUp(en.target); cio.unobserve(en.target); }
      });
    }, { threshold: 0.5 });
    document.querySelectorAll("[data-count]").forEach(function (c) { cio.observe(c); });
  }
})();
