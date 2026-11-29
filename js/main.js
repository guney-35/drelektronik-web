(function () {
  "use strict";
  var C = window.SITE_CONFIG || {};

  /* mobil menü */
  var nav = document.querySelector(".nav");
  var toggle = document.querySelector(".nav__toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open);
    });
    document.querySelectorAll(".nav__links a").forEach(function (a) {
      a.addEventListener("click", function () { nav.classList.remove("is-open"); toggle.setAttribute("aria-expanded", false); });
    });
  }

  /* Google yorum widget'ı (Trustindex) */
  if (C.trustindexScriptUrl) {
    var box = document.getElementById("reviews-widget");
    if (box) {
      box.innerHTML = "";
      var s = document.createElement("script");
      s.src = C.trustindexScriptUrl; s.defer = true; s.async = true;
      box.appendChild(s);
    }
  }

  /* Instagram akışı (Behold.so JSON feed) */
  function esc(t) { var d = document.createElement("div"); d.textContent = t || ""; return d.innerHTML; }
  function renderIG(posts) {
    var grid = document.getElementById("ig-grid");
    if (!grid || !posts.length) return;
    var n = C.instagramPostCount || 9;
    grid.innerHTML = posts.slice(0, n).map(function (p) {
      var img = (p.sizes && (p.sizes.medium || p.sizes.large) && (p.sizes.medium || p.sizes.large).mediaUrl) ||
                (p.mediaType === "VIDEO" ? p.thumbnailUrl : p.mediaUrl) || p.thumbnailUrl;
      var cap = p.prunedCaption || p.caption || "";
      var alt = cap ? cap.slice(0, 120) : "Dr. Elektronik tamir çalışması";
      var badge = p.mediaType === "VIDEO" ? '<span class="ig-item__badge">▶</span>' :
                  p.mediaType === "CAROUSEL_ALBUM" ? '<span class="ig-item__badge">❐</span>' : "";
      return '<a class="ig-item" href="' + esc(p.permalink) + '" target="_blank" rel="noopener">' +
             '<img loading="lazy" src="' + esc(img) + '" alt="' + esc(alt) + '">' + badge +
             (cap ? '<span class="ig-item__cap">' + esc(cap) + "</span>" : "") + "</a>";
    }).join("");
  }
  if (C.beholdFeedUrl) {
    fetch(C.beholdFeedUrl)
      .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function (data) { renderIG(Array.isArray(data) ? data : (data.posts || [])); })
      .catch(function () { /* hata olursa yer tutucu kartlar kalır */ });
  }

  /* kaydırınca beliren animasyon */
  var els = document.querySelectorAll(".card,.why__item,.steps li,.reviews-hero,.faq details,.contact__info,.contact__map,.station__text,.station__box");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { threshold: .12 });
    els.forEach(function (el) { el.classList.add("reveal"); io.observe(el); });
  }
})();
