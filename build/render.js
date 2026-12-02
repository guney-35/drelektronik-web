/* Sayfa oluşturucu: content/*.json → index.html ve hizmet sayfaları
   Hem Node (build.js) hem tarayıcı (önizleme) ile çalışır. */
(function (root) {
  "use strict";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  /* *vurgulu* yazıyı renkli gösterir */
  function hl(s) { return esc(s).replace(/\*([^*]+)\*/g, '<span class="hl">$1</span>'); }
  function plain(s) { return String(s || "").replace(/\*/g, ""); }
  function arr(a) { return Array.isArray(a) ? a.filter(function (x) { return x != null && x !== ""; }) : []; }
  function icon(name) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-' + esc(name) + '"/></svg>'; }
  function jsonLd(o) { return JSON.stringify(o, null, 2).replace(/</g, "\\u003c"); }
  function two(s) { var p = String(s || "").split("|"); return "<strong>" + esc(p[0]) + "</strong><span>" + esc(p[1] || "") + "</span>"; }
  /* boş satırla ayrılmış metni paragraflara böler */
  function paras(s) { return String(s || "").split(/\n\s*\n/).map(function (p) { return p.trim(); }).filter(Boolean).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join(""); }
  /* "Philips, De'Longhi" gibi virgüllü marka listesini küçük harfli diziye çevirir */
  function brandsOf(p) { return String(p.brand || "").split(",").map(function (s) { return s.trim().toLowerCase(); }).filter(Boolean); }
  function slugOf(p) { return String(p.url || p._file || "").replace(/^\/+|\/+$/g, ""); }

  var DAY_TR = { Monday: "Pzt", Tuesday: "Sal", Wednesday: "Çar", Thursday: "Per", Friday: "Cum", Saturday: "Cmt", Sunday: "Paz" };
  var BRAND_SVG = '<svg class="brand__mark" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="10" fill="currentColor"/><path d="M12 12h7a8 8 0 0 1 0 16h-7z" fill="none" stroke="#0b1220" stroke-width="3"/><circle cx="28" cy="13" r="2.5" fill="#0b1220"/><path d="M26 20h4M26 27h4" stroke="#0b1220" stroke-width="3" stroke-linecap="round"/></svg><span class="brand__text"><strong>Dr.</strong>Elektronik</span>';

  /* ---------- tüm sayfalarda ortak değerler ---------- */
  function common(c) {
    var b = c.isletme || {}, s = c.seo || {}, g = c.entegrasyon || {}, h = c.anasayfa || {};
    var site = String(s.siteUrl || "").replace(/\/+$/, "");
    var X = { b: b, s: s, g: g, h: h, site: site, url: site + "/" };
    X.pages = arr(c.sayfalar).filter(function (p) { return slugOf(p) && p.published !== false; })
      .sort(function (a, z) { return (a.order || 99) - (z.order || 99); });
    X.maps = b.googleMapsUrl || "#";
    X.ig = b.instagramUrl || "#";
    X.tel = "+" + String(b.phoneIntl || "").replace(/\D/g, "");
    X.wa = "https://wa.me/" + String(b.phoneIntl || "").replace(/\D/g, "") + (b.whatsappMessage ? "?text=" + encodeURIComponent(b.whatsappMessage) : "");
    X.addrLine = [b.street].concat([b.district, b.city].filter(Boolean).join(" / ")).filter(Boolean);
    X.ogImg = s.ogImage ? (/^https?:/.test(s.ogImage) ? s.ogImage : site + (s.ogImage.charAt(0) === "/" ? "" : "/") + s.ogImage) : "";
    X.rating = s.googleRating ? Number(s.googleRating) : null;
    X.count = s.googleReviewCount ? Number(s.googleReviewCount) : null;
    X.ratingTr = X.rating ? X.rating.toFixed(1).replace(".", ",") : "";
    X.ratingText = X.rating ? "Google'da " + X.ratingTr + " puan" + (X.count ? " · " + X.count + " yorum" : "") : "Google'da mükemmel müşteri yorumları";
    X.hours = arr(b.hours);
    X.slogan = plain((h.hero || {}).badge);
    X.waBtn = function (cls, label) { return '<a class="btn ' + cls + '" href="' + esc(X.wa) + '" target="_blank" rel="noopener">' + icon("wa") + " " + label + "</a>"; };
    X.pageUrl = function (p) { return site + "/" + slugOf(p) + "/"; };
    X.pageBySlug = function (sl) { sl = String(sl || "").replace(/^\/+|\/+$/g, ""); return X.pages.filter(function (p) { return slugOf(p) === sl; })[0]; };
    /* Alt sayfalar (parent alanı dolu olanlar) menüde görünmez, üst sayfalarının içinde listelenir */
    X.topPages = X.pages.filter(function (p) { return !p.parent || !X.pageBySlug(p.parent); });
    X.childrenOf = function (p) { return X.pages.filter(function (c) { return c.parent && X.pageBySlug(c.parent) === p; }); };
    X.provider = {
      "@type": "LocalBusiness", "@id": X.url + "#business", name: b.name, telephone: X.tel, url: X.url,
      address: { "@type": "PostalAddress", streetAddress: b.street, addressLocality: b.district, addressRegion: b.city, addressCountry: "TR" }
    };
    return X;
  }

  function ratingPill(X) {
    return '<a class="rating-pill" href="' + esc(X.maps) + '" target="_blank" rel="noopener"><svg class="g" viewBox="0 0 48 48" aria-hidden="true"><use href="#i-google"/></svg><span class="stars" aria-hidden="true">★★★★★</span><span>' + esc(X.ratingText) + "</span></a>";
  }

  function headHtml(X, o) {
    var b = X.b, out = [];
    out.push('<!doctype html>\n<html lang="tr">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">');
    out.push("<title>" + esc(o.title) + "</title>");
    out.push('<meta name="description" content="' + esc(o.description) + '">');
    if (o.keywords) out.push('<meta name="keywords" content="' + esc(o.keywords) + '">');
    if (X.g.googleSearchConsoleCode) out.push('<meta name="google-site-verification" content="' + esc(X.g.googleSearchConsoleCode) + '">');
    out.push('<link rel="canonical" href="' + esc(o.canonical) + '">');
    out.push('<meta name="robots" content="index, follow, max-image-preview:large">');
    out.push('<meta name="theme-color" content="#0b1220">');
    out.push('<meta name="geo.region" content="TR-35"><meta name="geo.placename" content="' + esc(b.district + ", " + b.city) + '">');
    out.push('<meta name="geo.position" content="' + esc(b.latitude + ";" + b.longitude) + '"><meta name="ICBM" content="' + esc(b.latitude + ", " + b.longitude) + '">');
    out.push('<meta property="og:type" content="website"><meta property="og:locale" content="tr_TR">');
    out.push('<meta property="og:site_name" content="' + esc(b.shortName) + '">');
    out.push('<meta property="og:title" content="' + esc(o.title) + '">');
    out.push('<meta property="og:description" content="' + esc(o.description) + '">');
    out.push('<meta property="og:url" content="' + esc(o.canonical) + '">');
    if (X.ogImg) out.push('<meta property="og:image" content="' + esc(X.ogImg) + '"><meta name="twitter:card" content="summary_large_image">');
    out.push('<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png">');
    out.push('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>');
    out.push('<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet">');
    out.push('<link rel="stylesheet" href="/css/style.css">');
    arr(o.ld).forEach(function (l) { out.push('<script type="application/ld+json">\n' + jsonLd(l) + "\n</script>"); });
    out.push("</head>\n<body>");
    out.push('<a class="skip" href="#main">İçeriğe geç</a>');
    return out.join("\n");
  }

  function headerHtml(X) {
    var links = X.topPages.length
      ? '<div class="nav__drop"><a href="/#hizmetler">Hizmetler</a><div class="nav__menu">' +
        X.topPages.map(function (p) { return '<a href="/' + esc(slugOf(p)) + '/">' + esc(p.menuTitle || plain(p.h1)) + "</a>"; }).join("") + "</div></div>"
      : '<a href="/#hizmetler">Hizmetler</a>';
    return '<header class="nav" id="top"><div class="wrap nav__inner">' +
      '<a class="brand" href="/" aria-label="' + esc(X.b.shortName) + ' ana sayfa">' + BRAND_SVG + "</a>" +
      '<nav class="nav__links" aria-label="Ana menü">' + links +
      '<a href="/#yorumlar">Yorumlar</a><a href="/#surec">Süreç</a><a href="/#instagram">Çalışmalarımız</a><a href="/#sss">SSS</a><a href="/#iletisim">İletişim</a></nav>' +
      '<div class="nav__actions">' +
      '<a class="btn btn--sm btn--ig" href="' + esc(X.ig) + '" target="_blank" rel="noopener" aria-label="Instagram">' + icon("ig") + "<span>Instagram</span></a>" +
      '<a class="btn btn--sm btn--map" href="' + esc(X.maps) + '" target="_blank" rel="noopener" aria-label="Yol tarifi">' + icon("pin") + "<span>Yol Tarifi</span></a>" +
      '<a class="btn btn--sm btn--wa" href="' + esc(X.wa) + '" target="_blank" rel="noopener" aria-label="WhatsApp">' + icon("wa") + "<span>WhatsApp</span></a>" +
      "</div>" +
      '<button class="nav__toggle" aria-label="Menüyü aç" aria-expanded="false"><span></span><span></span><span></span></button>' +
      "</div></header>";
  }

  function footerHtml(X) {
    var b = X.b;
    var svc = X.topPages.length
      ? X.topPages.map(function (p) { return '<a href="/' + esc(slugOf(p)) + '/">' + esc(p.menuTitle || plain(p.h1)) + "</a>"; }).join("")
      : arr(X.h.services).map(function (x) { return '<a href="/#hizmetler">' + esc(x.title) + "</a>"; }).join("");
    return '<footer class="footer"><div class="wrap footer__inner"><div><a class="brand" href="/">' + BRAND_SVG + "</a><p>" + esc(X.s.businessDescription) + "</p></div>" +
      '<nav aria-label="Alt menü"><strong>Hizmetler</strong>' + svc + "</nav>" +
      '<nav aria-label="İletişim"><strong>İletişim</strong><a href="tel:' + esc(X.tel) + '">' + esc(b.phoneDisplay) + "</a>" +
      (b.email ? '<a href="mailto:' + esc(b.email) + '">' + esc(b.email) + "</a>" : "") +
      '<a href="' + esc(X.ig) + '" target="_blank" rel="noopener">Instagram</a><a href="' + esc(X.maps) + '" target="_blank" rel="noopener">Google Haritalar</a>' +
      '<span class="footer__addr">' + X.addrLine.map(esc).join(", ") + "</span></nav></div>" +
      '<div class="wrap footer__bottom">© ' + new Date().getFullYear() + " " + esc(b.shortName) + " · " + esc(X.slogan) + " · " + esc(b.district + ", " + b.city) + "</div></footer>";
  }

  function tailHtml(X) {
    var cfg = { beholdFeedUrl: X.g.beholdFeedUrl || "", instagramPostCount: X.g.instagramPostCount || 9, trustindexScriptUrl: X.g.trustindexScriptUrl || "" };
    return '<a class="wa-float" href="' + esc(X.wa) + '" target="_blank" rel="noopener" aria-label="WhatsApp ile yazın">' + icon("wa") + "</a>\n" +
      ICONS + "\n<script>window.SITE_CONFIG=" + JSON.stringify(cfg).replace(/</g, "\\u003c") + ";</script>\n" +
      '<script src="/js/main.js" defer></script>\n</body>\n</html>\n';
  }

  function stepsHtml(X) {
    var steps = arr(X.h.steps);
    return '<section class="section section--alt" id="surec"><div class="wrap"><div class="section__head"><p class="eyebrow">Nasıl Çalışıyoruz?</p><h2>' + steps.length + ' adımda tamir süreci</h2></div><ol class="steps">' +
      steps.map(function (x, i) { return '<li><span class="steps__n">' + (i + 1) + "</span><h3>" + esc(x.title) + "</h3><p>" + esc(x.text) + "</p></li>"; }).join("") +
      "</ol></div></section>";
  }
  function faqHtml(list, title) {
    list = arr(list);
    if (!list.length) return "";
    return '<section class="section section--alt" id="sss"><div class="wrap wrap--narrow"><div class="section__head"><p class="eyebrow">Sıkça Sorulan Sorular</p><h2>' + esc(title || "Merak ettikleriniz") + '</h2></div><div class="faq">' +
      list.map(function (f) { return "<details><summary>" + esc(f.q) + "</summary><p>" + esc(f.a) + "</p></details>"; }).join("") +
      "</div></div></section>";
  }
  function faqLd(list) {
    list = arr(list);
    return list.length ? { "@context": "https://schema.org", "@type": "FAQPage",
      mainEntity: list.map(function (f) { return { "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } }; }) } : null;
  }

  /* ================= ANA SAYFA ================= */
  function render(c) {
    var X = common(c), b = X.b, s = X.s, h = X.h;
    var hero = h.hero || {}, st = h.station || {}, rv = h.reviews || {}, why = h.why || {}, ct = h.contact || {};
    var services = arr(h.services), faq = arr(h.faq), brands = arr(h.brands);
    var url = X.url, maps = X.maps, ig = X.ig, tel = X.tel, rating = X.rating, count = X.count, ratingTr = X.ratingTr, hours = X.hours, waBtn = X.waBtn;
    var stationPage = X.pageBySlug(st.page);

    var biz = {
      "@context": "https://schema.org",
      "@type": ["LocalBusiness", "ElectronicsStore"],
      "@id": url + "#business",
      name: b.name, alternateName: b.shortName,
      description: s.businessDescription || s.description,
      slogan: X.slogan,
      url: url, telephone: tel, email: b.email,
      priceRange: "₺₺",
      address: X.provider.address,
      geo: { "@type": "GeoCoordinates", latitude: Number(b.latitude), longitude: Number(b.longitude) },
      hasMap: maps,
      areaServed: [{ "@type": "City", name: b.city }, { "@type": "Country", name: "Türkiye" }],
      sameAs: [ig, maps],
      knowsAbout: ["İstasyonlu robot süpürge tamiri", "Robot süpürge tamiri", "Dyson tamiri", "Anakart tamiri", "Batarya tamiri", "Otomatik kapı motoru kartı tamiri"],
      hasOfferCatalog: {
        "@type": "OfferCatalog", name: "Tamir Hizmetleri",
        itemListElement: (X.pages.length
          ? X.pages.map(function (p) { return { "@type": "Offer", itemOffered: { "@type": "Service", name: p.menuTitle || plain(p.h1), url: X.pageUrl(p) } }; })
          : services.map(function (x) { return { "@type": "Offer", itemOffered: { "@type": "Service", name: x.title, description: x.text } }; }))
      }
    };
    if (b.postalCode) biz.address.postalCode = b.postalCode;
    if (X.ogImg) biz.image = X.ogImg;
    if (rating && count) biz.aggregateRating = { "@type": "AggregateRating", ratingValue: rating, reviewCount: count, bestRating: 5 };
    if (hours.length) biz.openingHoursSpecification = hours.map(function (x) {
      return { "@type": "OpeningHoursSpecification", dayOfWeek: arr(x.days), opens: x.opens, closes: x.closes };
    });

    var out = [];
    out.push(headHtml(X, { title: s.title, description: s.description, keywords: s.keywords, canonical: url, ld: [biz, faqLd(faq)] }));
    out.push(headerHtml(X));
    out.push('<main id="main">');

    /* hero */
    out.push('<section class="hero"><div class="hero__grid" aria-hidden="true"></div><div class="wrap hero__inner"><div class="hero__copy">' +
      ratingPill(X) +
      (hero.subtitle ? '<p class="hero__kicker">' + esc(hero.subtitle) + "</p>" : "") +
      "<h1>" + hl(hero.title) + "</h1>" +
      '<p class="lead">' + esc(hero.text) + "</p>" +
      '<div class="hero__cta">' + waBtn("btn--primary", esc(hero.ctaText || "WhatsApp")) +
      '<a class="btn btn--ghost" href="tel:' + esc(tel) + '">' + icon("phone") + " " + esc(b.phoneDisplay) + "</a></div>" +
      '<ul class="hero__trust">' + arr(hero.trust).map(function (t) { return "<li>" + icon("check") + esc(t) + "</li>"; }).join("") + "</ul>" +
      "</div>" + HERO_VISUAL +
      '<div class="float-card float-card--a" aria-hidden="true">' + two(hero.floatA) + "</div>" +
      '<div class="float-card float-card--b" aria-hidden="true">' + two(hero.floatB) + "</div>" +
      "</div></div>" +
      '<div class="wrap brands" aria-label="Tamir ettiğimiz markalar">' + brands.map(function (x) {
        /* Panelde marka + bağlantı sayfası seçilir; eski düz yazı biçimi de desteklenir */
        var name = typeof x === "object" ? (x.name || "") : String(x);
        var bp = typeof x === "object"
          ? X.pageBySlug(x.page)
          : X.pages.filter(function (p) { return brandsOf(p).indexOf(name.toLowerCase()) !== -1; })[0];
        if (!name) return "";
        return bp ? '<a href="/' + esc(slugOf(bp)) + '/">' + esc(name) + "</a>" : "<span>" + esc(name) + "</span>";
      }).join("") + "</div>" +
      "</section>");

    /* istasyonlu */
    out.push('<section class="section section--station" id="istasyonlu"><div class="wrap station">' +
      '<div class="station__text"><p class="eyebrow">' + esc(st.eyebrow) + "</p><h2>" + hl(st.title) + "</h2><p>" + esc(st.text) + "</p>" +
      '<div class="hero__cta">' + waBtn("btn--primary", "İstasyonlu robotum için bilgi al") +
      (stationPage ? '<a class="btn btn--ghost" href="/' + esc(slugOf(stationPage)) + '/">Detaylı bilgi →</a>' : "") + "</div></div>" +
      '<div class="station__box"><h3>Onardığımız istasyon ve robot arızaları</h3><ul class="station__list">' +
      arr(st.faults).map(function (f) { return "<li>" + icon("check") + esc(f) + "</li>"; }).join("") + "</ul>" +
      (st.models ? '<p class="station__models"><strong>Sık tamir ettiğimiz modeller:</strong> ' + esc(st.models) + "</p>" : "") +
      "</div></div></section>");

    /* hizmetler */
    out.push('<section class="section" id="hizmetler"><div class="wrap"><div class="section__head"><p class="eyebrow">Hizmetlerimiz</p><h2>Uzmanlık alanlarımız</h2><p>Cihazınızın markası ne olursa olsun, arızanın kökünü bulup kalıcı çözüm üretiyoruz.</p></div><div class="cards">' +
      services.map(function (x) {
        var items = arr(x.items), sp = X.pageBySlug(x.page);
        return '<article class="card' + (x.featured ? " card--feature" : "") + '"><div class="card__icon">' + icon(x.icon || "chip") + "</div><h3>" +
          (sp ? '<a href="/' + esc(slugOf(sp)) + '/">' + esc(x.title) + "</a>" : esc(x.title)) + "</h3><p>" + esc(x.text) + "</p>" +
          (items.length ? "<ul>" + items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>" : "") +
          (sp ? '<a class="card__more" href="/' + esc(slugOf(sp)) + '/">Detaylı bilgi →</a>' : "") + "</article>";
      }).join("") + "</div>" +
      (X.topPages.length ? '<div class="pill-links">' + X.topPages.map(function (p) { return '<a href="/' + esc(slugOf(p)) + '/">' + esc(p.menuTitle || plain(p.h1)) + "</a>"; }).join("") + "</div>" : "") +
      "</div></section>");

    /* yorumlar */
    out.push('<section class="section section--reviews" id="yorumlar"><div class="wrap"><div class="reviews-hero">' +
      '<div class="reviews-hero__score"><svg class="g g--lg" viewBox="0 0 48 48" aria-hidden="true"><use href="#i-google"/></svg><div>' +
      '<div class="score"><span class="score__num">' + (rating ? esc(ratingTr) : "Mükemmel") + '</span><span class="stars stars--lg" aria-hidden="true">★★★★★</span></div>' +
      "<p>" + (rating ? (count ? esc(count) + " Google yorumunun ortalaması" : "Google ortalama puanımız") : "Google'da müşterilerimizin değerlendirmeleri") + "</p></div></div>" +
      '<div class="reviews-hero__text"><p class="eyebrow">Müşteri Yorumları</p><h2>' + hl(rv.title) + "</h2><p>" + esc(rv.text) + "</p>" +
      '<div class="reviews-hero__cta"><a class="btn btn--primary" href="' + esc(maps) + '" target="_blank" rel="noopener">Tüm Google Yorumlarını Gör</a><a class="btn btn--ghost" href="' + esc(maps) + '" target="_blank" rel="noopener">Yorum Yaz</a></div></div></div>' +
      '<div class="reviews-widget" id="reviews-widget"><div class="reviews-fallback"><div class="rf-card"><span class="stars">★★★★★</span><p>Müşteri yorumlarımızın tamamını Google Haritalar\'daki işletme profilimizde okuyabilirsiniz.</p><a href="' + esc(maps) + '" target="_blank" rel="noopener">Google\'da oku →</a></div></div></div>' +
      "</div></section>");

    /* neden biz */
    out.push('<section class="section" id="neden"><div class="wrap why"><div class="why__text"><p class="eyebrow">Neden ' + esc(b.shortName) + "?</p><h2>" + hl(why.title) + "</h2><p>" + esc(why.text) + "</p></div>" +
      '<div class="why__grid">' + arr(why.items).map(function (x) { return '<div class="why__item">' + icon(x.icon || "check") + "<h3>" + esc(x.title) + "</h3><p>" + esc(x.text) + "</p></div>"; }).join("") +
      "</div></div></section>");

    out.push(stepsHtml(X));

    /* instagram */
    var ph = [["robot", "Robot süpürge tamirleri"], ["dyson", "Dyson onarımları"], ["chip", "Anakart tamirleri"], ["battery", "Batarya üretimi"], ["gate", "Kapı motoru kartları"], ["ig", "Instagram'da takip et"]];
    out.push('<section class="section" id="instagram"><div class="wrap"><div class="section__head section__head--row"><div><p class="eyebrow">Atölyeden</p><h2>Son tamirlerimiz</h2><p>Instagram\'da paylaştığımız güncel tamirler burada otomatik olarak yayınlanır.</p></div>' +
      '<a class="btn btn--ghost" href="' + esc(ig) + '" target="_blank" rel="noopener">' + icon("ig") + " @" + esc(b.instagramHandle) + "</a></div>" +
      '<div class="ig-grid" id="ig-grid">' + ph.map(function (p) { return '<a class="ig-ph" href="' + esc(ig) + '" target="_blank" rel="noopener">' + icon(p[0]) + "<span>" + esc(p[1]) + "</span></a>"; }).join("") +
      "</div></div></section>");

    out.push(faqHtml(faq));

    /* iletişim */
    var hoursHtml = hours.length
      ? "<li>" + icon("clock") + "<div><strong>Çalışma saatleri</strong>" + hours.map(function (x) {
          var lbl = x.label || arr(x.days).map(function (d) { return DAY_TR[d] || d; }).join(", ");
          return "<span>" + esc(lbl) + ": " + (x.closed ? "Kapalı" : esc(x.opens) + " – " + esc(x.closes)) + "</span>";
        }).join("") + "</div></li>"
      : (b.hoursNote ? "<li>" + icon("clock") + "<div><strong>Çalışma saatleri</strong><span>" + esc(b.hoursNote) + "</span></div></li>" : "");
    out.push('<section class="section" id="iletisim"><div class="wrap contact"><div class="contact__info"><p class="eyebrow">İletişim</p><h2>' + hl(ct.title) + "</h2><p>" + esc(ct.text) + "</p>" +
      '<ul class="contact__list">' +
      "<li>" + icon("pin") + '<div><strong>Adres</strong><a href="' + esc(maps) + '" target="_blank" rel="noopener">' + X.addrLine.map(esc).join("<br>") + "</a></div></li>" +
      "<li>" + icon("phone") + '<div><strong>Telefon & WhatsApp</strong><a href="tel:' + esc(tel) + '">' + esc(b.phoneDisplay) + "</a></div></li>" +
      (b.email ? "<li>" + icon("mail") + '<div><strong>E-posta</strong><a href="mailto:' + esc(b.email) + '">' + esc(b.email) + "</a></div></li>" : "") +
      "<li>" + icon("ig") + '<div><strong>Instagram</strong><a href="' + esc(ig) + '" target="_blank" rel="noopener">@' + esc(b.instagramHandle) + "</a></div></li>" +
      hoursHtml + "</ul>" +
      '<div class="hero__cta">' + waBtn("btn--primary", "WhatsApp'tan Yaz") + '<a class="btn btn--ghost" href="' + esc(maps) + '" target="_blank" rel="noopener">' + icon("pin") + " Yol Tarifi Al</a></div></div>" +
      '<div class="contact__map"><iframe title="' + esc(b.shortName) + ' konum haritası" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=' + encodeURIComponent(b.name || "") + "&ll=" + esc(b.latitude + "," + b.longitude) + '&z=16&output=embed"></iframe></div>' +
      "</div></section>");

    out.push("</main>");
    out.push(footerHtml(X));
    out.push(tailHtml(X));
    return out.join("\n");
  }

  /* ================= HİZMET SAYFASI ================= */
  function renderService(c, p) {
    var X = common(c), b = X.b;
    var url = X.pageUrl(p), name = p.menuTitle || plain(p.h1);
    var faults = arr(p.faults), sections = arr(p.sections), faq = arr(p.faq);
    var parent = p.parent ? X.pageBySlug(p.parent) : null;
    var children = X.childrenOf(p);
    var siblings = parent ? X.childrenOf(parent).filter(function (o) { return o !== p; }) : [];
    var others = X.topPages.filter(function (o) { return o !== p && o !== parent; });
    var pName = function (o) { return o.menuTitle || plain(o.h1); };
    var linkList = function (list) { return list.map(function (o) { return '<a href="/' + esc(slugOf(o)) + '/">' + esc(pName(o)) + " →</a>"; }).join(""); };

    var svcLd = {
      "@context": "https://schema.org", "@type": "Service",
      name: name, serviceType: name, description: p.seoDescription || p.intro, url: url,
      provider: X.provider,
      areaServed: [{ "@type": "City", name: b.city }, { "@type": "Country", name: "Türkiye" }]
    };
    var bl = String(p.brand || "").split(",").map(function (s) { return s.trim(); }).filter(Boolean);
    if (bl.length) svcLd.brand = bl.map(function (n) { return { "@type": "Brand", name: n }; });
    var crumbs = [{ name: "Ana Sayfa", url: X.url, href: "/" }];
    if (parent) crumbs.push({ name: pName(parent), url: X.pageUrl(parent), href: "/" + slugOf(parent) + "/" });
    crumbs.push({ name: name, url: url });
    var crumbLd = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement:
      crumbs.map(function (cr, i) { return { "@type": "ListItem", position: i + 1, name: cr.name, item: cr.url }; }) };

    var out = [];
    out.push(headHtml(X, { title: p.seoTitle || name, description: p.seoDescription || p.intro, keywords: p.keywords, canonical: url, ld: [svcLd, crumbLd, faqLd(faq)] }));
    out.push(headerHtml(X));
    out.push('<main id="main">');

    out.push('<section class="page-hero"><div class="hero__grid" aria-hidden="true"></div><div class="wrap">' +
      '<nav class="crumbs" aria-label="Sayfa yolu">' + crumbs.map(function (cr) {
        return cr.href ? '<a href="' + esc(cr.href) + '">' + esc(cr.name) + '</a><span aria-hidden="true">›</span>' : "<span>" + esc(cr.name) + "</span>";
      }).join("") + "</nav>" +
      ratingPill(X) +
      (p.eyebrow ? '<p class="hero__kicker">' + esc(p.eyebrow) + "</p>" : "") +
      "<h1>" + hl(p.h1) + "</h1>" +
      '<p class="lead">' + esc(p.intro) + "</p>" +
      '<div class="hero__cta">' + X.waBtn("btn--primary", esc(p.ctaText || "Ücretsiz Ön Bilgi Al")) +
      '<a class="btn btn--ghost" href="tel:' + esc(X.tel) + '">' + icon("phone") + " " + esc(b.phoneDisplay) + "</a></div>" +
      "</div></section>");

    out.push('<section class="section"><div class="wrap page-grid"><article class="prose">' +
      (children.length ? '<div class="sub-pages"><h2>' + esc(pName(p)) + ' hizmetlerimiz</h2><div class="sub-pages__grid">' +
        children.map(function (ch) { return '<a class="sub-page" href="/' + esc(slugOf(ch)) + '/"><strong>' + esc(pName(ch)) + "</strong><span>" + esc(ch.seoDescription || ch.intro || "") + "</span><em>Detaylı bilgi →</em></a>"; }).join("") +
        "</div></div>" : "") +
      sections.map(function (sec) { return (sec.title ? "<h2>" + hl(sec.title) + "</h2>" : "") + paras(sec.text); }).join("") +
      (faults.length ? "<h2>" + esc(p.faultsTitle || "Onardığımız arızalar") + '</h2><ul class="station__list">' +
        faults.map(function (f) { return "<li>" + icon("check") + esc(f) + "</li>"; }).join("") + "</ul>" : "") +
      (p.models ? "<h2>" + esc(p.modelsTitle || "Sık tamir ettiğimiz modeller") + "</h2>" + paras(p.models) : "") +
      (p.disclaimer ? '<p class="disclaimer">' + esc(p.disclaimer) + "</p>" : "") +
      "</article>" +
      '<aside class="page-aside"><div class="aside-box"><h3>Cihazınızı gönderin</h3>' +
      '<ul class="aside-list"><li>' + icon("check") + "Arıza tespiti sonrası net fiyat</li><li>" + icon("check") + "Onayınız olmadan işlem yok</li><li>" + icon("truck") + "Türkiye geneli ücretsiz kargo</li><li>" + icon("pin") + esc(b.district + " / " + b.city) + " atölye</li></ul>" +
      X.waBtn("btn--primary btn--block", "WhatsApp'tan Yaz") +
      '<a class="btn btn--ghost btn--block" href="tel:' + esc(X.tel) + '">' + icon("phone") + " " + esc(b.phoneDisplay) + "</a></div>" +
      (parent ? '<div class="aside-box"><h3>' + esc(pName(parent)) + '</h3><nav class="aside-links">' +
        linkList([parent]) + linkList(siblings) + "</nav></div>" : "") +
      (others.length ? '<div class="aside-box"><h3>Diğer hizmetlerimiz</h3><nav class="aside-links">' +
        linkList(others) + '<a href="/#hizmetler">Tüm hizmetler →</a></nav></div>' : "") +
      "</aside></div></section>");

    /* kısa yorum şeridi */
    out.push('<section class="section section--reviews section--tight"><div class="wrap review-strip">' +
      '<div class="review-strip__score"><svg class="g g--lg" viewBox="0 0 48 48" aria-hidden="true"><use href="#i-google"/></svg><div><div class="score"><span class="score__num">' +
      (X.rating ? esc(X.ratingTr) : "Mükemmel") + '</span><span class="stars stars--lg" aria-hidden="true">★★★★★</span></div><p>' +
      esc(X.rating && X.count ? X.count + " Google yorumu" : "Google müşteri yorumları") + "</p></div></div>" +
      '<div class="review-strip__cta"><a class="btn btn--primary" href="' + esc(X.maps) + '" target="_blank" rel="noopener">Google Yorumlarımızı Okuyun</a><a class="btn btn--ghost" href="/#yorumlar">Sitede gör</a></div>' +
      "</div></section>");

    out.push(stepsHtml(X));
    out.push(faqHtml(faq, name + " hakkında sorular"));

    out.push('<section class="section"><div class="wrap cta-band"><div><h2>' + esc(p.ctaTitle || "Cihazınızı bize emanet edin") + "</h2><p>" +
      esc(X.addrLine.join(", ")) + " · Türkiye'nin her ilinden ücretsiz kargo ile cihaz kabul ediyoruz.</p></div>" +
      '<div class="hero__cta">' + X.waBtn("btn--primary", "WhatsApp'tan Yaz") +
      '<a class="btn btn--ghost" href="' + esc(X.maps) + '" target="_blank" rel="noopener">' + icon("pin") + " Yol Tarifi</a></div></div></section>");

    out.push("</main>");
    out.push(footerHtml(X));
    out.push(tailHtml(X));
    return out.join("\n");
  }

  var HERO_VISUAL = '<div class="hero__visual" aria-hidden="true"><div class="pcb"><svg viewBox="0 0 400 400"><defs><linearGradient id="gb" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#16a34a" stop-opacity=".25"/><stop offset="1" stop-color="#22d3ee" stop-opacity=".25"/></linearGradient></defs><circle cx="200" cy="200" r="170" fill="url(#gb)" stroke="#22d3ee" stroke-opacity=".5" stroke-width="2"/><circle cx="200" cy="200" r="130" fill="none" stroke="#22d3ee" stroke-opacity=".25" stroke-dasharray="4 8"/><rect x="150" y="150" width="100" height="100" rx="10" fill="#0f1b2e" stroke="#22d3ee" stroke-width="2"/><text x="200" y="207" text-anchor="middle" fill="#22d3ee" font-family="Space Grotesk, sans-serif" font-size="22" font-weight="700">MCU</text><g stroke="#22d3ee" stroke-width="2" fill="none" class="traces"><path d="M150 170H90V110"/><path d="M150 200H60"/><path d="M150 230H100V300"/><path d="M250 170H310V100"/><path d="M250 200H345"/><path d="M250 230H290V310"/><path d="M175 150V80"/><path d="M225 150V60"/><path d="M175 250V330"/><path d="M225 250V340"/></g><g fill="#4ade80"><circle cx="90" cy="110" r="6"/><circle cx="60" cy="200" r="6"/><circle cx="100" cy="300" r="6"/><circle cx="310" cy="100" r="6"/><circle cx="345" cy="200" r="6"/><circle cx="290" cy="310" r="6"/><circle cx="175" cy="80" r="6"/><circle cx="225" cy="60" r="6"/><circle cx="175" cy="330" r="6"/><circle cx="225" cy="340" r="6"/></g></svg></div>';

  var ICONS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true">' +
    '<symbol id="i-wa" viewBox="0 0 24 24"><path fill="currentColor" d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.4.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.6-.1 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.6 0-3.1-.4-4.4-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z"/></symbol>' +
    '<symbol id="i-phone" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></symbol>' +
    '<symbol id="i-check" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" d="M20 6 9 17l-5-5"/></symbol>' +
    '<symbol id="i-google" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3A12 12 0 1 1 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7A20 20 0 1 0 44 24c0-1.2-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8A12 12 0 0 1 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7A20 20 0 0 0 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2A12 12 0 0 1 12.7 28l-6.5 5A20 20 0 0 0 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.2-.1-2.4-.4-3.5z"/></symbol>' +
    '<symbol id="i-robot" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="M7 7.5h10"/><circle cx="12" cy="5.2" r=".6" fill="currentColor"/></g></symbol>' +
    '<symbol id="i-dyson" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3h4l-1 6h-3z"/><path d="M15.5 9 9 19"/><path d="M5 19h7l1 2H4z"/><circle cx="16" cy="6" r=".6" fill="currentColor"/></g></symbol>' +
    '<symbol id="i-chip" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/></g></symbol>' +
    '<symbol id="i-battery" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 11v2"/><path d="m11 9-2 3h4l-2 3"/></g></symbol>' +
    '<symbol id="i-gate" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 21V5M21 21V5M3 8h18M7 8v13M11 8v13M15 8v13M19 8v13"/><circle cx="21" cy="3.5" r="1.3"/></g></symbol>' +
    '<symbol id="i-scooter" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M7.5 18h9L14 4h3"/></g></symbol>' +
    '<symbol id="i-coffee" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8 3c0 1.2-1 1.2-1 2.4M12 3c0 1.2-1 1.2-1 2.4"/></g></symbol>' +
    '<symbol id="i-station" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v15H6z"/><path d="M9 7h6M9 10h6"/><ellipse cx="12" cy="20" rx="8" ry="2"/></g></symbol>' +
    '<symbol id="i-cap" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/></g></symbol>' +
    '<symbol id="i-tag" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><circle cx="7" cy="7" r="1.5"/></g></symbol>' +
    '<symbol id="i-truck" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 4h14v12H1zM15 9h4l4 4v3h-8z"/><circle cx="5.5" cy="18.5" r="2"/><circle cx="18.5" cy="18.5" r="2"/></g></symbol>' +
    '<symbol id="i-heart" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/></symbol>' +
    '<symbol id="i-ig" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/></g></symbol>' +
    '<symbol id="i-pin" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></g></symbol>' +
    '<symbol id="i-mail" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/></g></symbol>' +
    '<symbol id="i-clock" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></g></symbol>' +
    "</svg>";

  /* ================= 404 SAYFASI ================= */
  function renderNotFound(c) {
    var X = common(c), b = X.b;
    var out = [];
    out.push(headHtml(X, { title: "Sayfa bulunamadı | " + b.shortName, description: "Aradığınız sayfa bulunamadı. " + (X.s.description || ""), canonical: X.url, ld: [] })
      .replace('<meta name="robots" content="index, follow, max-image-preview:large">', '<meta name="robots" content="noindex, follow">'));
    out.push(headerHtml(X));
    out.push('<main id="main"><section class="page-hero page-hero--404"><div class="hero__grid" aria-hidden="true"></div><div class="wrap">' +
      '<p class="hero__kicker">Hata 404</p><h1>Aradığınız sayfa <span class="hl">bulunamadı</span></h1>' +
      '<p class="lead">Sayfa taşınmış ya da adresi yanlış yazılmış olabilir. Aşağıdaki hizmetlerimizden birine göz atabilir veya bize doğrudan yazabilirsiniz.</p>' +
      '<div class="hero__cta"><a class="btn btn--primary" href="/">Ana Sayfaya Dön</a>' + X.waBtn("btn--ghost", "WhatsApp'tan Yaz") + "</div>" +
      (X.topPages.length ? '<div class="pill-links">' + X.topPages.map(function (p) { return '<a href="/' + esc(slugOf(p)) + '/">' + esc(p.menuTitle || plain(p.h1)) + "</a>"; }).join("") + "</div>" : "") +
      "</div></section></main>");
    out.push(footerHtml(X));
    out.push(tailHtml(X));
    return out.join("\n");
  }

  render.notFound = renderNotFound;
  render.service = renderService;
  render.pages = function (c) { return common(c).pages.map(function (p) { return { slug: slugOf(p), page: p }; }); };
  render.sitemap = function (c) {
    var X = common(c);
    var d = new Date().toISOString().slice(0, 10);
    var u = function (loc, pr) { return "  <url>\n    <loc>" + esc(loc) + "</loc>\n    <lastmod>" + d + "</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>" + pr + "</priority>\n  </url>\n"; };
    return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      u(X.url, "1.0") + X.pages.map(function (p) { return u(X.pageUrl(p), "0.9"); }).join("") + "</urlset>\n";
  };
  render.robots = function (c) {
    var site = String(((c.seo || {}).siteUrl) || "").replace(/\/+$/, "");
    return "User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: " + site + "/sitemap.xml\n";
  };

  if (typeof module !== "undefined" && module.exports) module.exports = render;
  else root.renderSite = render;
})(this);
