/* ===========================================================
   تمور عذاق الفاخرة — main.js (vanilla)
   =========================================================== */
(function () {
  "use strict";

  /* ---------- Preloader (hard fallback) ---------- */
  var preloader = document.getElementById("preloader");
  function hidePreloader() {
    if (!preloader) return;
    preloader.style.opacity = "0";
    setTimeout(function () { preloader.style.display = "none"; }, 600);
  }
  window.addEventListener("load", hidePreloader);
  setTimeout(hidePreloader, 1200); // fallback if load never fires

  /* ---------- Sticky header shrink ---------- */
  var header = document.getElementById("header");
  function onScroll() {
    if (!header) return;
    if (window.scrollY > 40) header.classList.add("scrolled");
    else header.classList.remove("scrolled");
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Burger / mobile menu ---------- */
  var burger = document.getElementById("burger");
  var mobileMenu = document.getElementById("mobileMenu");
  function closeMenu() {
    if (burger) { burger.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }
    if (mobileMenu) mobileMenu.classList.remove("open");
    document.body.style.overflow = "";
  }
  if (burger && mobileMenu) {
    burger.addEventListener("click", function () {
      var open = burger.classList.toggle("open");
      mobileMenu.classList.toggle("open", open);
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.style.overflow = open ? "hidden" : "";
    });
    mobileMenu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeMenu);
    });
  }

  /* ---------- Scroll reveal (IntersectionObserver + fallback) ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  function revealAll() {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01, rootMargin: "0px 0px 0px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
    // safety: reveal anything already in view, and re-check on scroll
    function revealInView() {
      revealEls.forEach(function (el) {
        if (!el.classList.contains("visible")) {
          var r = el.getBoundingClientRect();
          if (r.top < window.innerHeight && r.bottom > 0) el.classList.add("visible");
        }
      });
    }
    window.addEventListener("scroll", revealInView, { passive: true });
    window.addEventListener("load", function () { setTimeout(revealInView, 300); });
    revealInView();
    // hard guarantee: nothing stays hidden no matter what
    setTimeout(revealAll, 2500);
  } else {
    revealAll();
  }

  /* ---------- Lightbox ---------- */
  var lightbox = document.getElementById("lightbox");
  var lbImg = document.getElementById("lbImg");
  var lbClose = document.getElementById("lbClose");
  function openLightbox(src, alt) {
    if (!lightbox || !lbImg) return;
    lbImg.src = src;
    lbImg.alt = alt || "صورة مكبّرة";
    lightbox.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    document.body.style.overflow = "";
  }
  document.querySelectorAll(".g-item").forEach(function (item) {
    item.addEventListener("click", function () {
      var full = item.getAttribute("data-full");
      var img = item.querySelector("img");
      openLightbox(full, img ? img.alt : "");
    });
  });
  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lightbox) lightbox.addEventListener("click", function (e) {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closeLightbox(); closeMenu(); }
  });

  /* ---------- Toast ---------- */
  var toast = document.getElementById("toast");
  var toastTimer;
  function showToast() {
    if (!toast) return;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 4000);
  }

  /* ---------- Order form -> WhatsApp + localStorage ---------- */
  var WA_NUMBER = "966532525050";
  var form = document.getElementById("orderForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = (document.getElementById("name") || {}).value || "";
      var phone = (document.getElementById("phone") || {}).value || "";
      var item = (document.getElementById("item") || {}).value || "";
      var date = (document.getElementById("date") || {}).value || "";
      var notes = (document.getElementById("notes") || {}).value || "";

      name = name.trim(); phone = phone.trim();
      if (!name || !phone) {
        if (!name) document.getElementById("name").focus();
        else document.getElementById("phone").focus();
        return;
      }

      // Build human Arabic WhatsApp message
      var lines = [
        "السلام عليكم، أرغب بطلب من تمور عذاق الفاخرة 🌴",
        "",
        "• الاسم: " + name,
        "• الجوال: " + phone,
        "• الصنف / العلبة: " + item
      ];
      if (date) lines.push("• تاريخ المناسبة: " + date);
      if (notes.trim()) lines.push("• ملاحظات: " + notes.trim());
      lines.push("", "شكرًا لكم.");
      var msg = lines.join("\n");

      // Save to localStorage (demo)
      try {
        var orders = JSON.parse(localStorage.getItem("azaq_orders") || "[]");
        orders.push({ name: name, phone: phone, item: item, date: date, notes: notes, at: new Date().toISOString() });
        localStorage.setItem("azaq_orders", JSON.stringify(orders));
      } catch (err) { /* ignore storage errors */ }

      showToast();

      var url = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg);
      setTimeout(function () { window.open(url, "_blank"); }, 600);
      form.reset();
    });
  }

  /* ---------- Footer year (safety) ---------- */
  // year is hard-coded 2026 per dossier; nothing dynamic needed.

})();
