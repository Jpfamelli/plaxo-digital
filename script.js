/* ============================================================
   PLAXO DIGITAL — interações v2
   preloader / split-text / decrypt / blur-text / count-up /
   bokeh / scroll-velocity / FAQ / sparks / parallax da foto /
   cursor-mira / magnetismo / tilt / fio do vetor / form
   ============================================================ */
(function () {
  "use strict";

  /* só com o script vivo os estados de entrada (conteúdo oculto) são armados */
  document.body.classList.add("js");

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;

  /* Se o form for integrado a um CRM depois, colocar a URL do webhook aqui
     (RD Station / HubSpot / Apps Script do Google Sheets). Vazio = só WhatsApp. */
  var CRM_WEBHOOK_URL = "";
  var WHATSAPP = "5511947013828";

  /* ---------- preloader ---------- */
  var preloader = document.getElementById("preloader");
  var preBar = document.getElementById("preBar");
  var preCount = document.getElementById("preCount");

  function finishIntro() {
    if (document.body.classList.contains("intro-done")) return;
    document.body.classList.add("intro-done");
    /* a cortina de 5 painéis leva ~.9s com os delays escalonados */
    setTimeout(function () { document.body.classList.add("intro-gone"); }, 1150);
  }

  if (reducedMotion) {
    document.body.classList.add("no-intro", "intro-done", "intro-gone");
  } else {
    var preStart = performance.now();
    var preDur = 1200;
    (function preTick(now) {
      var p = Math.min(1, (now - preStart) / preDur);
      var eased = 1 - Math.pow(1 - p, 3);
      preBar.style.transform = "scaleX(" + eased + ")";
      preCount.textContent = Math.round(eased * 100) + "%";
      if (p < 1) requestAnimationFrame(preTick);
      else finishIntro();
    })(preStart);
    setTimeout(finishIntro, 3200); /* failsafe */
  }

  /* ---------- split de letras no h1 ---------- */
  function splitChars(root) {
    var idx = 0;
    root.querySelectorAll(".h1-mask").forEach(function (mask) {
      var walker = document.createTreeWalker(mask, NodeFilter.SHOW_TEXT);
      var textNodes = [];
      while (walker.nextNode()) textNodes.push(walker.currentNode);
      textNodes.forEach(function (node) {
        var frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
          /* cada palavra vira um wrapper nowrap para não quebrar no meio */
          var word = document.createElement("span");
          word.className = "chw";
          part.split("").forEach(function (chr) {
            var s = document.createElement("span");
            s.className = "ch";
            s.textContent = chr;
            s.style.setProperty("--chd", (0.25 + idx * 0.02) + "s");
            idx++;
            word.appendChild(s);
          });
          frag.appendChild(word);
        });
        node.parentNode.replaceChild(frag, node);
      });
    });
  }
  var heroH1 = document.getElementById("heroH1");
  if (heroH1 && !reducedMotion) {
    /* leitor de tela lê o título íntegro, não letra por letra */
    heroH1.setAttribute("aria-label", heroH1.textContent.replace(/\s+/g, " ").trim());
    splitChars(heroH1);
    heroH1.querySelectorAll(".h1-line").forEach(function (l) { l.setAttribute("aria-hidden", "true"); });
  }

  /* ---------- navbar: blur + barra de progresso ---------- */
  var nav = document.getElementById("nav");
  var navProgress = document.getElementById("navProgress");
  var railBar = document.getElementById("railBar");
  var lastNavY = 0;
  function onNavScroll() {
    var y = window.scrollY;
    nav.classList.toggle("scrolled", y > 30);
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var prog = max > 0 ? Math.min(1, y / max) : 0;
    navProgress.style.transform = "scaleX(" + prog + ")";
    if (railBar) railBar.style.transform = "scaleY(" + prog + ")";
    /* padrão de app no mobile: nav some descendo, volta subindo */
    if (window.innerWidth < 1024) {
      var menuOpen = mobmenu && mobmenu.classList.contains("open");
      if (y > 160 && y > lastNavY + 4 && !menuOpen) nav.classList.add("nav-hide");
      else if (y < lastNavY - 4 || y <= 160) nav.classList.remove("nav-hide");
    } else {
      nav.classList.remove("nav-hide");
    }
    lastNavY = y;
  }
  window.addEventListener("scroll", onNavScroll, { passive: true });
  onNavScroll();

  /* link ativo conforme a seção */
  var navAnchors = Array.prototype.slice.call(document.querySelectorAll(".nav-links a"));
  if ("IntersectionObserver" in window && navAnchors.length) {
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var id = "#" + e.target.id;
        navAnchors.forEach(function (a) {
          a.classList.toggle("active", a.getAttribute("href") === id);
        });
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    navAnchors.forEach(function (a) {
      var sec = document.querySelector(a.getAttribute("href"));
      if (sec) secObs.observe(sec);
    });
  }

  /* ---------- menu mobile ---------- */
  var burger = document.getElementById("burger");
  var mobmenu = document.getElementById("mobmenu");
  var menuScrollY = 0;
  burger.setAttribute("aria-controls", "mobmenu");

  function setInert(on) {
    ["main", ".footer"].forEach(function (sel) {
      var el = document.querySelector(sel);
      if (el && "inert" in el) el.inert = on;
    });
  }
  function menuSet(open) {
    mobmenu.classList.toggle("open", open);
    burger.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    burger.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    setInert(open);
    if (open) {
      /* trava o fundo de verdade (inclusive no iOS) */
      menuScrollY = window.scrollY;
      document.body.style.position = "fixed";
      document.body.style.top = -menuScrollY + "px";
      document.body.style.width = "100%";
      var first = mobmenu.querySelector("a");
      if (first) first.focus();
    } else {
      document.body.style.position = "";
      document.body.style.top = "";
      document.body.style.width = "";
      window.scrollTo(0, menuScrollY);
    }
  }
  burger.addEventListener("click", function () {
    menuSet(!mobmenu.classList.contains("open"));
    if (!mobmenu.classList.contains("open")) burger.focus();
  });
  mobmenu.querySelectorAll("a").forEach(function (a) {
    a.addEventListener("click", function () { menuSet(false); });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && mobmenu.classList.contains("open")) {
      menuSet(false);
      burger.focus();
    }
  });
  /* girar o aparelho / alargar a janela com o menu aberto não pode travar a página */
  var mqDesktop = window.matchMedia("(min-width: 1024px)");
  function onDesktopSwitch(e) {
    if (e.matches && mobmenu.classList.contains("open")) menuSet(false);
  }
  if (mqDesktop.addEventListener) mqDesktop.addEventListener("change", onDesktopSwitch);
  else if (mqDesktop.addListener) mqDesktop.addListener(onDesktopSwitch);

  /* ---------- reveals ---------- */
  var revealEls = document.querySelectorAll(".reveal, .met-card");
  var revealPend = [];
  if ("IntersectionObserver" in window && !reducedMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { io.observe(el); revealPend.push(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  }
  /* rede de segurança: rolagem muito rápida não pode deixar nada invisível */
  var revealSweepQueued = false;
  function revealSweep() {
    revealSweepQueued = false;
    if (!revealPend.length) return;
    var limite = window.innerHeight * 0.96;
    revealPend = revealPend.filter(function (el) {
      if (el.classList.contains("visible")) return false;
      if (el.getBoundingClientRect().top < limite) {
        el.classList.add("visible");
        return false;
      }
      return true;
    });
  }
  window.addEventListener("scroll", function () {
    if (revealSweepQueued) return;
    revealSweepQueued = true;
    setTimeout(revealSweep, 180);
  }, { passive: true });

  /* ---------- a virada: roda só quando visível + contador de lucro ---------- */
  var vrStage = document.getElementById("vrStage");
  var vrLucroNum = vrStage ? vrStage.querySelector(".vr-lucro b") : null;
  var vrLucroEl = vrStage ? vrStage.querySelector(".vr-lucro") : null;
  if (vrStage && "IntersectionObserver" in window && !reducedMotion) {
    var vrObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        vrStage.classList.toggle("play", e.isIntersecting);
      });
    }, { threshold: 0.25 });
    vrObs.observe(vrStage);
  }
  /* o número conta junto com a linha do gráfico (lê o relógio da animação CSS) */
  var vrLastN = -1;
  function vrCount() {
    if (!vrLucroNum || !vrLucroEl || reducedMotion || !vrLucroEl.getAnimations) return;
    if (!vrStage.classList.contains("play")) return; /* fora da tela, nada a fazer */
    var a = vrLucroEl.getAnimations()[0];
    if (!a || a.currentTime == null) return;
    var t = (a.currentTime % 12000) / 12000;
    var n = 0;
    if (t >= 0.95) n = 312;
    else if (t >= 0.8) {
      var p = (t - 0.8) / 0.15;
      n = Math.round(312 * (1 - Math.pow(1 - p, 3)));
    }
    if (n === vrLastN) return; /* só toca o DOM quando o valor muda */
    vrLastN = n;
    vrLucroNum.textContent = "+" + n + "%";
  }

  /* ---------- blur-text (títulos entram palavra a palavra) ---------- */
  document.querySelectorAll("[data-blur]").forEach(function (el) {
    if (reducedMotion) return;
    var wi = 0;
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      if (!node.textContent.trim()) return;
      var frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        var s = document.createElement("span");
        s.className = "bw";
        s.textContent = part;
        s.style.setProperty("--bwd", (wi * 0.07) + "s");
        wi++;
        frag.appendChild(s);
      });
      node.parentNode.replaceChild(frag, node);
    });
  });
  var blurEls = document.querySelectorAll("[data-blur]");
  if ("IntersectionObserver" in window && !reducedMotion) {
    var blurObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("blur-in"); blurObs.unobserve(e.target); }
      });
    }, { threshold: 0.3 });
    blurEls.forEach(function (el) { blurObs.observe(el); });
  } else {
    blurEls.forEach(function (el) { el.classList.add("blur-in"); });
  }

  /* ---------- decrypt (labels mono, porte do DecryptedText/ReactBits) ---------- */
  var DECRYPT_CHARS = "PLAXO01→↗//$%&#@";
  function decrypt(el) {
    var original = el.dataset.original;
    var revealed = 0;
    var timer = setInterval(function () {
      revealed++;
      var out = "";
      for (var i = 0; i < original.length; i++) {
        if (original[i] === " ") { out += " "; continue; }
        out += i < revealed ? original[i]
          : DECRYPT_CHARS[Math.floor(Math.random() * DECRYPT_CHARS.length)];
      }
      el.textContent = out;
      if (revealed >= original.length) clearInterval(timer);
    }, 26);
  }
  var decEls = document.querySelectorAll("[data-decrypt]");
  if ("IntersectionObserver" in window && !reducedMotion) {
    decEls.forEach(function (el) { el.dataset.original = el.textContent; });
    var decObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { decrypt(e.target); decObs.unobserve(e.target); }
      });
    }, { threshold: 0.4 });
    decEls.forEach(function (el) { decObs.observe(el); });
  }

  /* ---------- count-up (números e cases) ---------- */
  function countUp(el) {
    var target = parseFloat(el.dataset.count);
    var decimals = parseInt(el.dataset.decimals || "0", 10);
    var prefix = el.dataset.prefix || "";
    var suffix = el.dataset.suffix || "";
    var dur = 1400;
    var start = performance.now();
    function fmt(v) {
      return prefix + v.toFixed(decimals).replace(".", ",") + suffix;
    }
    (function tick(now) {
      var p = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(target * eased);
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = fmt(target);
    })(start);
  }
  var countEls = document.querySelectorAll("[data-count]");
  if ("IntersectionObserver" in window && !reducedMotion) {
    var cntObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { countUp(e.target); cntObs.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    countEls.forEach(function (el) { cntObs.observe(el); });
  }

  /* ---------- estado compartilhado do rAF ---------- */
  var mouseX = -1000, mouseY = -1000;
  var mouseNX = 0, mouseNY = 0; /* -0.5 a 0.5 */
  document.addEventListener("mousemove", function (e) {
    mouseX = e.clientX; mouseY = e.clientY;
    mouseNX = e.clientX / window.innerWidth - 0.5;
    mouseNY = e.clientY / window.innerHeight - 0.5;
  }, { passive: true });

  /* ---------- cursor customizado (mira) ---------- */
  var cursorEl = document.querySelector(".cursor");
  var cursorDot = cursorEl.querySelector(".cursor-dot");
  var cursorRing = cursorEl.querySelector(".cursor-ring");
  var ringX = -100, ringY = -100, cursorShown = false;
  var cursorActive = finePointer && !reducedMotion;

  if (cursorActive) {
    document.addEventListener("mousemove", function () {
      if (!cursorShown) {
        cursorShown = true;
        document.body.classList.add("has-cursor");
        ringX = mouseX; ringY = mouseY;
      }
    }, { passive: true });
    document.addEventListener("mouseleave", function () {
      cursorShown = false;
      document.body.classList.remove("has-cursor");
    });
    /* delegação: cobre clones dos marquees e qualquer elemento futuro */
    var HOVER_SEL = "[data-cursor], a, button, label.check, select, input, summary";
    document.addEventListener("mouseover", function (e) {
      cursorEl.classList.toggle("is-hover", !!(e.target.closest && e.target.closest(HOVER_SEL)));
      /* dentro do iframe do mapa o mouse some do documento: esconde a mira */
      cursorEl.classList.toggle("is-off", !!(e.target.closest && e.target.closest(".local-map")));
    }, { passive: true });
  }

  /* ---------- bokeh do hero (canvas, luzes quentes) ---------- */
  var bokehCanvas = document.getElementById("heroBokeh");
  var bokehCtx = null, bokehDots = [], bokehSprites = {};
  var heroSec = document.querySelector(".hero");

  function bokehSprite(color) {
    if (bokehSprites[color]) return bokehSprites[color];
    var c = document.createElement("canvas");
    c.width = c.height = 128;
    var g = c.getContext("2d");
    var grad = g.createRadialGradient(64, 64, 4, 64, 64, 62);
    grad.addColorStop(0, color);
    grad.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    bokehSprites[color] = c;
    return c;
  }

  function bokehInit() {
    if (!bokehCanvas || reducedMotion) return;
    bokehCtx = bokehCanvas.getContext("2d");
    var w = bokehCanvas.width = heroSec.offsetWidth;
    var h = bokehCanvas.height = heroSec.offsetHeight;
    var n = window.innerWidth < 768 ? 10 : 22;
    var palette = [
      "rgba(214,163,92,.16)", "rgba(214,163,92,.10)",
      "rgba(0,229,160,.10)", "rgba(237,241,236,.07)"
    ];
    bokehDots = [];
    for (var i = 0; i < n; i++) {
      bokehDots.push({
        x: Math.random() * w, y: Math.random() * h,
        r: 18 + Math.random() * 70,
        vx: -0.06 - Math.random() * 0.12,
        vy: -0.04 - Math.random() * 0.08,
        depth: 0.3 + Math.random() * 0.7,
        tw: 0.4 + Math.random() * 0.9,
        phase: Math.random() * 6.283,
        color: palette[Math.floor(Math.random() * palette.length)]
      });
    }
  }
  bokehInit();
  /* barra de URL do celular dispara resize só de altura — não re-sortear as luzes */
  var bokehLastW = window.innerWidth, bokehResizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(bokehResizeTimer);
    bokehResizeTimer = setTimeout(function () {
      if (window.innerWidth !== bokehLastW) {
        bokehLastW = window.innerWidth;
        bokehInit();
      }
    }, 250);
  });

  /* hero fora da tela = canvas e parallax dormem */
  var heroVisible = true;
  if ("IntersectionObserver" in window && heroSec) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { heroVisible = e.isIntersecting; });
    }, { threshold: 0 }).observe(heroSec);
  }

  var bokehT = 0;
  function bokehDraw() {
    if (!bokehCtx) return;
    bokehT += 0.016;
    var w = bokehCanvas.width, h = bokehCanvas.height;
    bokehCtx.clearRect(0, 0, w, h);
    for (var i = 0; i < bokehDots.length; i++) {
      var d = bokehDots[i];
      d.x += d.vx; d.y += d.vy;
      if (d.x < -d.r * 2) d.x = w + d.r;
      if (d.y < -d.r * 2) d.y = h + d.r;
      var px = d.x + mouseNX * 30 * d.depth;
      var py = d.y + mouseNY * 20 * d.depth;
      /* cintilar: cada luz respira no próprio ritmo */
      var pulse = 0.66 + 0.34 * Math.sin(bokehT * d.tw + d.phase);
      var size = d.r * 2 * (0.94 + 0.08 * pulse);
      bokehCtx.globalAlpha = pulse;
      bokehCtx.drawImage(bokehSprite(d.color), px - size / 2, py - size / 2, size, size);
    }
    bokehCtx.globalAlpha = 1;
  }

  /* ---------- parallax em camadas: fantasma, recorte e chips ---------- */
  var heroPhoto = document.getElementById("heroPhoto");
  var heroGhost = document.querySelector(".hp-ghost");
  var chipEls = Array.prototype.slice.call(document.querySelectorAll(".chip"));
  var parallaxLimpo = false;
  function photoParallax() {
    if (!heroPhoto || window.innerWidth < 1024) {
      if (!parallaxLimpo && heroPhoto) {
        parallaxLimpo = true;
        heroPhoto.style.translate = "";
        if (heroGhost) heroGhost.style.translate = "";
        chipEls.forEach(function (c) { c.style.translate = ""; c.style.rotate = ""; });
      }
      return;
    }
    parallaxLimpo = false;
    if (!document.body.classList.contains("intro-done") && !document.body.classList.contains("no-intro")) return;
    var sy = Math.min(window.scrollY, window.innerHeight) * 0.06;
    heroPhoto.style.translate = (mouseNX * -14) + "px " + (sy + mouseNY * -8) + "px";
    if (heroGhost) heroGhost.style.translate = (mouseNX * -6) + "px " + (sy * 0.7 + mouseNY * -3) + "px";
    chipEls.forEach(function (c) {
      var d = parseFloat(c.dataset.depth) || 1;
      c.style.translate = (mouseNX * 26 * d) + "px " + (mouseNY * 18 * d) + "px";
      c.style.rotate = (mouseNX * 9 * d).toFixed(1) + "deg";
    });
  }

  /* ---------- velocidade de scroll no propósito ---------- */
  var velRows = Array.prototype.slice.call(document.querySelectorAll(".vel-row"));
  var velState = velRows.map(function (row) {
    var inner = row.querySelector(".vel-inner");
    return { inner: inner, base: inner.innerHTML, dir: parseFloat(row.dataset.vel) || 1, pos: 0, half: 0 };
  });
  function velBuild() {
    velState.forEach(function (s) {
      /* k cópias cobrem a tela; 2k cópias dão período exato de metade do total */
      s.inner.innerHTML = s.base;
      var w0 = s.inner.scrollWidth || 1;
      var k = Math.max(1, Math.ceil((window.innerWidth * 1.2) / w0));
      var html = "";
      for (var i = 0; i < k * 2; i++) html += s.base;
      s.inner.innerHTML = html;
      s.half = s.inner.scrollWidth / 2;
    });
  }
  velBuild();
  var velResizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(velResizeTimer);
    velResizeTimer = setTimeout(velBuild, 250);
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(velBuild);
  }

  var lastScrollY = window.scrollY, scrollVel = 0, skewCur = 0, skewOn = false;

  /* seções que só trabalham quando visíveis (bateria do celular agradece) */
  var purposeVisible = true;
  var purposeSec = document.querySelector(".purpose");
  if ("IntersectionObserver" in window) {
    var offObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        e.target.classList.toggle("anim-off", !e.isIntersecting);
        if (e.target === purposeSec) purposeVisible = e.isIntersecting;
      });
    }, { threshold: 0 });
    [purposeSec, document.querySelector(".strip"),
      document.getElementById("depoTrack"), document.getElementById("instaTrack"),
      document.querySelector(".local-map"), document.querySelector(".final-marq")].forEach(function (el) {
        if (el) offObs.observe(el);
      });
  }

  /* ---------- manifesto: palavras acendem conforme o scroll ---------- */
  var mani = document.getElementById("mani");
  var maniWords = [], maniVisible = false, maniProg = -1;
  if (mani && !reducedMotion) {
    (function () {
      function splitInto(node, hi) {
        var frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
          var s = document.createElement("span");
          s.className = "mw" + (hi ? " mw-hi" : "");
          s.textContent = part;
          maniWords.push(s);
          frag.appendChild(s);
        });
        node.parentNode.replaceChild(frag, node);
      }
      Array.prototype.slice.call(mani.childNodes).forEach(function (n) {
        if (n.nodeType === 3) splitInto(n, false);
        else if (n.nodeType === 1 && n.tagName === "EM") {
          Array.prototype.slice.call(n.childNodes).forEach(function (t) {
            if (t.nodeType === 3) splitInto(t, true);
          });
        }
      });
      mani.classList.add("armed");
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (es) {
          es.forEach(function (e) { maniVisible = e.isIntersecting; });
        }, { rootMargin: "12% 0px" }).observe(mani);
      } else { maniVisible = true; }
    })();
  }
  function maniTick() {
    if (!maniVisible || !maniWords.length) return;
    var r = mani.getBoundingClientRect();
    var vh = window.innerHeight;
    var p = Math.max(0, Math.min(1, (vh * 0.88 - r.top) / (vh * 0.55)));
    if (Math.abs(p - maniProg) < 0.002) return;
    maniProg = p;
    var n = maniWords.length;
    for (var i = 0; i < n; i++) {
      var w = Math.max(0, Math.min(1, p * (n + 3) - i));
      maniWords[i].style.opacity = (0.13 + w * 0.87).toFixed(3);
    }
  }

  /* ---------- trilho de capítulos + aba ativa da barra de app ---------- */
  var railNum = document.getElementById("railNum"), railName = document.getElementById("railName");
  var abLinks = document.querySelectorAll(".appbar a[data-ab]");
  /* cada seção acende a aba mais próxima na barra inferior */
  var abZone = { topo: "topo", manifesto: "topo",
    servicos: "servicos", "como-funciona": "servicos", virada: "servicos", diagnostico: "servicos",
    cases: "cases", metodologia: "cases", numeros: "cases", depoimentos: "cases",
    instagram: "cases", checklist: "cases",
    "quem-somos": "faq", faq: "faq", localizacao: "faq", final: "faq" };
  function abSet(zone) {
    abLinks.forEach(function (a) {
      a.classList.toggle("on", a.getAttribute("data-ab") === zone);
    });
  }
  abSet("topo");
  if (railNum && railName && "IntersectionObserver" in window) {
    var railObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        railNum.textContent = e.target.getAttribute("data-rail-num");
        railName.textContent = e.target.getAttribute("data-rail-name");
        var zone = abZone[e.target.id || (e.target.classList.contains("hero") ? "topo" : "")];
        if (zone) abSet(zone);
      });
    }, { rootMargin: "-42% 0px -52% 0px" });
    var railExtra = { manifesto: "Manifesto", virada: "A Virada", final: "Aceleração" };
    document.querySelectorAll("main > section, main > .strip").forEach(function (sec) {
      var numEl = sec.querySelector(".ch-num"), nameEl = sec.querySelector(".ch-title");
      var num = numEl ? numEl.textContent.trim() : "//";
      var name = nameEl ? nameEl.textContent.trim()
        : (railExtra[sec.id] || (sec.classList.contains("hero") ? "Início" : null));
      if (sec.classList.contains("hero")) num = "S.00";
      if (!name) return;
      sec.setAttribute("data-rail-num", num);
      sec.setAttribute("data-rail-name", name);
      railObs.observe(sec);
    });
  }

  /* ---------- etiqueta que segue o cursor nos serviços ---------- */
  var svcIndex = document.getElementById("svcIndex"), svcTag = document.getElementById("svcTag");
  if (svcIndex && svcTag && finePointer && !reducedMotion) {
    svcIndex.addEventListener("mousemove", function (e) {
      var li = e.target.closest ? e.target.closest(".svc") : null;
      if (!li) { svcTag.classList.remove("on"); return; }
      svcTag.textContent = li.getAttribute("data-tag") || "";
      svcTag.style.transform = "translate(" + (e.clientX + 22) + "px," + (e.clientY - 36) + "px) rotate(-2deg)";
      svcTag.classList.add("on");
    });
    svcIndex.addEventListener("mouseleave", function () { svcTag.classList.remove("on"); });
  }

  /* ---------- relógio vivo de Alphaville no rodapé ---------- */
  var footClock = document.getElementById("footClock");
  if (footClock) {
    var clockTick = function () {
      try {
        footClock.textContent = "ALPHAVILLE — " + new Date().toLocaleTimeString("pt-BR",
          { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit" }) + " BRT";
      } catch (err) { footClock.textContent = "ALPHAVILLE — SP"; }
    };
    clockTick();
    setInterval(clockTick, 30000);
  }

  /* ---------- laço mestre de animação ---------- */
  if (!reducedMotion) {
    (function masterTick() {
      /* cursor */
      if (cursorActive && cursorShown) {
        ringX += (mouseX - ringX) * 0.16;
        ringY += (mouseY - ringY) * 0.16;
        cursorDot.style.transform = "translate(" + (mouseX - 2.5) + "px," + (mouseY - 2.5) + "px)";
        cursorRing.style.transform = "translate(" + (ringX - 17) + "px," + (ringY - 17) + "px)";
      }
      /* velocidade de scroll */
      var dy = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      scrollVel += (dy - scrollVel) * 0.1;
      /* inclinação das esteiras pela velocidade */
      var skTarget = Math.max(-4, Math.min(4, scrollVel * 0.22));
      skewCur += (skTarget - skewCur) * 0.12;
      if (Math.abs(skewCur) > 0.02) {
        document.documentElement.style.setProperty("--skew", skewCur.toFixed(2) + "deg");
        skewOn = true;
      } else if (skewOn) {
        document.documentElement.style.setProperty("--skew", "0deg");
        skewOn = false;
      }
      maniTick();
      if (purposeVisible) {
        velState.forEach(function (s) {
          if (!s.half) return;
          s.pos += (0.6 + Math.min(6, Math.abs(scrollVel) * 0.35)) * s.dir;
          var m = ((s.pos % s.half) + s.half) % s.half;
          s.inner.style.transform = "translateX(" + (-m) + "px)";
        });
      }
      /* bokeh + parallax só com o hero na tela */
      if (heroVisible) {
        bokehDraw();
        photoParallax();
      }
      vrCount();
      requestAnimationFrame(masterTick);
    })();
  }

  /* ---------- botões magnéticos ---------- */
  if (finePointer && !reducedMotion) {
    document.querySelectorAll("[data-magnetic]").forEach(function (btn) {
      var strength = 22;
      btn.addEventListener("mousemove", function (e) {
        var r = btn.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) / (r.width / 2);
        var y = (e.clientY - r.top - r.height / 2) / (r.height / 2);
        btn.style.transform = "translate(" + x * strength * 0.5 + "px," + y * strength * 0.35 + "px)";
      });
      btn.addEventListener("mouseleave", function () {
        btn.style.transition = "transform .5s cubic-bezier(.2,.8,.3,1.2)";
        btn.style.transform = "translate(0,0)";
        setTimeout(function () { btn.style.transition = ""; }, 500);
      });
    });
  }

  /* ---------- faíscas de clique (porte do ClickSpark/ReactBits) ---------- */
  if (!reducedMotion) {
    document.querySelectorAll("[data-spark]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        /* Enter/Espaço chega com (0,0): usa o centro do botão */
        var cx = e.clientX, cy = e.clientY;
        if ((cx === 0 && cy === 0) || e.detail === 0) {
          var br = btn.getBoundingClientRect();
          cx = br.left + br.width / 2;
          cy = br.top + br.height / 2;
        }
        for (var i = 0; i < 9; i++) {
          var s = document.createElement("span");
          s.className = "spark";
          var ang = (i / 9) * Math.PI * 2;
          var dist = 34 + Math.random() * 26;
          s.style.left = cx + "px";
          s.style.top = cy + "px";
          s.style.setProperty("--sx", Math.cos(ang) * dist + "px");
          s.style.setProperty("--sy", Math.sin(ang) * dist + "px");
          s.style.setProperty("--sr", Math.round(ang * 180 / Math.PI) + "deg");
          document.body.appendChild(s);
          setTimeout(function (el) { el.remove(); }.bind(null, s), 550);
        }
      });
    });
  }

  /* ---------- tilt (cases + foto) ---------- */
  if (finePointer && !reducedMotion) {
    document.querySelectorAll("[data-tilt]").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = "perspective(900px) rotateX(" + (-y * 3) + "deg) rotateY(" + (x * 3) + "deg)";
      });
      card.addEventListener("mouseleave", function () {
        card.style.transform = "";
      });
    });
  }

  /* ---------- marquees infinitos (depoimentos + instagram) ----------
     no celular viram carrossel de swipe com imã (scroll-snap) — sem clones */
  var swipeMode = window.matchMedia("(max-width: 1023px) and (pointer: coarse)").matches;
  var marqueeStates = [];
  [["depoTrack", "depo-row", "depo-marquee"], ["instaTrack", "insta-row", "insta-marquee"]]
    .forEach(function (cfg) {
      var track = document.getElementById(cfg[0]);
      if (!track || reducedMotion || swipeMode) return;
      var row = track.querySelector("." + cfg[1]);
      var marquee = document.createElement("div");
      marquee.className = cfg[2];
      track.appendChild(marquee);
      marquee.appendChild(row);
      marqueeStates.push({ row: row, marquee: marquee, clones: [] });
    });
  function marqueeBuild() {
    marqueeStates.forEach(function (m) {
      m.clones.forEach(function (c) { c.remove(); });
      m.clones = [];
      var w0 = m.row.scrollWidth || 1;
      /* metade do total precisa cobrir a tela para o loop de -50% não abrir vão */
      var k = Math.max(1, Math.ceil((window.innerWidth * 1.15) / w0));
      var total = k * 2 - 1; /* original + clones = 2k fileiras */
      for (var i = 0; i < total; i++) {
        var clone = m.row.cloneNode(true);
        clone.setAttribute("aria-hidden", "true");
        clone.querySelectorAll("a").forEach(function (a) { a.setAttribute("tabindex", "-1"); });
        m.marquee.appendChild(clone);
        m.clones.push(clone);
      }
    });
  }
  marqueeBuild();
  var marqueeLastW = window.innerWidth, marqueeResizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(marqueeResizeTimer);
    marqueeResizeTimer = setTimeout(function () {
      if (window.innerWidth !== marqueeLastW) {
        marqueeLastW = window.innerWidth;
        marqueeBuild();
      }
    }, 300);
  });

  /* ---------- FAQ (accordion animado) ---------- */
  var faqTimers = new WeakMap();
  function faqFecha(faq) {
    var panel = faq.querySelector(".faq-a");
    panel.style.setProperty("--faq-h", "0px");
    clearTimeout(faqTimers.get(faq));
    faqTimers.set(faq, setTimeout(function () { faq.open = false; }, 420));
  }
  function faqAbre(faq) {
    var panel = faq.querySelector(".faq-a");
    clearTimeout(faqTimers.get(faq));
    faq.open = true;
    panel.style.setProperty("--faq-h", panel.scrollHeight + "px");
  }
  document.querySelectorAll(".faq").forEach(function (faq) {
    var summary = faq.querySelector("summary");
    var panel = faq.querySelector(".faq-a");
    summary.addEventListener("click", function (e) {
      if (reducedMotion) return; /* deixa o toggle nativo */
      e.preventDefault();
      /* estado visual manda: se o painel está indo para 0, o clique reabre */
      var fechando = panel.style.getPropertyValue("--faq-h") === "0px";
      if (faq.open && !fechando) {
        faqFecha(faq);
      } else {
        document.querySelectorAll(".faq[open]").forEach(function (other) {
          if (other !== faq) faqFecha(other);
        });
        faqAbre(faq);
      }
    });
  });
  /* rotação/resize refluem o texto: recalcula a altura dos abertos */
  var faqResizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(faqResizeTimer);
    faqResizeTimer = setTimeout(function () {
      document.querySelectorAll(".faq[open]").forEach(function (faq) {
        var panel = faq.querySelector(".faq-a");
        if (panel.style.getPropertyValue("--faq-h") !== "0px") {
          panel.style.setProperty("--faq-h", panel.scrollHeight + "px");
        }
      });
    }, 250);
  });

  /* ---------- fio do vetor (linha desenhada pelo scroll) ---------- */
  var threadWrap = document.querySelector(".thread");
  var threadSvg = document.getElementById("threadSvg");
  var threadPath = null, threadNodes = [], threadLen = 0;

  function buildThread() {
    if (window.innerWidth < 1024 || reducedMotion) { threadSvg.innerHTML = ""; threadPath = null; return; }
    var doc = document.documentElement;
    var main = document.querySelector("main");
    var footer = document.querySelector(".footer");
    var totalH = main.offsetHeight + footer.offsetHeight;
    var w = doc.clientWidth;

    threadWrap.style.height = totalH + "px";
    threadSvg.setAttribute("viewBox", "0 0 " + w + " " + totalH);
    threadSvg.setAttribute("width", w);
    threadSvg.setAttribute("height", totalH);

    var sections = document.querySelectorAll("[data-vetor-node]");
    var pts = [];
    sections.forEach(function (sec, i) {
      var top = sec.offsetTop;
      var x = (i % 2 === 0) ? w * 0.94 : w * 0.055;
      if (i === 0) { top = window.innerHeight * 0.86; x = w * 0.5; }
      else { top += 90; }
      pts.push({ x: x, y: top, el: sec });
    });
    pts.push({ x: w * 0.5, y: totalH - 120, el: null });

    var d = "M " + pts[0].x + " " + pts[0].y;
    for (var i = 1; i < pts.length; i++) {
      var p0 = pts[i - 1], p1 = pts[i];
      var midY = (p0.y + p1.y) / 2;
      d += " C " + p0.x + " " + midY + ", " + p1.x + " " + midY + ", " + p1.x + " " + p1.y;
    }

    var ns = "http://www.w3.org/2000/svg";
    threadSvg.innerHTML = "";

    var ghost = document.createElementNS(ns, "path");
    ghost.setAttribute("d", d);
    ghost.setAttribute("class", "thread-ghost");
    threadSvg.appendChild(ghost);

    threadPath = document.createElementNS(ns, "path");
    threadPath.setAttribute("d", d);
    threadSvg.appendChild(threadPath);

    threadLen = threadPath.getTotalLength();
    threadPath.style.strokeDasharray = threadLen;
    threadPath.style.strokeDashoffset = threadLen;

    threadNodes = [];
    pts.forEach(function (p, i) {
      if (i === 0 || !p.el) return;
      var c = document.createElementNS(ns, "circle");
      c.setAttribute("cx", p.x);
      c.setAttribute("cy", p.y);
      c.setAttribute("r", 4);
      threadSvg.appendChild(c);
      threadNodes.push({ el: c, y: p.y });
    });
    drawThread();
  }

  function drawThread() {
    if (!threadPath) return;
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    threadPath.style.strokeDashoffset = threadLen * (1 - progress);
    var frontier = window.scrollY + window.innerHeight * 0.75;
    threadNodes.forEach(function (n) {
      n.el.classList.toggle("lit", n.y < frontier);
    });
  }

  var resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(buildThread, 250);
  });
  window.addEventListener("scroll", drawThread, { passive: true });
  window.addEventListener("load", function () { setTimeout(buildThread, 300); });
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) buildThread();
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { buildThread(); });
  }
  /* imagens lazy mudam o layout ao carregar: realinha o fio */
  document.querySelectorAll('img[loading="lazy"]').forEach(function (img) {
    if (!img.complete) img.addEventListener("load", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(buildThread, 200);
    }, { once: true });
  });
  buildThread();

  /* ---------- mapa: no toque, ativa só depois de um tap ---------- */
  var localMap = document.querySelector(".local-map");
  if (localMap) {
    localMap.addEventListener("click", function () {
      localMap.classList.add("mapa-ativo");
    });
  }

  /* ---------- checklist ---------- */
  var checkList = document.getElementById("checkList");
  var checkCount = document.getElementById("checkCount");
  var checkMsg = document.getElementById("checkMsg");
  var checkFoot = document.getElementById("checkFoot");

  checkList.addEventListener("change", function () {
    var n = checkList.querySelectorAll("input:checked").length;
    checkCount.textContent = n;
    var ready = n >= 3;
    checkFoot.classList.toggle("ready", ready);
    checkMsg.innerHTML = ready
      ? "Você marcou " + n + " de 5. <strong>A PLAXO está pronta para levar sua empresa ao próximo nível.</strong>"
      : "Se você marcar pelo menos 3 alternativas, a PLAXO está pronta para levar sua empresa ao próximo nível.";
  });

  /* ---------- máscara de WhatsApp ---------- */
  var zap = document.getElementById("f-zap");
  zap.addEventListener("input", function () {
    var v = zap.value.replace(/\D/g, "");
    /* autofill costuma vir com +55 na frente: descarta o código do país */
    if (v.length > 11 && v.indexOf("55") === 0) v = v.slice(2);
    v = v.slice(0, 11);
    if (v.length === 10) v = "(" + v.slice(0, 2) + ") " + v.slice(2, 6) + "-" + v.slice(6);
    else if (v.length > 7) v = "(" + v.slice(0, 2) + ") " + v.slice(2, 7) + "-" + v.slice(7);
    else if (v.length > 2) v = "(" + v.slice(0, 2) + ") " + v.slice(2);
    else if (v.length > 0) v = "(" + v;
    zap.value = v;
  });

  /* ---------- formulário → CRM (opcional) + WhatsApp ---------- */
  var form = document.getElementById("leadForm");
  var formNote = document.getElementById("formNote");

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();

    var fields = ["f-nome", "f-zap", "f-origem", "f-trafego", "f-fat"].map(function (id) {
      return document.getElementById(id);
    });
    var primeiroErro = null;
    fields.forEach(function (f) {
      var invalido = !f.value.trim();
      if (f.id === "f-zap") {
        var digitos = f.value.replace(/\D/g, "");
        invalido = digitos.length < 10 || digitos.length > 11;
      }
      f.closest(".field").classList.toggle("err", invalido);
      f.setAttribute("aria-invalid", invalido ? "true" : "false");
      if (invalido && !primeiroErro) primeiroErro = f;
    });
    if (primeiroErro) {
      formNote.textContent = primeiroErro.id === "f-zap" && primeiroErro.value.trim()
        ? "Confere o WhatsApp: precisa do DDD + número (10 ou 11 dígitos)."
        : "Preencha todos os campos para continuar.";
      primeiroErro.focus();
      return;
    }

    var data = {
      nome: fields[0].value.trim(),
      whatsapp: fields[1].value.trim(),
      origem: fields[2].value,
      trafego: fields[3].value,
      faturamento: fields[4].value,
      pagina: location.href,
      quando: new Date().toISOString()
    };

    /* evento p/ GA4 / GTM, se instalados */
    if (typeof window.gtag === "function") {
      window.gtag("event", "generate_lead", { form: "diagnostico" });
    }
    if (window.dataLayer) {
      window.dataLayer.push({ event: "lead_form_submit", lead: data });
    }

    if (CRM_WEBHOOK_URL) {
      try {
        fetch(CRM_WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
          keepalive: true
        }).catch(function () {});
      } catch (e) { /* segue para o WhatsApp mesmo assim */ }
    }

    var msg =
      "Olá, PLAXO! Quero um diagnóstico gratuito.\n\n" +
      "*Nome:* " + data.nome + "\n" +
      "*WhatsApp:* " + data.whatsapp + "\n" +
      "*Como conheci:* " + data.origem + "\n" +
      "*Tráfego pago:* " + data.trafego + "\n" +
      "*Faturamento mensal:* " + data.faturamento;

    /* navegadores dentro de apps (Instagram/Facebook) bloqueiam popup:
       nesse caso navega na própria aba — o lead nunca se perde em silêncio */
    var waUrl = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(msg);
    var win = window.open(waUrl, "_blank", "noopener");
    if (!win) {
      formNote.textContent = "Abrindo o WhatsApp…";
      location.href = waUrl;
      return;
    }
    formNote.textContent = "Recebemos seus dados — continue a conversa no WhatsApp.";
    form.reset();
  });

})();
