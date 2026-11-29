/* ==========================================================================
   SecureSphere Interactive Showcase Engine (Snapa-Inspired Smooth Motion)
   - Lenis silky inertial scroll loop
   - Contextual mouse halo, dot & cursor pills + 3D tilt stages
   - Scroll-reactive manifesto illumination
   - Characteristics sticky switcher & Control 01–03 phone showcase
   - Mobile uncropped fullscreen video fix (aspect-ratio: auto + contain)
   - Clickable 25-platform partner category filtering
   ========================================================================== */

(() => {
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ── 1. Lenis Smooth Inertial Scrolling ──────────────────────────────── */
  let lenis = null;
  if (!prefersReducedMotion && typeof window.Lenis === "function") {
    try {
      lenis = new window.Lenis({
        duration: 1.15,
        easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 0.95,
      });
      const rafLenis = time => {
        lenis.raf(time);
        requestAnimationFrame(rafLenis);
      };
      requestAnimationFrame(rafLenis);
    } catch {
      lenis = null;
    }
  }

  /* Smooth anchor jumps compatible with Lenis */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", e => {
      const id = anchor.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (!target) return;
      if (lenis) {
        e.preventDefault();
        lenis.scrollTo(target, { offset: -72 });
      }
    });
  });

  /* ── 2. Announcement Bar Dismiss ──────────────────────────────────────── */
  const annBar = document.getElementById("announcementBar");
  const annClose = document.getElementById("announcementClose");
  annClose?.addEventListener("click", () => annBar?.classList.add("is-hidden"));

  /* ── 3. Smooth Mouse-Tracking Cursor Halo, Dot & Contextual Pill ──────── */
  const dot = document.getElementById("ssCursorDot");
  const halo = document.getElementById("ssCursorHalo");
  const pill = document.getElementById("ssCursorPill");

  const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2, visible: false };
  const smooth = { x: pointer.x, y: pointer.y, px: pointer.x, py: pointer.y };

  if (dot && halo && pill && window.matchMedia("(pointer: fine)").matches) {
    window.addEventListener(
      "pointermove",
      e => {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        if (!pointer.visible) {
          pointer.visible = true;
          smooth.x = e.clientX;
          smooth.y = e.clientY;
          smooth.px = e.clientX;
          smooth.py = e.clientY;
          dot.style.opacity = "1";
          halo.style.opacity = "1";
        }
      },
      { passive: true }
    );

    document.addEventListener("pointerleave", () => {
      pointer.visible = false;
      dot.style.opacity = "0";
      halo.style.opacity = "0";
      pill.classList.remove("is-visible");
    });

    document.querySelectorAll("[data-cursor]").forEach(el => {
      el.addEventListener("pointerenter", () => {
        const label = el.getAttribute("data-cursor");
        if (label) {
          pill.textContent = label;
          pill.classList.add("is-visible");
          halo.classList.add("is-active");
        }
      });
      el.addEventListener("pointerleave", () => {
        pill.classList.remove("is-visible");
        halo.classList.remove("is-active");
      });
    });

    const tickCursor = () => {
      smooth.x += (pointer.x - smooth.x) * 0.22;
      smooth.y += (pointer.y - smooth.y) * 0.22;
      smooth.px += (pointer.x - smooth.px) * 0.16;
      smooth.py += (pointer.y - smooth.py) * 0.16;

      dot.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0)`;
      halo.style.transform = `translate3d(${smooth.x}px, ${smooth.y}px, 0)`;
      pill.style.transform = `translate3d(${smooth.px + 18}px, ${smooth.py + 18}px, 0)`;

      requestAnimationFrame(tickCursor);
    };
    requestAnimationFrame(tickCursor);
  }

  /* ── 4. Interactive 3D Mouse Tilt + Spotlight ─────────────────────────── */
  if (!prefersReducedMotion && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".tilt-stage").forEach(stage => {
      stage.addEventListener("pointermove", e => {
        const rect = stage.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width;
        const relY = (e.clientY - rect.top) / rect.height;
        const rotY = (relX - 0.5) * 7;
        const rotX = (0.5 - relY) * 6;
        stage.style.transform = `perspective(1200px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-3px)`;
        stage.style.setProperty("--mx", `${(relX * 100).toFixed(1)}%`);
        stage.style.setProperty("--my", `${(relY * 100).toFixed(1)}%`);
      });
      stage.addEventListener("pointerleave", () => {
        stage.style.transform = "perspective(1200px) rotateX(0deg) rotateY(0deg) translateY(0px)";
      });
    });
  }

  /* ── 5. Hero Mouse-Reactive Micro-Particle Field ──────────────────────── */
  function initHeroParticles() {
    const canvas = document.getElementById("heroParticles");
    if (!canvas || prefersReducedMotion) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const palette = ["#DE2900", "#38BDF8", "#FBBF24", "#E2E8F0", "#60A5FA"];
    let w = 0;
    let h = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const count = 78;
    const particles = [];

    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        r: 1.6 + Math.random() * 2.4,
        color: palette[i % palette.length],
        alpha: 0.28 + Math.random() * 0.42,
      });
    }

    const mouse = { x: -9999, y: -9999, active: false };
    window.addEventListener(
      "pointermove",
      e => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
        mouse.active = mouse.y >= -60 && mouse.y <= h + 60;
      },
      { passive: true }
    );

    const draw = () => {
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (mouse.active) {
          const dx = mouse.x - p.x;
          const dy = mouse.y - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 220 && dist > 1) {
            const pull = (1 - dist / 220) * 0.04;
            p.vx += (dx / dist) * pull - (dy / dist) * pull * 0.35;
            p.vy += (dy / dist) * pull + (dx / dist) * pull * 0.35;
          }
        }
        p.vx *= 0.985;
        p.vy *= 0.985;
        p.x += p.vx + Math.sin(Date.now() * 0.0005 + i) * 0.12;
        p.y += p.vy + Math.cos(Date.now() * 0.0004 + i) * 0.1;

        if (p.x < -20) p.x = w + 20;
        if (p.x > w + 20) p.x = -20;
        if (p.y < -20) p.y = h + 20;
        if (p.y > h + 20) p.y = -20;

        if (mouse.active) {
          const md = Math.hypot(mouse.x - p.x, mouse.y - p.y);
          if (md < 160) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(222, 41, 0, ${((1 - md / 160) * 0.24).toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }
  initHeroParticles();

  /* ── 6. Radiating Orbital Particle Field (Download Stage) ─────────────── */
  function initDownloadParticles() {
    const canvas = document.getElementById("downloadParticles");
    if (!canvas || prefersReducedMotion) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rays = [];

    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    for (let i = 0; i < 160; i++) {
      rays.push({
        angle: Math.random() * Math.PI * 2,
        dist: 24 + Math.random() * 440,
        speed: 0.45 + Math.random() * 1.0,
        size: 1.1 + Math.random() * 2.0,
        hue: Math.random() > 0.45 ? "#DE2900" : "#38BDF8",
      });
    }

    let ox = 0;
    let oy = 0;
    let tx = 0;
    let ty = 0;

    canvas.parentElement.addEventListener(
      "pointermove",
      e => {
        const rect = canvas.getBoundingClientRect();
        tx = ((e.clientX - rect.left) / rect.width - 0.5) * 90;
        ty = ((e.clientY - rect.top) / rect.height - 0.5) * 60;
      },
      { passive: true }
    );

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ox += (tx - ox) * 0.08;
      oy += (ty - oy) * 0.08;
      const cx = w * 0.5 + ox;
      const cy = h * 0.5 + oy;
      const maxR = Math.hypot(w, h) * 0.56;

      for (const p of rays) {
        p.dist += p.speed;
        if (p.dist > maxR) {
          p.dist = 18 + Math.random() * 34;
          p.angle = Math.random() * Math.PI * 2;
        }
        const x = cx + Math.cos(p.angle) * p.dist;
        const y = cy + Math.sin(p.angle) * p.dist;
        const progress = p.dist / maxR;
        const alpha = Math.sin(progress * Math.PI) * 0.72;

        ctx.beginPath();
        ctx.arc(x, y, p.size * (0.65 + progress * 0.7), 0, Math.PI * 2);
        ctx.fillStyle = p.hue;
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }
  initDownloadParticles();

  /* ── 7. 16:9 Cinema Video Player + Non-Zoomed Fullscreen ──────────────── */
  const video = document.getElementById("showcaseVideo");
  const stage = document.getElementById("cinemaStage");
  const btnPlay = document.getElementById("btnPlayPause");
  const playIcon = document.getElementById("playPauseIcon");
  const playLabel = document.getElementById("playPauseLabel");
  const btnMute = document.getElementById("btnMuteToggle");
  const btnUnmutePrompt = document.getElementById("btnUnmutePrompt");
  const muteIcon = document.getElementById("muteIcon");
  const muteLabel = document.getElementById("muteLabel");
  const btnFs = document.getElementById("btnFullscreen");
  const progWrap = document.getElementById("cinemaProgressWrap");
  const progFill = document.getElementById("cinemaProgressFill");
  const timeEl = document.getElementById("cinemaTime");
  const chapterLabel = document.getElementById("cinemaChapterLabel");
  const chapterButtons = Array.from(document.querySelectorAll(".chapter-pill"));

  const CHAPTERS = [
    { start: 0.0, label: "01 · Welcome to SecureSphere" },
    { start: 20.85, label: "02 · Instant Private Rooms on the Website" },
    { start: 41.46, label: "03 · Web & Android Unified Sync" },
    { start: 59.79, label: "04 · Real-Time Team Chat Example" },
    { start: 79.32, label: "05 · Live Collaborative Whiteboard Example" },
    { start: 98.61, label: "06 · Live WebRTC Voice Channel Example" },
    { start: 117.92, label: "07 · Live 3D Ludo & Chess on the Website" },
    { start: 136.63, label: "08 · Live Gemini AI Room Intelligence Example" },
    { start: 155.61, label: "09 · Native Mobile Engineering" },
    { start: 176.1, label: "10 · Full-Stack Engine & Cloud Delivery" },
    { start: 195.92, label: "11 · Download Now" },
  ];

  const fmtTime = sec => {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${r < 10 ? "0" : ""}${r}`;
  };

  if (video) {
    const syncPlayUi = () => {
      const paused = video.paused;
      if (playIcon) playIcon.textContent = paused ? "▶" : "❚❚";
      if (playLabel) playLabel.textContent = paused ? "Play" : "Pause";
    };

    const syncMuteUi = () => {
      const muted = video.muted;
      if (muteIcon) muteIcon.textContent = muted ? "🔇" : "🔊";
      if (muteLabel) muteLabel.textContent = muted ? "Voice Off" : "Voice On";
      if (btnUnmutePrompt) btnUnmutePrompt.classList.toggle("is-hidden", !muted);
    };

    const togglePlay = () => {
      if (video.paused) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
      syncPlayUi();
    };

    btnPlay?.addEventListener("click", e => {
      e.stopPropagation();
      togglePlay();
    });

    stage?.addEventListener("click", e => {
      if (e.target.closest(".cinema-hud") || e.target.closest(".cinema-unmute-prompt")) return;
      togglePlay();
    });

    btnUnmutePrompt?.addEventListener("click", e => {
      e.stopPropagation();
      video.muted = false;
      if (video.paused) video.play().catch(() => {});
      syncMuteUi();
    });

    btnMute?.addEventListener("click", e => {
      e.stopPropagation();
      video.muted = !video.muted;
      if (!video.muted && video.paused) {
        video.play().catch(() => {});
      }
      syncMuteUi();
    });

    let fallbackFsActive = false;

    const syncFullscreenUi = () => {
      const activeEl = document.fullscreenElement || document.webkitFullscreenElement;
      const isNativeFs = Boolean(activeEl === stage || activeEl === video);
      if (isNativeFs) fallbackFsActive = false;
      const isFs = isNativeFs || fallbackFsActive;
      stage?.classList.toggle("is-fullscreen", isFs);
      document.documentElement.classList.toggle("is-video-fullscreen", fallbackFsActive);
      if (btnFs) {
        btnFs.innerHTML = isFs ? "&#x2922; Exit" : "&#x26F6; Fullscreen";
        btnFs.setAttribute("aria-label", isFs ? "Exit fullscreen" : "Fullscreen video");
      }
    };

    const setFallbackFs = active => {
      fallbackFsActive = active;
      if (active) {
        lenis?.stop?.();
      } else {
        lenis?.start?.();
      }
      syncFullscreenUi();
    };

    btnFs?.addEventListener("click", e => {
      e.stopPropagation();
      const activeEl = document.fullscreenElement || document.webkitFullscreenElement;
      if (activeEl) {
        (document.exitFullscreen || document.webkitExitFullscreen)?.call(document).catch?.(() => {});
        setFallbackFs(false);
        return;
      }
      if (fallbackFsActive) {
        setFallbackFs(false);
        return;
      }
      /* Some webviews never settle the requestFullscreen promise, so always check on a timer. */
      setTimeout(() => {
        const cur = document.fullscreenElement || document.webkitFullscreenElement;
        if (!cur && !fallbackFsActive) setFallbackFs(true);
      }, 350);
      try {
        if (stage?.requestFullscreen) {
          const p = stage.requestFullscreen();
          if (p && typeof p.catch === "function") p.catch(() => setFallbackFs(true));
        } else if (stage?.webkitRequestFullscreen) {
          stage.webkitRequestFullscreen();
        } else {
          setFallbackFs(true);
        }
      } catch {
        setFallbackFs(true);
      }
    });

    document.addEventListener("fullscreenchange", () => {
      if (!document.fullscreenElement && fallbackFsActive) {
        setFallbackFs(false);
      } else {
        syncFullscreenUi();
      }
    });
    document.addEventListener("webkitfullscreenchange", syncFullscreenUi);
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && fallbackFsActive) {
        setFallbackFs(false);
      }
    });

    progWrap?.addEventListener("click", e => {
      e.stopPropagation();
      const rect = progWrap.getBoundingClientRect();
      const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      if (video.duration) {
        video.currentTime = frac * video.duration;
      }
    });

    chapterButtons.forEach((btn, idx) => {
      btn.addEventListener("click", () => {
        const seekTo = Number(btn.getAttribute("data-seek") || 0);
        video.currentTime = seekTo;
        if (video.paused) video.play().catch(() => {});
        chapterButtons.forEach((b, i) => b.classList.toggle("is-active", i === idx));
        if (chapterLabel && CHAPTERS[idx]) chapterLabel.textContent = CHAPTERS[idx].label;
      });
    });

    video.addEventListener("timeupdate", () => {
      const cur = video.currentTime || 0;
      const dur = video.duration || 215.57;
      if (progFill) progFill.style.width = `${Math.min(100, (cur / dur) * 100)}%`;
      if (timeEl) timeEl.textContent = `${fmtTime(cur)} / ${fmtTime(dur)}`;

      let activeIdx = 0;
      for (let i = CHAPTERS.length - 1; i >= 0; i--) {
        if (cur >= CHAPTERS[i].start) {
          activeIdx = i;
          break;
        }
      }
      if (chapterLabel && CHAPTERS[activeIdx]) {
        chapterLabel.textContent = CHAPTERS[activeIdx].label;
      }
      chapterButtons.forEach((b, i) => b.classList.toggle("is-active", i === activeIdx));
    });

    video.addEventListener("play", syncPlayUi);
    video.addEventListener("pause", syncPlayUi);
    syncPlayUi();
    syncMuteUi();
  }

  /* ── 8. Scroll-Lit Manifesto Lines (Snapa About Behavior) ─────────────── */
  const manifestoLines = Array.from(document.querySelectorAll(".manifesto-line"));
  function updateManifestoScroll() {
    if (!manifestoLines.length) return;
    const mid = window.innerHeight * 0.62;
    manifestoLines.forEach((line, idx) => {
      const rect = line.getBoundingClientRect();
      const lit = rect.top <= mid - idx * 14;
      line.classList.toggle("is-lit", lit || idx === 0);
    });
  }
  window.addEventListener("scroll", updateManifestoScroll, { passive: true });
  updateManifestoScroll();

  /* ── 9. Characteristics Sticky Switcher ─────────────────────────────────── */
  const charRows = Array.from(document.querySelectorAll("#charRows .char-row"));
  const charSlides = Array.from(document.querySelectorAll("[data-char-slide]"));
  const setCharActive = idx => {
    charRows.forEach((row, i) => row.classList.toggle("is-active", i === idx));
    charSlides.forEach((slide, i) => slide.classList.toggle("is-active", i === idx));
  };
  charRows.forEach((row, idx) => {
    row.addEventListener("click", () => setCharActive(idx));
    row.addEventListener("pointerenter", () => setCharActive(idx));
  });

  /* ── 10. Control 01–03 Mobile Phone Mockup Switcher ───────────────────── */
  const stepCards = Array.from(document.querySelectorAll("[data-screen-card]"));
  const stepPills = Array.from(document.querySelectorAll("[data-screen-btn]"));
  const phoneImgs = Array.from(document.querySelectorAll("[data-screen-idx]"));

  const setScreenActive = idx => {
    stepCards.forEach((c, i) => c.classList.toggle("is-active", i === idx));
    stepPills.forEach((b, i) => {
      const active = i === idx;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", active ? "true" : "false");
    });
    phoneImgs.forEach((img, i) => img.classList.toggle("is-active", i === idx));
  };

  stepCards.forEach((card, idx) => card.addEventListener("click", () => setScreenActive(idx)));
  stepPills.forEach((btn, idx) => btn.addEventListener("click", () => setScreenActive(idx)));

  /* ── 11. Platform & Partners Category Filter ──────────────────────────── */
  const partnerFilters = Array.from(document.querySelectorAll("[data-partner-cat]"));
  const partnerCards = Array.from(document.querySelectorAll("#partnersGrid .partner-card"));

  partnerFilters.forEach(btn => {
    btn.addEventListener("click", () => {
      const cat = btn.getAttribute("data-partner-cat") || "all";
      partnerFilters.forEach(b => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
      });
      partnerCards.forEach(card => {
        const show = cat === "all" || card.getAttribute("data-cat") === cat;
        card.classList.toggle("is-hidden", !show);
        if (show) card.classList.add("is-in");
      });
    });
  });

  /* ── 12. Smooth Fade-In / Fade-Out Scroll Reveal (Every Time) ────────── */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const io = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          entry.target.classList.toggle("is-in", entry.isIntersecting);
        });
      },
      { threshold: 0.06, rootMargin: "-2% 0px -2% 0px" }
    );
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add("is-in"));
  }

  /* ── 12b. Cover Page Cursor-Tracking Brand Gradient + Typewriter ─────── */
  const brandWord = document.getElementById("heroBrandWord");
  const brandGrad = brandWord?.querySelector(".hero-brand-gradient");
  const heroSection = document.querySelector(".hero-section");
  if (brandGrad && heroSection && !prefersReducedMotion) {
    let gx = 160, gy = 48, tx = 160, ty = 48, pointerActive = false;
    const updateTarget = (clientX, clientY) => {
      const r = brandGrad.getBoundingClientRect();
      tx = clientX - r.left;
      ty = clientY - r.top;
    };
    heroSection.addEventListener("pointermove", e => {
      pointerActive = true;
      updateTarget(e.clientX, e.clientY);
    });
    heroSection.addEventListener("pointerleave", () => {
      pointerActive = false;
    });
    const stepGrad = t => {
      if (!pointerActive) {
        const r = brandGrad.getBoundingClientRect();
        tx = r.width * (0.5 + 0.34 * Math.sin(t * 0.0012));
        ty = r.height * (0.5 + 0.25 * Math.cos(t * 0.0015));
      }
      gx += (tx - gx) * 0.14;
      gy += (ty - gy) * 0.14;
      brandGrad.style.setProperty("--gx", gx.toFixed(1) + "px");
      brandGrad.style.setProperty("--gy", gy.toFixed(1) + "px");
      requestAnimationFrame(stepGrad);
    };
    requestAnimationFrame(stepGrad);
  }

  const twEl = document.getElementById("heroTypewriter");
  if (twEl && !prefersReducedMotion) {
    const phrases = [
      "One encrypted room for team chat, voice, whiteboard, games & Gemini AI",
      "Two-way native WebRTC voice calls powered by global Metered TURN relays",
      "Collaborative infinite vector whiteboard, 3D Ludo, Chess & Watch Party",
      "Standalone Android APK & synced real-time web workspace — free forever"
    ];
    let pIdx = 0;
    let cIdx = phrases[0].length;
    let deleting = true;
    const tickType = () => {
      const cur = phrases[pIdx];
      if (!deleting) {
        cIdx++;
        twEl.textContent = cur.slice(0, cIdx);
        if (cIdx >= cur.length) {
          deleting = true;
          setTimeout(tickType, 2200);
        } else {
          setTimeout(tickType, 34);
        }
      } else {
        cIdx--;
        twEl.textContent = cur.slice(0, Math.max(0, cIdx));
        if (cIdx <= 0) {
          deleting = false;
          pIdx = (pIdx + 1) % phrases.length;
          setTimeout(tickType, 260);
        } else {
          setTimeout(tickType, 18);
        }
      }
    };
    setTimeout(tickType, 1600);
  }
})();

/* ── 13. Jitter 3D Multi-Mode Showreel + Portfolio 3D Motion Engine ──────── */
(function portfolioAndJitter3DMotion() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // 13a. Stagger index for reveal elements
  document.querySelectorAll(".reveal").forEach(el => {
    const parent = el.parentElement;
    if (!parent) return;
    const sibs = Array.from(parent.children).filter(c => c.classList.contains("reveal"));
    el.style.setProperty("--i", String(Math.min(sibs.indexOf(el), 6)));
  });

  // 13b. Radial pill hover origin
  document.querySelectorAll(".pill").forEach(p => {
    const set = e => {
      const r = p.getBoundingClientRect();
      p.style.setProperty("--bx", (e.clientX - r.left) + "px");
      p.style.setProperty("--by", (e.clientY - r.top) + "px");
    };
    p.addEventListener("pointerenter", set);
    p.addEventListener("pointermove", set);
    p.addEventListener("pointerleave", set);
  });

  // 13c. 3D Perspective Card Tilt (.tilt-3d-card)
  if (!reduced) {
    document.querySelectorAll(".tilt-3d-card").forEach(card => {
      card.addEventListener("pointermove", e => {
        const r = card.getBoundingClientRect();
        const nx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
        const ny = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
        card.style.transform =
          "perspective(1100px) rotateX(" + (-ny * 10).toFixed(2) + "deg) rotateY(" + (nx * 12).toFixed(2) + "deg) translate3d(0, -3px, 6px)";
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }

  // 13d. Flourish velocity-spring dividers
  const flourishes = Array.from(document.querySelectorAll("[data-flourish]")).map(el => ({
    fill: el.querySelector(".fl-fill"),
    edge: el.querySelector(".fl-edge"),
    last: NaN
  }));
  const drawFlourish = (f, d) => {
    if (!f.fill || !f.edge || Math.abs(f.last - d) < 0.02) return;
    f.last = d;
    const base = 40;
    const ctrl = base - 2 * (14 + d);
    f.fill.setAttribute("d", "M0 64 L0 " + base + " Q720 " + ctrl + " 1440 " + base + " L1440 64 Z");
    f.edge.setAttribute("d", "M0 " + base + " Q720 " + ctrl + " 1440 " + base);
  };
  flourishes.forEach(f => drawFlourish(f, 0));

  // 13e. Interactive 3D Hero Rubik's Cube + Scroll-Docked Mini 3D Cube Navigator
  const heroCubeStage = document.getElementById("heroCubeStage");
  const heroCube = document.getElementById("heroCube");
  const miniCube = document.getElementById("miniCube");
  const dockedCubeNav = document.getElementById("dockedCubeNav");
  const dockedCubeLabel = document.getElementById("dockedCubeLabel");
  const sceneSections = Array.from(document.querySelectorAll("[data-scene-idx]"));

  let cubeRx = -18, cubeRy = 32, cubeVx = 0, cubeVy = 0.035;
  let cubeDragging = false, cubeLastX = 0, cubeLastY = 0;

  if (heroCubeStage && heroCube) {
    heroCubeStage.addEventListener("pointerdown", e => {
      cubeDragging = true;
      cubeLastX = e.clientX;
      cubeLastY = e.clientY;
      heroCubeStage.classList.add("is-dragging");
      try { heroCubeStage.setPointerCapture(e.pointerId); } catch (_) {}
    });
    heroCubeStage.addEventListener("pointermove", e => {
      if (!cubeDragging) return;
      const dx = e.clientX - cubeLastX;
      const dy = e.clientY - cubeLastY;
      cubeLastX = e.clientX;
      cubeLastY = e.clientY;
      cubeRy += dx * 0.55;
      cubeRx = clamp(cubeRx - dy * 0.45, -75, 75);
      cubeVy = dx * 0.04;
      cubeVx = -dy * 0.03;
    });
    const endCubeDrag = () => {
      cubeDragging = false;
      heroCubeStage.classList.remove("is-dragging");
    };
    heroCubeStage.addEventListener("pointerup", endCubeDrag);
    heroCubeStage.addEventListener("pointercancel", endCubeDrag);
  }

  const miniRotations = [
    "rotateX(-16deg) rotateY(22deg)",
    "rotateX(-14deg) rotateY(-90deg)",
    "rotateX(-14deg) rotateY(-180deg)",
    "rotateX(-14deg) rotateY(90deg)",
    "rotateX(-90deg) rotateY(18deg)",
    "rotateX(90deg) rotateY(-18deg)"
  ];
  let activeSceneIdx = 0;
  let accentTarget = [255, 59, 48];
  let accentCur = [255, 59, 48];

  const setSceneActive = idx => {
    activeSceneIdx = idx;
    const sec = sceneSections[idx];
    if (!sec) return;
    const lbl = sec.getAttribute("data-scene-label") || "01 · HERO";
    const rgbStr = sec.getAttribute("data-scene-accent") || "255, 59, 48";
    document.documentElement.style.setProperty("--scene-accent-rgb", rgbStr);
    const parts = rgbStr.split(",").map(s => Number(s.trim()) || 0);
    if (parts.length === 3) accentTarget = parts;
    if (dockedCubeLabel) dockedCubeLabel.textContent = lbl;
    if (miniCube) miniCube.style.transform = miniRotations[idx % miniRotations.length];
  };

  if ("IntersectionObserver" in window && sceneSections.length) {
    const sceneIo = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute("data-scene-idx") || 0);
            setSceneActive(idx);
          }
        });
      },
      { threshold: 0.35 }
    );
    sceneSections.forEach(s => sceneIo.observe(s));
  }

  dockedCubeNav?.addEventListener("click", () => {
    const nextIdx = (activeSceneIdx + 1) % Math.max(1, sceneSections.length);
    const targetSec = sceneSections[nextIdx];
    targetSec?.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  // 13f. Portfolio-Style 3D Coverflow Feature Deck (#coverflowStage)
  const cfStage = document.getElementById("coverflowStage");
  const cfCards = cfStage ? Array.from(cfStage.querySelectorAll(".cf-3d-card")) : [];
  const cfDots = Array.from(document.querySelectorAll("[data-cf-go]"));
  const cfPrev = document.getElementById("cfPrevBtn");
  const cfNext = document.getElementById("cfNextBtn");
  let cfActive = 0;

  const layoutCoverflow = () => {
    if (!cfStage || !cfCards.length) return;
    const w = cfStage.clientWidth;
    const spread = Math.min(255, Math.max(105, w * 0.23));
    cfCards.forEach((card, i) => {
      let d = i - cfActive;
      const abs = Math.abs(d);
      const tx = d * spread;
      const tz = -abs * 165;
      const ry = d * -26;
      const sc = d === 0 ? 1 : Math.max(0.76, 0.9 - abs * 0.08);
      card.style.transform =
        "translate3d(" + tx.toFixed(1) + "px, 0px, " + tz.toFixed(1) + "px) rotateY(" + ry.toFixed(1) + "deg) scale(" + sc.toFixed(3) + ")";
      card.style.zIndex = String(20 - abs * 4);
      card.style.opacity = abs > 2 ? "0" : (d === 0 ? "1" : String(Math.max(0.38, 0.78 - (abs - 1) * 0.25)));
      card.style.filter = d === 0 ? "none" : "brightness(" + Math.max(0.55, 0.8 - abs * 0.12).toFixed(2) + ")";
      card.classList.toggle("is-active", d === 0);
    });
    cfDots.forEach((btn, i) => {
      const act = i === cfActive;
      btn.classList.toggle("is-active", act);
      btn.setAttribute("aria-selected", act ? "true" : "false");
    });
  };

  const setCoverflowIndex = idx => {
    if (!cfCards.length) return;
    cfActive = (idx + cfCards.length) % cfCards.length;
    layoutCoverflow();
  };

  cfCards.forEach((card, i) => {
    card.addEventListener("click", () => {
      if (cfActive !== i) setCoverflowIndex(i);
    });
  });
  cfDots.forEach(btn => {
    btn.addEventListener("click", () => {
      setCoverflowIndex(Number(btn.getAttribute("data-cf-go") || 0));
    });
  });
  cfPrev?.addEventListener("click", () => setCoverflowIndex(cfActive - 1));
  cfNext?.addEventListener("click", () => setCoverflowIndex(cfActive + 1));

  if (cfStage) {
    let cfDrag = false, cfStartX = 0;
    cfStage.addEventListener("pointerdown", e => {
      if (e.target.closest("button")) return;
      cfDrag = true;
      cfStartX = e.clientX;
      cfStage.classList.add("is-dragging");
    });
    window.addEventListener("pointerup", e => {
      if (!cfDrag) return;
      cfDrag = false;
      cfStage.classList.remove("is-dragging");
      const dx = e.clientX - cfStartX;
      if (Math.abs(dx) > 42) {
        setCoverflowIndex(cfActive + (dx < 0 ? 1 : -1));
      }
    });
    window.addEventListener("resize", layoutCoverflow);
    layoutCoverflow();
  }

  // 13g. Jitter 3D Multi-Mode Showreel (#orbitStage: ring / stack / wave)
  const stage = document.getElementById("orbitStage");
  const cards = stage ? Array.from(stage.querySelectorAll(".orbit-card")) : [];
  const modeBtns = Array.from(document.querySelectorAll("[data-orbit-mode]"));
  let orbitMode = "ring";
  let rot = 0;
  let spin = 0;
  let leanX = 0, leanY = 0, leanTX = 0, leanTY = 0;
  let dragging = false, dragX = 0, dragT = 0;
  let orbitVisible = true;
  let lastModeManual = 0;

  const setOrbitMode = (m, manual = false) => {
    orbitMode = m;
    if (manual) lastModeManual = performance.now();
    modeBtns.forEach(b => {
      const act = b.getAttribute("data-orbit-mode") === m;
      b.classList.toggle("is-active", act);
      b.setAttribute("aria-selected", act ? "true" : "false");
    });
  };
  modeBtns.forEach(b => {
    b.addEventListener("click", () => setOrbitMode(b.getAttribute("data-orbit-mode") || "ring", true));
  });

  if (stage) {
    new IntersectionObserver(es => { orbitVisible = es[0].isIntersecting; }, { threshold: 0 }).observe(stage);
    stage.addEventListener("pointermove", e => {
      const r = stage.getBoundingClientRect();
      leanTX = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
      leanTY = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
      if (dragging) {
        const now = performance.now();
        const dx = e.clientX - dragX;
        const dt = Math.max(1, now - dragT);
        rot += dx * 0.0045;
        spin = (dx * 0.0045) / dt;
        dragX = e.clientX;
        dragT = now;
        lastModeManual = now;
      }
    });
    stage.addEventListener("pointerleave", () => { leanTX = 0; leanTY = 0; });
    stage.addEventListener("pointerdown", e => {
      dragging = true;
      dragX = e.clientX;
      dragT = performance.now();
      lastModeManual = dragT;
      stage.classList.add("is-dragging");
      try { stage.setPointerCapture(e.pointerId); } catch (_) {}
    });
    const end = () => { dragging = false; stage.classList.remove("is-dragging"); };
    stage.addEventListener("pointerup", end);
    stage.addEventListener("pointercancel", end);
  }

  // 13h. Persistent 3D Showroom Floor & Neon Turntable Canvas (#scene3dCanvas)
  const bgCanvas = document.getElementById("scene3dCanvas");
  const bgCtx = bgCanvas ? bgCanvas.getContext("2d") : null;
  let bgW = 0, bgH = 0;
  const resizeBg = () => {
    if (!bgCanvas) return;
    bgW = bgCanvas.width = window.innerWidth;
    bgH = bgCanvas.height = window.innerHeight;
  };
  resizeBg();
  window.addEventListener("resize", resizeBg);

  const BASE = reduced ? 0 : 0.00022;
  let lastT = performance.now();
  let lastY = window.scrollY;
  let fd = 0, fv = 0;

  const tick = now => {
    const dt = Math.min(48, now - lastT);
    lastT = now;
    const y = window.scrollY;
    const scrollV = ((y - lastY) / Math.max(1, dt)) * 1000;
    const scrollDelta = y - lastY;
    lastY = y;

    if (dockedCubeNav) {
      dockedCubeNav.classList.toggle("is-docked", y > 360);
    }

    // Smoothly interpolate scene accent RGB
    for (let k = 0; k < 3; k++) {
      accentCur[k] += (accentTarget[k] - accentCur[k]) * 0.06;
    }

    // 1. Update 3D Hero Rubik's Cube rotation
    if (heroCube && !reduced) {
      if (!cubeDragging) {
        cubeRy += (0.028 + cubeVy) * dt;
        cubeRx += cubeVx * dt;
        cubeVx *= 0.94;
        cubeVy *= 0.95;
        cubeRx += (-18 - cubeRx) * 0.02;
      }
      heroCube.style.transform = "rotateX(" + cubeRx.toFixed(2) + "deg) rotateY(" + cubeRy.toFixed(2) + "deg)";
    }

    // 2. Flourish velocity-spring deformation
    if (!reduced && flourishes.length) {
      const target = clamp(scrollV / 900, -1, 1) * 0.7 * 14;
      const s = dt / 1000;
      fv += (-140 * (fd - target) - 18 * fv) * s;
      fd += fv * s;
      flourishes.forEach(f => drawFlourish(f, fd));
    }

    // 3. Jitter 3D Multi-Mode Showreel cards
    if (stage && orbitVisible && cards.length) {
      if (!dragging) {
        rot += BASE * dt + spin * dt + scrollDelta * 0.0007;
        spin *= Math.pow(0.94, dt / 16);
        if (Math.abs(spin) < 0.000002) spin = 0;
      }
      leanX += (leanTX - leanX) * 0.07;
      leanY += (leanTY - leanY) * 0.07;
      const w = stage.clientWidth, h = stage.clientHeight;
      const cardW = cards[0] ? cards[0].offsetWidth : 140;
      const cardH = cards[0] ? cards[0].offsetHeight : 100;
      const Rx = Math.max(85, Math.min(w * 0.48 - cardW * 0.62, 520));
      const Ry = Math.max(44, Math.min(h * 0.42 - cardH * 0.56, 114));
      const n = cards.length;

      for (let i = 0; i < n; i++) {
        const el = cards[i];
        const th = rot + (i * Math.PI * 2) / n;
        const c = Math.cos(th), s = Math.sin(th);

        if (orbitMode === "ring") {
          // True 3D cylindrical/orbital showreel
          const x = c * Rx + leanX * s * 22;
          const yy = s * Ry + leanY * c * 12;
          const z = s * 140;
          const ry = -c * 24 + leanX * 14;
          const rx = -leanY * 12;
          const rz = c * -5;
          const sc = 0.8 + 0.28 * (s * 0.5 + 0.5);
          el.style.transform =
            "translate(-50%,-50%) translate3d(" +
            x.toFixed(1) + "px," + yy.toFixed(1) + "px," + z.toFixed(1) + "px) rotateX(" +
            rx.toFixed(1) + "deg) rotateY(" + ry.toFixed(1) + "deg) rotateZ(" + rz.toFixed(1) + "deg) scale(" + sc.toFixed(3) + ")";
          el.style.zIndex = String(Math.round(50 + s * 30));
          el.style.filter = s > -0.15 ? "none" : "brightness(" + (0.64 + 0.32 * (s + 1) * 0.5).toFixed(2) + ")";
        } else if (orbitMode === "stack") {
          // Jitter share-your-work 3D angled Z-pop cascade
          const rel = ((i - Math.floor((rot * 1.4) % n) + n) % n) - (n - 1) / 2;
          const spreadX = Math.min(Rx * 0.26, 95);
          const x = rel * spreadX + Math.sin(now * 0.002 + i) * 10 + leanX * 18;
          const yy = Math.cos(now * 0.0024 + i * 0.9) * (Ry * 0.48) + leanY * 14;
          const z = (n - Math.abs(rel) * 1.8) * 22;
          const rz = (i % 2 === 0 ? 1 : -1) * (4 + (i % 3) * 3.2) + leanX * 6;
          const ry = rel * -11 + leanX * 16;
          const rx = -leanY * 14;
          const sc = 1.04 - Math.abs(rel) * 0.055;
          el.style.transform =
            "translate(-50%,-50%) translate3d(" +
            x.toFixed(1) + "px," + yy.toFixed(1) + "px," + z.toFixed(1) + "px) rotateX(" +
            rx.toFixed(1) + "deg) rotateY(" + ry.toFixed(1) + "deg) rotateZ(" + rz.toFixed(1) + "deg) scale(" + sc.toFixed(3) + ")";
          el.style.zIndex = String(Math.round(60 - Math.abs(rel) * 8));
          el.style.filter = Math.abs(rel) < 1.6 ? "none" : "brightness(0.76)";
        } else {
          // Jitter orbit-social-media-showreel 3D horizontal filmstrip wave
          const norm = i - (n - 1) / 2;
          const stepX = (Rx * 2) / Math.max(1, n - 1);
          const x = norm * stepX;
          const wave = Math.sin(rot * 2.2 + i * 0.65);
          const yy = wave * (Ry * 0.58) + leanY * 12;
          const z = Math.cos(rot * 2.2 + i * 0.65) * 95;
          const ry = norm * -9 + leanX * 14;
          const rz = wave * 6;
          const sc = 0.88 + 0.16 * ((z + 95) / 190);
          el.style.transform =
            "translate(-50%,-50%) translate3d(" +
            x.toFixed(1) + "px," + yy.toFixed(1) + "px," + z.toFixed(1) + "px) rotateY(" +
            ry.toFixed(1) + "deg) rotateZ(" + rz.toFixed(1) + "deg) scale(" + sc.toFixed(3) + ")";
          el.style.zIndex = String(Math.round(50 + z * 0.3));
          el.style.filter = z > -20 ? "none" : "brightness(0.75)";
        }
      }
    }

    // 4. Render Persistent 3D Showroom Grid & Turntable Ring (#scene3dCanvas)
    if (bgCtx && bgW > 0 && bgH > 0) {
      bgCtx.clearRect(0, 0, bgW, bgH);
      const rC = Math.round(accentCur[0]);
      const gC = Math.round(accentCur[1]);
      const bC = Math.round(accentCur[2]);
      const horizonY = bgH * 0.56;
      const cx = bgW * 0.5;

      // Perspective floor radial lines
      bgCtx.strokeStyle = "rgba(" + rC + "," + gC + "," + bC + ",0.085)";
      bgCtx.lineWidth = 1;
      const numRays = 14;
      for (let i = -numRays; i <= numRays; i++) {
        const topX = cx + i * (bgW * 0.045);
        const botX = cx + i * (bgW * 0.22);
        bgCtx.beginPath();
        bgCtx.moveTo(topX, horizonY);
        bgCtx.lineTo(botX, bgH);
        bgCtx.stroke();
      }

      // Scrolling horizontal perspective floor lines
      const phase = ((y * 0.15 + now * 0.025) % 40) / 40;
      for (let j = 0; j < 9; j++) {
        const t = Math.pow((j + phase) / 9, 1.85);
        const py = horizonY + t * (bgH - horizonY);
        bgCtx.strokeStyle = "rgba(0, 229, 255," + (0.02 + t * 0.09).toFixed(3) + ")";
        bgCtx.beginPath();
        bgCtx.moveTo(0, py);
        bgCtx.lineTo(bgW, py);
        bgCtx.stroke();
      }

      // Showroom 3D Turntable Ellipse Ring
      const ringRx = Math.min(bgW * 0.36, 460);
      const ringRy = ringRx * 0.24;
      const ringY = bgH * 0.76;
      bgCtx.save();
      bgCtx.strokeStyle = "rgba(" + rC + "," + gC + "," + bC + ",0.22)";
      bgCtx.lineWidth = 1.6;
      bgCtx.beginPath();
      bgCtx.ellipse(cx, ringY, ringRx, ringRy, 0, 0, Math.PI * 2);
      bgCtx.stroke();

      // Orbiting neon node on showroom turntable
      const nodeAng = now * 0.0009 + y * 0.002;
      const nx = cx + Math.cos(nodeAng) * ringRx;
      const ny = ringY + Math.sin(nodeAng) * ringRy;
      bgCtx.fillStyle = "rgba(0, 229, 255, 0.85)";
      bgCtx.beginPath();
      bgCtx.arc(nx, ny, 3.2, 0, Math.PI * 2);
      bgCtx.fill();
      bgCtx.restore();
    }

    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})();
