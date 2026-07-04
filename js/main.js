/* ============ Dusk & Dawn — cinematic interactions ============ */
(function () {
  var WA = "919087388787";

  /* ---------- loader with progress ---------- */
  var loader = document.getElementById("loader");
  var bar = document.getElementById("loaderBar");
  var prog = 0;
  var tick = setInterval(function () {
    prog = Math.min(prog + Math.random() * 22, 92);
    if (bar) bar.style.width = prog + "%";
  }, 180);
  function finishLoad() {
    clearInterval(tick);
    if (bar) bar.style.width = "100%";
    setTimeout(function () { loader && loader.classList.add("done"); }, 450);
  }
  window.addEventListener("load", finishLoad);
  setTimeout(finishLoad, 3800); // never trap the visitor

  /* ---------- cursor glow (desktop) ---------- */
  var glow = document.getElementById("glow");
  if (glow && window.matchMedia("(pointer:fine)").matches) {
    var gx = 0, gy = 0, tx = 0, ty = 0, raf;
    document.addEventListener("mousemove", function (e) { tx = e.clientX; ty = e.clientY; if (!raf) loop(); });
    function loop() {
      raf = requestAnimationFrame(loop);
      gx += (tx - gx) * 0.12; gy += (ty - gy) * 0.12;
      glow.style.left = gx + "px"; glow.style.top = gy + "px";
    }
  }

  /* ---------- hero video source by viewport ---------- */
  var hv = document.getElementById("heroVideo");
  if (hv) {
    var mob = window.matchMedia("(max-width:700px)").matches;
    hv.src = mob ? "assets/hero_mobile.mp4" : "assets/hero.mp4";
    hv.poster = mob ? "assets/hero_poster_m.jpg" : "assets/hero_poster.jpg";
    hv.load(); hv.play().catch(function () {});
  }

  /* ---------- hero sound toggle ---------- */
  var sb = document.getElementById("soundBtn");
  var onIcon = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 9v6h4l6 5V4L8 9H4z" fill="currentColor" stroke="none"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
  var offIcon = sb ? sb.innerHTML : "";
  if (sb && hv) {
    sb.addEventListener("click", function () {
      hv.muted = !hv.muted;
      sb.classList.toggle("on", !hv.muted);
      sb.innerHTML = hv.muted ? offIcon : onIcon;
      sb.setAttribute("aria-label", hv.muted ? "Turn sound on" : "Turn sound off");
      if (!hv.muted) hv.play().catch(function () {});
    });
    // courtesy: mute hero when the film starts
    document.querySelectorAll(".film__frame video").forEach(function (fv) {
      fv.addEventListener("play", function () {
        hv.muted = true; sb.classList.remove("on"); sb.innerHTML = offIcon;
      });
    });
  }

  /* ---------- nav / parallax / back-to-top ---------- */
  var nav = document.getElementById("nav");
  var toTop = document.getElementById("toTop");
  function onScroll() {
    var y = window.scrollY;
    nav.classList.toggle("scrolled", y > 40);
    if (toTop) toTop.classList.toggle("show", y > 700);
    if (hv && y < window.innerHeight) hv.style.transform = "translateY(" + (y * 0.24).toFixed(1) + "px)";
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });

  /* ---------- mobile menu ---------- */
  var burger = document.getElementById("burger");
  var links = document.getElementById("navLinks");
  if (burger) {
    burger.addEventListener("click", function () { links.classList.toggle("open"); });
    links.addEventListener("click", function (e) { if (e.target.tagName === "A") links.classList.remove("open"); });
  }

  /* ---------- reveals + counters ---------- */
  function animateCount(el) {
    var end = parseFloat(el.getAttribute("data-count"));
    var dec = parseInt(el.getAttribute("data-dec") || "0", 10);
    var t0 = null, dur = 1600;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (end * eased).toFixed(dec);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add("in");
        en.target.querySelectorAll("[data-count]").forEach(animateCount);
        if (en.target.hasAttribute("data-count")) animateCount(en.target);
        io.unobserve(en.target);
      });
    }, { threshold: 0.15 });
    document.querySelectorAll(".rv").forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll(".rv").forEach(function (el) { el.classList.add("in"); });
    document.querySelectorAll("[data-count]").forEach(animateCount);
  }

  /* ---------- date minimums ---------- */
  var today = new Date().toISOString().split("T")[0];
  ["checkin", "checkout", "b_in", "b_out"].forEach(function (id) {
    var el = document.getElementById(id); if (el) el.min = today;
  });
  function linkDates(a, b) {
    var x = document.getElementById(a), y = document.getElementById(b);
    if (x && y) x.addEventListener("change", function () { y.min = x.value || today; });
  }
  linkDates("checkin", "checkout"); linkDates("b_in", "b_out");

  /* ---------- WhatsApp composers ---------- */
  function fmt(d) { if (!d) return "—"; var p = d.split("-"); return p[2] + "/" + p[1] + "/" + p[0]; }
  function wa(msg) { window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(msg), "_blank", "noopener"); }

  var bookbar = document.getElementById("bookbar");
  if (bookbar) bookbar.addEventListener("submit", function (e) {
    e.preventDefault();
    wa("Hi! I'd like to check availability at Dusk and Dawn Beach Resort.\nCheck-in: " + fmt(checkin.value) +
       "\nCheck-out: " + fmt(checkout.value) + "\nGuests: " + guests.value + "\nRoom: " + roomtype.value);
  });

  var bookform = document.getElementById("bookform");
  if (bookform) bookform.addEventListener("submit", function (e) {
    e.preventDefault();
    wa("Hi! I'd like to book at Dusk and Dawn Beach Resort.\nName: " + b_name.value +
       "\nCheck-in: " + fmt(b_in.value) + "\nCheck-out: " + fmt(b_out.value) +
       "\nGuests: " + b_guests.value + "\nRoom: " + b_room.value);
  });

  document.querySelectorAll("[data-room]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      wa("Hi! I'm interested in the " + btn.getAttribute("data-room") +
         " at Dusk and Dawn Beach Resort. Could you share availability and rates?");
    });
  });

  var newsForm = document.getElementById("newsForm");
  if (newsForm) newsForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var ph = document.getElementById("newsPhone").value;
    wa("Hi! Please add me to the direct-offers list. My WhatsApp: " + ph);
    newsForm.reset();
  });

  /* ---------- sunrise & sunset (NOAA approximation, Mandapam 9.276N 79.125E, IST) ---------- */
  function sunTimes() {
    var lat = 9.276, lng = 79.125, tz = 5.5;
    var d = new Date();
    var N = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5);
    var rad = Math.PI / 180;
    function calc(rise) {
      var lngHour = lng / 15;
      var t = N + ((rise ? 6 : 18) - lngHour) / 24;
      var M = 0.9856 * t - 3.289;
      var L = M + 1.916 * Math.sin(M * rad) + 0.020 * Math.sin(2 * M * rad) + 282.634;
      L = (L + 360) % 360;
      var RA = Math.atan(0.91764 * Math.tan(L * rad)) / rad;
      RA = (RA + 360) % 360;
      RA += (Math.floor(L / 90) - Math.floor(RA / 90)) * 90;
      RA /= 15;
      var sinDec = 0.39782 * Math.sin(L * rad);
      var cosDec = Math.cos(Math.asin(sinDec));
      var cosH = (Math.cos(90.833 * rad) - sinDec * Math.sin(lat * rad)) / (cosDec * Math.cos(lat * rad));
      if (cosH > 1 || cosH < -1) return null;
      var H = rise ? 360 - Math.acos(cosH) / rad : Math.acos(cosH) / rad;
      H /= 15;
      var T = H + RA - 0.06571 * t - 6.622;
      var UT = ((T - lngHour) % 24 + 24) % 24;
      var local = (UT + tz) % 24;
      var hh = Math.floor(local), mm = Math.round((local - hh) * 60);
      if (mm === 60) { mm = 0; hh = (hh + 1) % 24; }
      var ap = hh >= 12 ? "pm" : "am";
      var h12 = hh % 12 || 12;
      return h12 + ":" + (mm < 10 ? "0" : "") + mm + " " + ap;
    }
    var sr = document.getElementById("sunrise"), ss = document.getElementById("sunset");
    var r = calc(true), s = calc(false);
    if (sr && r) sr.textContent = r;
    if (ss && s) ss.textContent = s;
  }
  sunTimes();

  /* ---------- lightbox ---------- */
  var lb = document.getElementById("lightbox"), lbImg = document.getElementById("lbImg");
  document.querySelectorAll("#masonry img").forEach(function (img) {
    img.addEventListener("click", function () {
      lbImg.src = img.getAttribute("data-full") || img.src;
      lbImg.alt = img.alt; lb.hidden = false; document.body.style.overflow = "hidden";
    });
  });
  function closeLb() { lb.hidden = true; lbImg.src = ""; document.body.style.overflow = ""; }
  document.getElementById("lbClose").addEventListener("click", closeLb);
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !lb.hidden) closeLb(); });

  /* ---------- year ---------- */
  var yr = document.getElementById("year");
  if (yr) yr.textContent = new Date().getFullYear();
})();
