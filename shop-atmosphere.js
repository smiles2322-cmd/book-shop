/* The Front Desk Book Shop: candlelit atmosphere, tilt/sheen, scroll reveals, FAQ glide.
   Additive only. Buy logic and content stay untouched. */
(function(){
  "use strict";
  var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var reduce = !!(mq && mq.matches);
  var finePointer = !!(window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches);

  // ---- Ambient layers ----
  var breath = document.createElement("div"); breath.className = "noir-breath"; breath.setAttribute("aria-hidden", "true");
  var vign = document.createElement("div"); vign.className = "noir-vignette"; vign.setAttribute("aria-hidden", "true");
  document.body.appendChild(breath);
  document.body.appendChild(vign);

  // ---- Drifting candlelit dust motes ----
  if (!reduce) {
    var canvas = document.createElement("canvas");
    canvas.className = "noir-atmos"; canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    var ctx = canvas.getContext("2d");
    var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), motes = [];
    function resize(){
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round(Math.min(70, Math.max(22, W * H / 26000)));
      motes = [];
      for (var i = 0; i < count; i++) motes.push(spawn(true));
    }
    function spawn(anywhere){
      return {
        x: Math.random() * W,
        y: anywhere ? Math.random() * H : H + 10,
        r: 0.6 + Math.random() * 1.7,
        vx: (Math.random() - 0.5) * 0.12,
        vy: -(0.06 + Math.random() * 0.18),
        a: 0.15 + Math.random() * 0.45,
        ph: Math.random() * Math.PI * 2,
        tw: 0.004 + Math.random() * 0.01
      };
    }
    var running = true;
    function frame(){
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < motes.length; i++) {
        var m = motes[i];
        m.ph += m.tw;
        m.x += m.vx + Math.sin(m.ph) * 0.08;
        m.y += m.vy;
        if (m.y < -8) motes[i] = spawn(false);
        var alpha = m.a * (0.6 + 0.4 * Math.sin(m.ph * 1.7));
        var g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 3);
        g.addColorStop(0, "rgba(255,222,170," + alpha.toFixed(3) + ")");
        g.addColorStop(1, "rgba(255,200,130,0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(m.x, m.y, m.r * 3, 0, Math.PI * 2); ctx.fill();
      }
      requestAnimationFrame(frame);
    }
    resize();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", function(){
      if (document.hidden) running = false; else if (!running) { running = true; requestAnimationFrame(frame); }
    });
    requestAnimationFrame(frame);
  }

  // ---- Tilt + specular sheen on cover and door cards (desktop pointers) ----
  var tiltTargets = [];
  var cover = document.querySelector(".cover-frame");
  if (cover) tiltTargets.push(cover);
  document.querySelectorAll(".puzzle-item").forEach(function(el){ tiltTargets.push(el); });
  tiltTargets.forEach(function(el){
    var sheen = document.createElement("span");
    sheen.className = "tilt-sheen"; sheen.setAttribute("aria-hidden", "true");
    el.appendChild(sheen);
    if (!finePointer || reduce) return;
    var mover = el === cover ? el.querySelector("img") : el;
    el.addEventListener("pointermove", function(e){
      var r = el.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      var amp = el === cover ? 7 : 9;
      mover.style.setProperty("--ry", ((px - .5) * amp).toFixed(2) + "deg");
      mover.style.setProperty("--rx", ((.5 - py) * amp * 0.8).toFixed(2) + "deg");
      el.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
      el.style.setProperty("--my", (py * 100).toFixed(1) + "%");
      el.classList.add("is-tilting");
    });
    el.addEventListener("pointerleave", function(){
      mover.style.setProperty("--rx", "0deg"); mover.style.setProperty("--ry", "0deg");
      el.classList.remove("is-tilting");
    });
  });

  // ---- Scroll reveals ----
  if (!reduce && "IntersectionObserver" in window) {
    var items = [];
    var sel = ".hero > div, .desk > div, .desk > aside, .dark-band h2, .dark-band .cols > div, .dark-band .pull, .chapter-strip figure, #game .wrap > *, .puzzle-item, .two-col > div, .press-card, .review-band, .author-note";
    document.querySelectorAll(sel).forEach(function(el){
      if (el.closest(".reveal")) return;
      el.classList.add("reveal");
      items.push(el);
    });
    document.querySelectorAll(".puzzle-grid, .chapter-strip").forEach(function(group){
      Array.prototype.forEach.call(group.children, function(c, i){ c.style.setProperty("--rd", (i * 0.08).toFixed(2) + "s"); });
    });
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function(el){ io.observe(el); });
    // Safety: anything still hidden after 6s becomes visible.
    setTimeout(function(){ items.forEach(function(el){ el.classList.add("is-in"); }); }, 6000);
  }

  // ---- FAQ glide open/close ----
  document.querySelectorAll("details.faq").forEach(function(d){
    var summary = d.querySelector("summary");
    var body = d.querySelector("p");
    if (!summary || !body) return;
    var wrapEl = document.createElement("div");
    wrapEl.className = "faq-body";
    body.parentNode.insertBefore(wrapEl, body);
    wrapEl.appendChild(body);
    if (reduce || !wrapEl.animate) return;
    var anim = null;
    summary.addEventListener("click", function(e){
      e.preventDefault();
      if (anim) anim.cancel();
      if (d.open) {
        var h = wrapEl.offsetHeight;
        anim = wrapEl.animate([{ height: h + "px", opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 280, easing: "cubic-bezier(.2,.7,.2,1)" });
        anim.onfinish = function(){ d.open = false; anim = null; };
      } else {
        d.open = true;
        var h2 = wrapEl.offsetHeight;
        anim = wrapEl.animate([{ height: "0px", opacity: 0 }, { height: h2 + "px", opacity: 1 }], { duration: 320, easing: "cubic-bezier(.2,.7,.2,1)" });
        anim.onfinish = function(){ anim = null; };
      }
    });
  });
})();
