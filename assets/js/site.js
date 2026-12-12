// site-22 (same script as site-21): floating nav, section-wave trigger, counters, live citations, external links in new tabs.
(function () {
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasIO = "IntersectionObserver" in window;

  // external links open in a new tab
  document.querySelectorAll('a[href^="http"]').forEach(function (a) {
    if (a.hostname !== location.hostname) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
  });

  // entrance stagger index for bento cards
  document.querySelectorAll(".bento .card").forEach(function (c, i) { c.style.setProperty("--i", i); });

  // hover spotlight: the card's glow and border light follow the pointer
  document.querySelectorAll(".bento .card").forEach(function (c) {
    c.addEventListener("pointermove", function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty("--mx", (e.clientX - r.left) + "px");
      c.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });

  // glass rings on the nav and the stack labels
  document.querySelectorAll(".float-nav, .glass-label").forEach(function (el) { el.classList.add("ring"); });

  // floating nav: appears after the hero, highlights the section in view
  var nav = document.querySelector("[data-float]"), hero = document.querySelector(".hero");
  function onScroll() { if (nav && hero) nav.classList.toggle("show", hero.getBoundingClientRect().bottom < 40); }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  if (hasIO) {
    var links = {}; document.querySelectorAll("[data-nav]").forEach(function (a) { links[a.getAttribute("data-nav")] = a; });
    var targets = ["work", "experience", "projects", "education", "contact"].map(function (id) {
      var el = document.getElementById(id); return el && (el.closest("section, footer") || el);
    }).filter(Boolean);
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var id = e.target.id || (e.target.querySelector("h2[id]") || {}).id;
        Object.keys(links).forEach(function (k) { links[k].classList.toggle("on", k === id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    targets.forEach(function (t) { io.observe(t); });
  }

  // section titles: start the colour flow when the section comes into view
  var heads = document.querySelectorAll(".sec-head");
  if (hasIO && !reduce) {
    var ho = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); ho.unobserve(e.target); } }); }, { threshold: 0.6 });
    heads.forEach(function (h) { ho.observe(h); });
  }

  // counters: count up once when visible
  function run(span) {
    var to = +span.getAttribute("data-to"), suf = span.getAttribute("data-suffix") || "", t0 = null, dur = 1400;
    if (reduce) { span.textContent = to + suf; return; }
    function step(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); span.textContent = Math.round(to * e) + suf; if (p < 1) requestAnimationFrame(step); }
    span.textContent = "0" + suf; requestAnimationFrame(step);
  }
  var nums = document.querySelectorAll("[data-to]");
  if (hasIO) {
    var co = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { run(e.target); co.unobserve(e.target); } }); }, { threshold: 0.7 });
    nums.forEach(function (n) { co.observe(n); });
  }

  // live citation count (OpenAlex) on every page load; static fallback stays if offline
  var box = document.querySelector("[data-cites]");
  if (box && window.fetch && window.JD_DOI) {
    box.classList.add("loading");
    fetch("https://api.openalex.org/works/doi:" + window.JD_DOI, { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        box.classList.remove("loading");
        if (!d || typeof d.cited_by_count !== "number") return;
        box.querySelector("[data-cites-n]").textContent = "Cited by " + d.cited_by_count;
        box.querySelector("[data-cites-src]").textContent = "(OpenAlex, live)";
      })
      .catch(function () { box.classList.remove("loading"); });
  }
})();
