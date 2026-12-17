/* Quavium AI — site interactions. No dependencies. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const mq = matchMedia("(prefers-reduced-motion: reduce)");
  let reduce = mq.matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- year, clock ---------- */
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
  const clock = $("[data-clock]");
  if (clock) {
    const fmt = new Intl.DateTimeFormat("en-CA", { hour: "numeric", minute: "2-digit", timeZone: "America/Vancouver" });
    const tick = () => (clock.textContent = fmt.format(new Date()).replace(/\s?([ap])\.?m\.?/i, (m, p) => " " + p.toUpperCase() + "M"));
    tick(); setInterval(tick, 15000);
  }

  /* ---------- nav: stuck state, mobile sheet, active link, progress ---------- */
  const nav = $(".nav"), bar = $(".progress span"), burger = $("[data-burger]");
  const onScroll = () => {
    nav && nav.classList.toggle("is-stuck", scrollY > 30);
    if (!bar) return;
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  burger && burger.addEventListener("click", () => {
    const open = !nav.classList.contains("is-open");
    nav.classList.toggle("is-open", open); burger.setAttribute("aria-expanded", open);
  });
  $$(".nav__sheet a").forEach((a) => a.addEventListener("click", () => { nav.classList.remove("is-open"); burger.setAttribute("aria-expanded", "false"); }));
  const links = $$(".nav__links a");
  const secObs = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  links.forEach((a) => { const h = a.getAttribute("href"); const s = h && h[0] === "#" && h.length > 1 ? $(h) : null; s && secObs.observe(s); });

  /* ---------- reveals ---------- */
  requestAnimationFrame(() => { const h = $(".hero"); h && h.classList.add("is-in"); });
  const revObs = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); revObs.unobserve(e.target); } }), { threshold: 0.2 });
  $$(".why__item").forEach((el) => revObs.observe(el));

  /* ---------- statement: words light up as you scroll ---------- */
  const st = $("[data-words]");
  if (st) {
    const all = st.textContent.trim().split(/\s+/);
    const from = all.length - (st.dataset.hl || "").trim().split(/\s+/).filter(Boolean).length;
    st.innerHTML = all.map((w, i) => `<span class="w${i >= from ? " hl" : ""}">${w}</span>`).join(" ");
    const words = $$(".w", st);
    const upd = () => {
      const r = st.getBoundingClientRect();
      const p = clamp((innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.3), 0, 1);
      const n = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle("on", reduce || i < n));
    };
    addEventListener("scroll", upd, { passive: true }); upd();
  }

  /* ---------- ladder: sticky scroll picks the rung ---------- */
  const ladder = $("#ladder");
  if (ladder) {
    const rungs = $$(".rung", ladder);
    const nameEl = $("[data-rung-name]"), whenEl = $("[data-when]");
    const M = [
      { acc: 52, cost: 68, lat: 50, own: 18, when: "The task is common, the volume is modest, and a general model already gets it mostly right." },
      { acc: 74, cost: 86, lat: 78, own: 42, when: "The work takes several steps, needs to look things up or use your tools, and a person should approve the result." },
      { acc: 93, cost: 22, lat: 18, own: 96, when: "The task is narrow and high-volume, and you need more accuracy, lower cost or faster answers than any general model gives." },
    ];
    const good = { acc: (v) => v >= 85, own: (v) => v >= 80, cost: (v) => v <= 35, lat: (v) => v <= 35 };
    let cur = -1;
    const set = (i) => {
      if (i === cur) return; cur = i;
      rungs.forEach((r, j) => r.classList.toggle("is-on", j === i));
      nameEl.textContent = $(".rung__t", rungs[i]).textContent;
      whenEl.textContent = M[i].when;
      $$(".meter", ladder).forEach((m) => {
        const k = m.dataset.m, v = M[i][k];
        m.style.setProperty("--v", v + "%"); m.dataset.good = good[k](v);
      });
    };
    const sticky = () => getComputedStyle($(".ladder__sticky", ladder)).position === "sticky";
    const upd = () => {
      if (!sticky()) return;
      const r = ladder.getBoundingClientRect();
      const p = clamp(-r.top / (r.height - innerHeight), 0, 0.999);
      set(Math.floor(p * M.length));
    };
    rungs.forEach((r, i) => $("button", r).addEventListener("click", () => {
      if (sticky()) {
        const top = ladder.offsetTop + (ladder.offsetHeight - innerHeight) * ((i + 0.5) / M.length);
        scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
      } else set(i);
    }));
    set(0);
    addEventListener("scroll", upd, { passive: true }); addEventListener("resize", upd); upd();
  }

  /* ---------- services accordion ---------- */
  const svcRows = $$(".svc__row");
  const openSvc = (row, open) => { row.classList.toggle("is-open", open); $(".svc__top", row).setAttribute("aria-expanded", open); };
  svcRows.forEach((row) => $(".svc__top", row).addEventListener("click", () => {
    const open = !row.classList.contains("is-open");
    svcRows.forEach((r) => openSvc(r, false)); openSvc(row, open);
  }));
  svcRows[0] && openSvc(svcRows[0], true);

  /* ---------- process line ---------- */
  const steps = $("[data-steps]");
  if (steps) {
    const items = $$(".step", steps), line = $(".steps__line span", steps);
    const upd = () => {
      const r = steps.getBoundingClientRect();
      const p = reduce ? 1 : clamp((innerHeight * 0.8 - r.top) / (r.height + innerHeight * 0.1), 0, 1);
      line.style.transform = `scaleX(${p})`;
      items.forEach((it, i) => it.classList.toggle("is-lit", p >= (i + 0.35) / items.length));
    };
    addEventListener("scroll", upd, { passive: true }); upd();
  }

  /* ---------- fields: one lights at a time ---------- */
  const fields = $$("[data-fields] span");
  if (fields.length) {
    let f = 0;
    const step = () => { if (paused) return; fields.forEach((s, i) => s.classList.toggle("is-on", i === f)); f = (f + 1) % fields.length; };
    setInterval(step, 1100);
  }

  /* ---------- proof: training runs, played in order ---------- */
  const rv = $("[data-runs-video]"), runBtns = $$("[data-run]"), runTag = $("[data-run-tag]");
  if (rv && runBtns.length) {
    let ri = 0, started = false, inView = false;
    const pick = (i, play) => {
      ri = i;
      runBtns.forEach((b, k) => { b.classList.toggle("is-on", k === i); b.setAttribute("aria-pressed", k === i); });
      if (runTag) runTag.textContent = runBtns[i].dataset.tag;
      rv.poster = runBtns[i].dataset.poster; rv.src = runBtns[i].dataset.run;
      rv.loop = i === runBtns.length - 1; started = true;
      if (play === "force" || (play && !reduce && !paused)) rv.play().catch(() => {});
    };
    rv.addEventListener("ended", () => { if (ri < runBtns.length - 1) pick(ri + 1, inView); });
    runBtns.forEach((b, i) => b.addEventListener("click", () => pick(i, "force")));
    new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      if (inView) { if (!started) pick(0, true); else if (!reduce && !paused) rv.play().catch(() => {}); }
      else rv.pause();
    }, { threshold: 0.25 }).observe(rv);
  }

  /* ---------- lazy video ---------- */
  $$("[data-lazy-video]").forEach((v) => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        const s = $("source", v);
        if (s && !s.src) { s.src = s.dataset.src; v.load(); }
        if (!reduce && !paused) v.play().catch(() => {});
      } else v.pause();
    }, { threshold: 0.25 });
    obs.observe(v);
  });

  /* ---------- magnetic buttons ---------- */
  if (!reduce && matchMedia("(pointer: fine)").matches) {
    $$(".magnetic").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.16}px, ${(e.clientY - r.top - r.height / 2) * 0.28}px)`;
      });
      b.addEventListener("pointerleave", () => (b.style.transform = ""));
    });
  }

  /* ---------- pause animations ---------- */
  let paused = reduce;
  const motionBtn = $("[data-motion]");
  const setPaused = (p) => {
    paused = p; document.documentElement.classList.toggle("no-motion", p);
    if (motionBtn) { motionBtn.setAttribute("aria-pressed", p); motionBtn.textContent = p ? "Play animations" : "Pause animations"; }
    $$("video").forEach((v) => (p ? v.pause() : null));
    sim && sim.setPaused(p);
  };
  motionBtn && motionBtn.addEventListener("click", () => setPaused(!paused));

  /* =====================================================================
     HERO SIMULATION
     A population of tiny neural-network drivers learns a circuit by
     neuroevolution: each car sees the track through 5 distance sensors,
     steers and throttles, and is scored on how far it gets. The best
     survive and mutate. Nothing here is scripted: they really learn.
     ===================================================================== */
  const sim = (() => {
    const cv = $("[data-sim]");
    if (!cv) return null;
    const ctx = cv.getContext("2d");
    const hud = Object.fromEntries($$("[data-hud]").map((el) => [el.dataset.hud, el]));
    const TW = 1.6, TH = 0.9, W = 0.05;              // track space and half-width
    const CP = [[0.22,0.72],[0.15,0.45],[0.27,0.2],[0.52,0.13],[0.68,0.28],[0.84,0.2],[1.12,0.12],[1.38,0.2],[1.47,0.44],[1.34,0.67],[1.1,0.6],[0.92,0.72],[0.68,0.83],[0.42,0.84]];

    // centreline: closed Catmull-Rom, resampled to equal arc length
    const dense = [];
    for (let i = 0; i < CP.length; i++) {
      const p0 = CP[(i - 1 + CP.length) % CP.length], p1 = CP[i], p2 = CP[(i + 1) % CP.length], p3 = CP[(i + 2) % CP.length];
      for (let t = 0; t < 1; t += 1 / 60) {
        const t2 = t * t, t3 = t2 * t;
        dense.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)));
      }
    }
    const cum = [0];
    for (let i = 1; i <= dense.length; i++) { const a = dense[i - 1], b = dense[i % dense.length]; cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
    const LEN = cum[cum.length - 1], N = 480, C = [];
    for (let i = 0, j = 0; i < N; i++) {
      const d = (i / N) * LEN; while (cum[j + 1] < d) j++;
      const a = dense[j], b = dense[(j + 1) % dense.length], f = (d - cum[j]) / (cum[j + 1] - cum[j] || 1);
      C.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
    }

    // distance field over track space: distance to centreline + nearest index
    const GX = 240, GY = 135, cs = TW / GX, DF = new Float32Array(GX * GY), DI = new Uint16Array(GX * GY);
    for (let gy = 0; gy < GY; gy++) for (let gx = 0; gx < GX; gx++) {
      const x = (gx + 0.5) * cs, y = (gy + 0.5) * cs; let best = 1e9, bi = 0;
      for (let i = 0; i < N; i++) { const dx = C[i][0] - x, dy = C[i][1] - y, d = dx * dx + dy * dy; if (d < best) { best = d; bi = i; } }
      DF[gy * GX + gx] = Math.sqrt(best); DI[gy * GX + gx] = bi;
    }
    const cell = (x, y) => { const gx = Math.floor(x / cs), gy = Math.floor(y / cs); return gx < 0 || gy < 0 || gx >= GX || gy >= GY ? -1 : gy * GX + gx; };
    const dist = (x, y) => { const c = cell(x, y); return c < 0 ? 1 : DF[c]; };

    // brain: 7 inputs -> 8 hidden (tanh) -> steer, throttle
    const NI = 7, NH = 8, NW = NI * NH + (NH + 1) * 2;
    const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    const randBrain = () => Float32Array.from({ length: NW }, () => gauss() * 0.9);
    const think = (w, inp, out) => {
      let s = 0, t = 0;
      for (let h = 0; h < NH; h++) {
        let a = 0; for (let i = 0; i < NI; i++) a += w[h * NI + i] * inp[i];
        a = Math.tanh(a); const o = NI * NH;
        s += w[o + h] * a; t += w[o + NH + 1 + h] * a;
      }
      s += w[NI * NH + NH]; t += w[NW - 1];
      out[0] = Math.tanh(s); out[1] = 1 / (1 + Math.exp(-t));
    };

    const P = 28, ELITE = 4, T_GEN = 26, DT = 1 / 60, VMAX = 0.5;
    const ANG = [-1.05, -0.5, 0, 0.5, 1.05];
    const start = { x: C[0][0], y: C[0][1], h: Math.atan2(C[2][1] - C[0][1], C[2][0] - C[0][0]) };
    let cars = [], gen = 1, t = 0, bestLap = null, liveLap = null, bestLine = null, bestFit = 0, genBest = 0, log = hud.log ? hud.log.textContent : "";
    const inp = new Float32Array(NI), out = new Float32Array(2);

    const spawn = (brains) => {
      cars = brains.map((b, i) => ({ b, x: start.x, y: start.y, h: start.h, v: 0.12, alive: true, prog: 0, last: 0, maxP: 0, stall: 0, lap: null, path: [], trail: [], champ: i === 0 && gen > 1, crash: null }));
      t = 0; genBest = 0;
    };
    const reset = () => { gen = 1; bestLap = null; liveLap = null; bestLine = null; bestFit = 0; spawn(Array.from({ length: P }, randBrain)); setLog("Random policies. Nobody has told them how to drive."); };

    const stepCar = (c) => {
      for (let k = 0; k < 5; k++) {
        const a = c.h + ANG[k], ca = Math.cos(a), sa = Math.sin(a); let d = 0;
        while (d < 0.3 && dist(c.x + ca * d, c.y + sa * d) < W) d += 0.012;
        inp[k] = d / 0.3;
      }
      inp[5] = c.v / VMAX; inp[6] = 1;
      think(c.b, inp, out);
      const target = 0.1 + out[1] * (VMAX - 0.1);
      c.v += (target - c.v) * 3 * DT;
      c.h += out[0] * 3.1 * DT;
      c.x += Math.cos(c.h) * c.v * DT; c.y += Math.sin(c.h) * c.v * DT;
      const ci = cell(c.x, c.y);
      if (ci < 0 || DF[ci] > W) { c.alive = false; c.crash = [c.x, c.y]; return; }
      let d = DI[ci] - c.last; if (d < -N / 2) d += N; if (d > N / 2) d -= N;
      c.prog += d; c.last = DI[ci];
      if (c.prog > c.maxP + 0.5) { c.maxP = c.prog; c.stall = 0; } else if ((c.stall += DT) > 1.6) c.alive = false;
      if (c.prog < -6) c.alive = false;
      if (c.lap === null && c.prog >= N) { c.lap = t; liveLap = Math.min(liveLap ?? 1e9, t); }
    };

    const endGen = () => {
      cars.forEach((c) => (c.fit = Math.max(0, c.maxP)));
      cars.sort((a, b) => b.fit - a.fit);
      const top = cars[0], laps = cars.filter((c) => c.lap !== null).map((c) => c.lap);
      if (top.fit >= bestFit) { bestFit = top.fit; bestLine = top.path.slice(); }
      const prevLap = bestLap;
      if (laps.length) bestLap = Math.min(bestLap ?? 1e9, ...laps);
      const pct = Math.round((top.fit / N) * 100);
      if (bestLap !== null && prevLap === null) setLog(`Gen ${gen}: first full lap, in ${bestLap.toFixed(1)}s. Survival solved, now it chases speed.`);
      else if (bestLap !== null && bestLap < prevLap - 0.05) setLog(`Gen ${gen}: new best lap, ${bestLap.toFixed(1)}s. Each generation keeps what worked.`);
      else if (bestLap !== null) setLog(`Gen ${gen}: ${laps.length} of ${P} cars finish a lap. The racing line is emerging.`);
      else if (pct >= 50) setLog(`Gen ${gen}: ${pct}% of a lap. It's learning to brake and turn.`);
      else if (gen === 1) setLog(`Gen 1: almost everyone crashes. The best ${ELITE} survive and mutate.`);
      else setLog(`Gen ${gen}: best car made ${pct}% of a lap. Keep the best, mutate the rest.`);
      const elite = cars.slice(0, ELITE).map((c) => c.b), parents = cars.slice(0, 10).map((c) => c.b);
      const sigma = bestLap !== null ? 0.12 : 0.3;
      const next = elite.slice();
      while (next.length < P) {
        const a = parents[(Math.random() ** 2 * parents.length) | 0], b = parents[(Math.random() ** 2 * parents.length) | 0];
        next.push(Float32Array.from(a, (w, i) => (Math.random() < 0.5 ? w : b[i]) + (Math.random() < 0.35 ? gauss() * sigma : 0)));
      }
      gen++; spawn(next);
    };

    const setLog = (s) => { log = s; if (hud.log) hud.log.textContent = s; };

    // ---------- drawing ----------
    let Wd = 0, Ht = 0, dpr = 1, sc = 1, ox = 0, oy = 0, bg = null;
    const X = (x) => ox + x * sc, Y = (y) => oy + y * sc;
    const resize = () => {
      const r = cv.getBoundingClientRect(); Wd = r.width; Ht = r.height; dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = Wd * dpr; cv.height = Ht * dpr;
      const mobile = Wd <= 860, hudH = $(".hud") ? $(".hud").offsetHeight : 0;
      let bx, by, bw, bh;
      if (mobile) { const note = $(".hero__note"), top = note ? note.getBoundingClientRect().bottom - r.top + 28 : Ht * 0.55; bx = 12; bw = Wd - 24; by = top; bh = Math.max(120, Ht - hudH - 44 - top); }
      else {
        // keep the track clear of the headline and copy, and above the HUD
        let tr = Wd * 0.4;
        $$(".hero__title .line > span, .hero__lede, .hero__cta .btn").forEach((el) => { tr = Math.max(tr, el.getBoundingClientRect().right - r.left); });
        const hud = $(".hud"), hudTop = hud ? hud.getBoundingClientRect().top - r.top : Ht;
        bx = tr + 24; bw = Wd - Math.max(24, (Wd - 1320) / 4) - bx; by = Math.max(96, Ht * 0.1);
        bh = Math.max(Ht * 0.42, hudTop - 20 - by);
      }
      sc = Math.min(bw / TW, bh / TH); ox = bx + (bw - TW * sc) / 2; oy = by + (bh - TH * sc) / 2;
      // static layer
      bg = document.createElement("canvas"); bg.width = cv.width; bg.height = cv.height;
      const g = bg.getContext("2d"); g.scale(dpr, dpr);
      g.fillStyle = "rgba(241,239,233,0.07)";
      for (let x = 12; x < Wd; x += 28) for (let y = 12; y < Ht; y += 28) g.fillRect(x, y, 1, 1);
      const loop = () => { g.beginPath(); C.forEach((p, i) => (i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1])))); g.closePath(); };
      g.lineJoin = "round"; g.lineCap = "round";
      loop(); g.strokeStyle = "rgba(241,239,233,0.28)"; g.lineWidth = 2 * W * sc + 2; g.stroke();
      loop(); g.strokeStyle = "#0c0d10"; g.lineWidth = 2 * W * sc; g.stroke();
      loop(); g.strokeStyle = "rgba(241,239,233,0.07)"; g.lineWidth = 1; g.setLineDash([4, 7]); g.stroke(); g.setLineDash([]);
      // start line + sector marks
      [[0, "START"], [N / 3, "S2"], [(2 * N) / 3, "S3"]].forEach(([i, lab], k) => {
        const p = C[i | 0], q = C[((i | 0) + 2) % N], a = Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2;
        g.strokeStyle = k ? "rgba(241,239,233,0.3)" : "#ff5a1f"; g.lineWidth = k ? 1 : 2;
        g.beginPath(); g.moveTo(X(p[0] + Math.cos(a) * W), Y(p[1] + Math.sin(a) * W)); g.lineTo(X(p[0] - Math.cos(a) * W), Y(p[1] - Math.sin(a) * W)); g.stroke();
        g.fillStyle = k ? "rgba(241,239,233,0.4)" : "#ff5a1f"; g.font = "500 10px 'JetBrains Mono', monospace";
        g.fillText(lab, X(p[0] + Math.cos(a) * (W + 0.025)) - 12, Y(p[1] + Math.sin(a) * (W + 0.025)) + 3);
      });
    };

    const draw = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
      if (bg) ctx.drawImage(bg, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.lineCap = "round"; ctx.lineJoin = "round";
      if (bestLine && bestLine.length > 2) {
        ctx.beginPath(); bestLine.forEach((p, i) => (i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1]))));
        ctx.strokeStyle = "rgba(255,90,31,0.32)"; ctx.lineWidth = 1.5; ctx.stroke();
      }
      for (const c of cars) {
        if (c.trail.length > 1) {
          ctx.beginPath(); c.trail.forEach((p, i) => (i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1]))));
          ctx.strokeStyle = c.champ ? "rgba(255,90,31,0.7)" : c.alive ? "rgba(124,196,255,0.35)" : "rgba(241,239,233,0.08)"; ctx.lineWidth = c.champ ? 2 : 1.2; ctx.stroke();
        }
        if (!c.alive) {
          if (c.crash) { const x = X(c.crash[0]), y = Y(c.crash[1]); ctx.strokeStyle = "rgba(255,90,31,0.35)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - 3, y - 3); ctx.lineTo(x + 3, y + 3); ctx.moveTo(x + 3, y - 3); ctx.lineTo(x - 3, y + 3); ctx.stroke(); }
          continue;
        }
        const x = X(c.x), y = Y(c.y), s = Math.max(4, sc * 0.016);
        ctx.save(); ctx.translate(x, y); ctx.rotate(c.h);
        if (c.champ) { ctx.shadowColor = "#ff5a1f"; ctx.shadowBlur = 14; }
        ctx.fillStyle = c.champ ? "#ff5a1f" : "#f1efe9";
        ctx.beginPath(); ctx.moveTo(s, 0); ctx.lineTo(-s * 0.8, s * 0.6); ctx.lineTo(-s * 0.5, 0); ctx.lineTo(-s * 0.8, -s * 0.6); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    };

    // ---------- loop ----------
    let running = false, visible = true, raf = 0, speed = 2, lastHud = 0, pausedSim = reduce, frame = 0;
    const tick = (now) => {
      raf = 0;
      if (!visible || pausedSim || document.hidden) { running = false; return; }
      for (let s = 0; s < speed; s++) {
        let alive = 0;
        for (const c of cars) if (c.alive) {
          stepCar(c); alive++;
          if (c.alive && (frame & 3) === 0) c.path.push([c.x, c.y]);
        }
        t += DT; frame++;
        if (!alive || t > T_GEN) { endGen(); break; }
      }
      for (const c of cars) if (c.alive) { c.trail.push([c.x, c.y]); if (c.trail.length > 26) c.trail.shift(); genBest = Math.max(genBest, c.maxP); }
      draw();
      if (now - lastHud > 180) {
        lastHud = now;
        if (hud.gen) hud.gen.textContent = String(gen).padStart(2, "0");
        if (hud.alive) hud.alive.textContent = `${cars.filter((c) => c.alive).length}/${P}`;
        if (hud.best) { const p = genBest / N; hud.best.textContent = p >= 1 ? `Lap ${Math.floor(p) + 1}` : `${Math.round(p * 100)}%`; }
        if (hud.lap) hud.lap.textContent = liveLap !== null ? `${liveLap.toFixed(1)}s` : "--";
      }
      raf = requestAnimationFrame(tick);
    };
    const go = () => { if (!running && !pausedSim) { running = true; raf = requestAnimationFrame(tick); } };

    resize(); reset(); draw();
    document.fonts && document.fonts.ready.then(() => { resize(); draw(); });
    if (reduce) setLog("Animation is paused because your device prefers reduced motion. Press Play animations at the bottom of the page to watch it learn.");
    let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { resize(); draw(); }, 150); });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) go(); }, { threshold: 0.05 }).observe(cv);
    document.addEventListener("visibilitychange", go);
    const sp = $("[data-sim-speed]"), rs = $("[data-sim-reset]");
    sp && sp.addEventListener("click", () => { speed = speed === 2 ? 8 : 2; sp.setAttribute("aria-pressed", speed === 8); });
    rs && rs.addEventListener("click", () => { reset(); draw(); go(); });
    go();
    return { setPaused: (p) => { pausedSim = p; if (!p) go(); } };
  })();
  setPaused(paused);
})();

/* ---------- Book a free consult: enquiry form in #contact ----------
   ENDPOINT: the Google Apps Script web app URL (ends in /exec) that appends each enquiry to a
   Google Sheet. Setup steps are in scripts/booking-sheet.gs. Field names (name, email, company,
   phone, interest, message) match the sheet's columns.
   SCHEDULER: optional booking link (Cal.com, Calendly). If set, the thank-you screen offers it. */
(() => {
  const BOOKING = { ENDPOINT: "https://script.google.com/macros/s/AKfycbxNNNMUVvoPrtxBpuynyxLYgFzRoYu3mjOHvbOGjoDYb7d7pGmWXeYQ_QqKLoKGpPwY/exec", EMAIL: "hello@quavium.com", SCHEDULER: "https://calendar.app.google/yBasuK3fWG56qXqf8" };
  const host = document.getElementById("book");
  if (!host) return;

  const opt = (list) => list.map((v) => `<option>${v}</option>`).join("");
  host.innerHTML = `
    <form class="book__form" novalidate>
      <div class="book__step" data-step="form">
        <div class="book__grid">
          <label><span>Name</span><input name="name" autocomplete="name" required /></label>
          <label><span>Work email</span><input name="email" type="email" autocomplete="email" required /></label>
          <label><span>Company</span><input name="company" autocomplete="organization" required /></label>
          <label><span>Phone <em>optional</em></span><input name="phone" type="tel" autocomplete="tel" /></label>
          <label class="book__wide"><span>What are you looking for?</span><select name="interest" required><option value="">Choose one</option>${opt(["Model training", "A custom model or tool", "My free automation", "An agentic workflow", "Data collection or cleaning", "Evaluation sets", "Hard tasks for an AI team", "Not sure yet"])}</select></label>
          <label class="book__wide"><span>What's slowing you down? A few words is fine.</span><textarea name="message" rows="4" required></textarea></label>
        </div>
        <label class="book__check"><input type="checkbox" name="consent" required /><span>I agree that Quavium AI may contact me about this enquiry, as described in the <a href="privacy.html" target="_blank" rel="noopener">privacy policy</a>.</span></label>
        <input type="text" name="_gotcha" class="book__hp" tabindex="-1" autocomplete="off" aria-hidden="true" />
        <p class="book__err" role="alert" hidden></p>
        <button type="submit" class="btn btn--accent btn--lg btn--block">Book my free consult <span class="btn__arrow">→</span></button>
      </div>
      <div class="book__step" data-step="done" hidden>
        <p class="eyebrow-sm">Request received</p>
        <h2>Thanks, <span class="serif" data-name>we'll be in touch.</span></h2>
        <p class="book__lede">We'll reply within one business day to set up a time.</p>
        <a class="btn btn--accent btn--lg" data-sched hidden target="_blank" rel="noopener">Pick a time now <span class="btn__arrow">→</span></a>
      </div>
    </form>`;

  const form = host.querySelector("form"), err = host.querySelector(".book__err");
  if (host.dataset.interest) { const sel = form.querySelector('select[name="interest"]'); if (sel) sel.value = host.dataset.interest; }
  const stepForm = host.querySelector('[data-step="form"]'), stepDone = host.querySelector('[data-step="done"]');
  form.addEventListener("input", (e) => e.target.classList.remove("invalid"));
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (form._gotcha.value) return;
    let bad = null;
    form.querySelectorAll("[required]").forEach((el) => {
      const v = el.type === "checkbox" ? el.checked : el.value.trim();
      const ok = v && (el.type !== "email" || /^\S+@\S+\.\S+$/.test(el.value));
      el.classList.toggle("invalid", !ok); if (!ok && !bad) bad = el;
    });
    if (bad) { err.textContent = "Please fill in the highlighted fields."; err.hidden = false; bad.focus(); return; }
    err.hidden = true;
    const fd = new FormData(form); fd.delete("_gotcha");
    const data = Object.fromEntries(fd.entries());
    data.consent = "yes"; data.page = location.href; data.submitted_at = new Date().toISOString();
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true; btn.firstChild.textContent = "Sending… ";
    try {
      if (!BOOKING.ENDPOINT) throw new Error("no endpoint");
      // Apps Script doesn't send CORS headers, so post as plain text without reading the reply.
      await fetch(BOOKING.ENDPOINT, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(data) });
      host.querySelector("[data-name]").textContent = `${data.name.trim().split(/\s+/)[0]}.`;
      const s = host.querySelector("[data-sched]");
      if (BOOKING.SCHEDULER) { s.href = BOOKING.SCHEDULER; s.hidden = false; host.querySelector(".book__lede").textContent = "Last step: pick a time for your free consult."; }
      stepForm.hidden = true; stepDone.hidden = false; form.reset();
    } catch (x) {
      err.textContent = `Something went wrong. Please try again, or email ${BOOKING.EMAIL}.`; err.hidden = false;
    } finally {
      btn.disabled = false; btn.firstChild.textContent = "Book my free consult ";
    }
  });
})();
