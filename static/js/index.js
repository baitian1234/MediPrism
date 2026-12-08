// MediPrism project page interactions
(function () {
  // ---------- Tabs ----------
  var tabs = document.querySelectorAll(".tab");
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      tabs.forEach(function (t) { t.classList.toggle("is-active", t === tab); });
      document.querySelectorAll(".tab-panel").forEach(function (p) {
        p.classList.toggle("is-active", p.id === "tab-" + tab.dataset.tab);
      });
    });
  });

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
  function onScroll() {
    var y = window.scrollY;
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
