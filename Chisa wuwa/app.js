(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) =>
    Array.from(root.querySelectorAll(selector));

  const ELEMENT_PALETTES = {
    havoc: {
      webglPrimary: [0.66, 0.48, 0.94, 0.36],
      webglSecondary: [0.82, 0.68, 0.98, 0.2],
      particles: [
        "rgba(167, 139, 250, 0.26)",
        "rgba(207, 169, 114, 0.2)",
        "rgba(244, 63, 94, 0.2)"
      ]
    },
    glacio: {
      webglPrimary: [0.32, 0.78, 0.98, 0.36],
      webglSecondary: [0.74, 0.93, 1.0, 0.2],
      particles: [
        "rgba(125, 211, 252, 0.28)",
        "rgba(224, 242, 254, 0.22)",
        "rgba(59, 130, 246, 0.2)"
      ]
    },
    fusion: {
      webglPrimary: [0.98, 0.52, 0.2, 0.38],
      webglSecondary: [0.99, 0.82, 0.52, 0.22],
      particles: [
        "rgba(251, 146, 60, 0.28)",
        "rgba(239, 68, 68, 0.22)",
        "rgba(253, 224, 71, 0.2)"
      ]
    },
    electro: {
      webglPrimary: [0.74, 0.42, 0.98, 0.38],
      webglSecondary: [0.91, 0.78, 1.0, 0.2],
      particles: [
        "rgba(192, 132, 252, 0.28)",
        "rgba(129, 140, 248, 0.22)",
        "rgba(244, 114, 182, 0.2)"
      ]
    },
    aero: {
      webglPrimary: [0.24, 0.86, 0.78, 0.36],
      webglSecondary: [0.68, 0.96, 0.92, 0.2],
      particles: [
        "rgba(94, 234, 212, 0.26)",
        "rgba(167, 243, 208, 0.2)",
        "rgba(207, 169, 114, 0.18)"
      ]
    },
    spectro: {
      webglPrimary: [0.96, 0.8, 0.24, 0.38],
      webglSecondary: [0.99, 0.93, 0.64, 0.22],
      particles: [
        "rgba(250, 204, 21, 0.26)",
        "rgba(254, 240, 138, 0.22)",
        "rgba(251, 146, 60, 0.18)"
      ]
    }
  };

  const userCfg = window.ARCHIVE_CONFIG || {};
  const cfg = {
    archiveNumber: userCfg.archiveNumber || "006",
    systemVersion: userCfg.systemVersion || "v6.0",
    element: (userCfg.element || "havoc").toLowerCase(),
    customPalette: userCfg.customPalette || null,
    performance: Object.assign(
      {
        tier: "auto",
        targetFpsHigh: 60,
        targetFpsBalanced: 30,
        maxDprHigh: 1.5,
        maxDprBalanced: 1.25,
        maxDprEco: 1.0
      },
      userCfg.performance || {}
    ),
    ui: Object.assign(
      {
        showElementSwitcher: true,
        enable3DTilt: true,
        enableSpotlight: true,
        enableFilmGrain: true
      },
      userCfg.ui || {}
    ),
    identity: Object.assign(
      {
        codeName: "ARCHIVE 006",
        kanjiTitle: "零六",
        kanjiWatermark: "六",
        roleLabel: "RESONATOR",
        statusText: "INTERFACE ONLINE",
        quoteEn: "ARCHIVE 006 // RESONATOR SIGNAL DETECTED",
        quoteJp: "静寂の奥に、新たな共鳴が目覚める。",
        captionLabel: "HAVOC KINETIC PORTRAIT",
        footerMode: "HAVOC MODE",
        footerStatus: "RESONANCE: ACTIVE",
        footerPill: "VOID SIGNAL",
        stampJp: "システム起動完了",
        syncValue: "99.4"
      },
      userCfg.identity || {}
    ),
    assets: Object.assign(
      {
        renderSrc: "./character-render.png",
        renderAlt: "Archive 006 character kinetic portrait",
        backdropSrc: "./stage-backdrop.jpg",
        audioSrc: "./theme-track.mp3",
        trackTitle: "Abyssal Frequency — Archive 006",
        trackArtist: "WHD Studio // Kinetic Audio",
        ogImage: "./stage-backdrop.jpg"
      },
      userCfg.assets || {}
    ),
    fx: Object.assign(
      {
        webglSphere: true,
        audioReactive: true,
        particleShape: "petal",
        particleCountDesktop: 24,
        particleCountLowPower: 10,
        baseSpinSpeed: 0.000095,
        bassSpinBoost: 0.00011
      },
      userCfg.fx || {}
    )
  };

  let activePalette = Object.assign(
    {},
    ELEMENT_PALETTES[cfg.element] || ELEMENT_PALETTES.havoc,
    cfg.customPalette || {}
  );

  // Adaptive Hardware & Battery Performance Tiering
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );
  const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
  const saveData = Boolean(
    navigator.connection && navigator.connection.saveData
  );
  const deviceMemory = Number(navigator.deviceMemory || 8);
  const hardwareCores = Number(navigator.hardwareConcurrency || 8);

  function resolveInitialPerfTier() {
    if (cfg.performance.tier !== "auto") return cfg.performance.tier;
    if (
      prefersReducedMotion.matches ||
      saveData ||
      deviceMemory <= 2 ||
      hardwareCores <= 2
    )
      return "eco";
    if (coarsePointer || deviceMemory <= 4 || hardwareCores <= 4)
      return "balanced";
    return "high";
  }

  function getFrameInterval(tier) {
    if (tier === "high") {
      return cfg.performance.targetFpsHigh >= 60
        ? 12
        : Math.floor(1000 / cfg.performance.targetFpsHigh);
    }
    return Math.max(28, Math.floor(1000 / cfg.performance.targetFpsBalanced));
  }

  let perfTier = resolveInitialPerfTier();
  let frameIntervalMs = getFrameInterval(perfTier);

  function applyPerfTier(nextTier) {
    perfTier = nextTier;
    document.body.dataset.perfTier = nextTier;
    frameIntervalMs = getFrameInterval(nextTier);
  }

  applyPerfTier(perfTier);

  // Dynamically downgrade to 'eco' if device is unplugged and below 20% battery
  if (cfg.performance.tier === "auto" && "getBattery" in navigator) {
    navigator
      .getBattery()
      .then((battery) => {
        const checkBattery = () => {
          if (!battery.charging && battery.level <= 0.2 && perfTier !== "eco") {
            applyPerfTier("eco");
          }
        };
        checkBattery();
        battery.addEventListener("levelchange", checkBattery, {
          passive: true
        });
        battery.addEventListener("chargingchange", checkBattery, {
          passive: true
        });
      })
      .catch(() => {});
  }

  // Hydrate DOM & CSS variables from manifest
  function hydrateManifest() {
    document.body.dataset.element = cfg.element;
    document.title = `${cfg.identity.codeName} // Kinetic Interface — ${cfg.systemVersion}`;

    if (cfg.customPalette) {
      const rootStyle = document.documentElement.style;
      if (cfg.customPalette.accent)
        rootStyle.setProperty("--accent", cfg.customPalette.accent);
      if (cfg.customPalette.accentBright)
        rootStyle.setProperty(
          "--accent-bright",
          cfg.customPalette.accentBright
        );
      if (cfg.customPalette.accentSoft)
        rootStyle.setProperty("--accent-soft", cfg.customPalette.accentSoft);
      if (cfg.customPalette.deep)
        rootStyle.setProperty("--deep", cfg.customPalette.deep);
      if (cfg.customPalette.gold)
        rootStyle.setProperty("--gold", cfg.customPalette.gold);
    }

    const bindMap = {
      archiveNumber: cfg.archiveNumber,
      systemVersion: cfg.systemVersion,
      elementUpper: cfg.element.toUpperCase(),
      codeName: cfg.identity.codeName,
      kanjiTitle: cfg.identity.kanjiTitle,
      kanjiWatermark: cfg.identity.kanjiWatermark,
      roleLabel: cfg.identity.roleLabel,
      statusText: cfg.identity.statusText,
      quoteEn: cfg.identity.quoteEn,
      quoteJp: cfg.identity.quoteJp,
      captionLabel: cfg.identity.captionLabel,
      footerMode: cfg.identity.footerMode,
      footerStatus: cfg.identity.footerStatus,
      footerPill: cfg.identity.footerPill,
      stampJp: cfg.identity.stampJp,
      syncValue: cfg.identity.syncValue,
      trackTitle: cfg.assets.trackTitle
    };

    $$("[data-bind]").forEach((el) => {
      const key = el.getAttribute("data-bind");
      if (key in bindMap) el.textContent = bindMap[key];
    });

    const switcherWrap = $(".element-switcher-wrap");
    const switcher = $("#element-switcher");
    if (switcherWrap && !cfg.ui.showElementSwitcher) {
      switcherWrap.style.display = "none";
    } else if (switcher) {
      $$(".el-chip", switcher).forEach((chip) => {
        const active = chip.dataset.el === cfg.element;
        chip.classList.toggle("is-active", active);
        chip.setAttribute("aria-pressed", String(active));
      });
    }

    if (!cfg.ui.enableSpotlight) $("#cursor-spotlight")?.remove();
    if (!cfg.ui.enableFilmGrain) $("#noise-overlay")?.remove();

    const img = $("#character-img");
    if (img) {
      img.src = cfg.assets.renderSrc;
      img.alt = cfg.assets.renderAlt;
    }

    const audioEl = $("#audio-element");
    if (audioEl && cfg.assets.audioSrc) {
      audioEl.src = cfg.assets.audioSrc;
    }

    if (cfg.assets.backdropSrc) {
      const probe = new Image();
      probe.decoding = "async";
      probe.onload = () => {
        document.documentElement.style.setProperty(
          "--stage-backdrop",
          `url("${cfg.assets.backdropSrc}")`
        );
      };
      probe.src = cfg.assets.backdropSrc;
    }
  }

  hydrateManifest();

  // Preloader lifecycle
  const preloader = $("#preloader");
  const preloaderProgress = $("#preloader-progress");
  const preloaderPercent = $("#preloader-percent");
  const preloaderStatus = $("#preloader-status");
  const preloaderSkip = $("#preloader-skip");
  const pageShell = $("#page-shell");
  let preloadFinished = false;
  let preloadTimer = 0;

  function finishPreloader() {
    if (preloadFinished) return;
    preloadFinished = true;
    if (preloadTimer) clearInterval(preloadTimer);
    if (preloaderProgress) preloaderProgress.style.width = "100%";
    if (preloaderPercent) preloaderPercent.textContent = "100%";
    if (preloaderStatus) preloaderStatus.textContent = "RESONANCE SYNCHRONIZED";
    document.body.classList.remove("is-loading");
    document.body.classList.add("is-loaded");
    if (pageShell) pageShell.setAttribute("aria-busy", "false");
    window.setTimeout(() => {
      if (preloader) preloader.classList.add("is-complete");
      window.setTimeout(() => preloader?.remove(), 850);
    }, 200);
  }

  function startPreloader() {
    if (!preloader) {
      document.body.classList.remove("is-loading");
      document.body.classList.add("is-loaded");
      return;
    }
    if (preloadTimer || preloadFinished) return;
    const reduced = prefersReducedMotion.matches;
    const start = performance.now();
    const minDuration = reduced ? 100 : perfTier === "eco" ? 500 : 950;
    let visualProgress = 0;

    const update = () => {
      const elapsed = performance.now() - start;
      const target = Math.min(94, (elapsed / minDuration) * 94);
      visualProgress = Math.max(visualProgress, target);
      if (preloaderProgress)
        preloaderProgress.style.width = `${visualProgress}%`;
      if (preloaderPercent)
        preloaderPercent.textContent =
          String(Math.floor(visualProgress)).padStart(2, "0") + "%";
      if (preloaderStatus && visualProgress > 32) {
        preloaderStatus.textContent = `CALIBRATING ${cfg.element.toUpperCase()} FIELD`;
      }
      if (elapsed >= minDuration) {
        clearInterval(preloadTimer);
        preloadTimer = 0;
        finishPreloader();
      }
    };
    preloadTimer = window.setInterval(update, 40);
    update();
  }

  preloaderSkip?.addEventListener("click", finishPreloader);
  window.addEventListener(
    "load",
    () => {
      const img = $("#character-img");
      if (img && !img.complete) {
        const safeFinish = window.setTimeout(finishPreloader, 1400);
        img.addEventListener(
          "load",
          () => {
            clearTimeout(safeFinish);
            finishPreloader();
          },
          { once: true }
        );
        img.addEventListener(
          "error",
          () => {
            clearTimeout(safeFinish);
            finishPreloader();
          },
          { once: true }
        );
      } else {
        startPreloader();
      }
    },
    { once: true }
  );
  window.setTimeout(() => {
    if (!preloadFinished) startPreloader();
  }, 1400);

  // Core DOM References
  const mainCanvas = $("#main-canvas");
  const spotlightEl = $("#cursor-spotlight");
  const charLayer = $("#character-layer");
  const characterImg = $("#character-img");
  const pulseBar = $("#pulse-bar");
  const ringOne = $("#ring-one");
  const eqBars = $$("#eq-visualizer span");
  const audio = $("#audio-element");
  const playBtn = $("#play-trigger");
  const playLabel = $("#play-label");
  const skipBackBtn = $("#skip-back");
  const skipFwdBtn = $("#skip-fwd");
  const muteBtn = $("#mute-trigger");
  const playerCard = $("#player-card");
  const reactivePill = $("#reactive-pill");
  const progressRange = $("#progress-range");
  const progressPercent = $("#progress-percent");
  const timeDisplay = $("#time-track");
  const volumeSlider = $("#vol-slider");
  const audioNote = $("#audio-note");
  const motionToggle = $("#motion-toggle");
  const motionLabel = $("#motion-label");
  const motionIcon = $(".motion-toggle__icon");
  const petalCanvas = $("#petals-canvas");
  const petalCtx = petalCanvas.getContext("2d", { alpha: true });

  let motionPaused = prefersReducedMotion.matches;
  let pageVisible = !document.hidden;
  let stageVisible = true;
  let pointerX = 0,
    pointerY = 0,
    smoothX = 0,
    smoothY = 0,
    particleDrift = 0;
  let spotX = 62,
    spotY = 42,
    targetSpotX = 62,
    targetSpotY = 42;
  let lastFrame = 0;
  let stageWidth = 1,
    stageHeight = 1,
    pixelRatio = 1;
  let rafId = 0;
  let webgl = null;

  const maxParticles =
    perfTier === "high"
      ? cfg.fx.particleCountDesktop
      : cfg.fx.particleCountLowPower;
  const disableEffects = prefersReducedMotion.matches || saveData;

  // Web Audio API DSP Analyser
  let audioCtx = null;
  let analyser = null;
  let freqData = null;
  let dspMode = "idle"; // 'idle' | 'live' | 'simulated'
  let smoothBass = 0;
  let smoothEnergy = 0;

  function initAudioAnalyser() {
    if (!cfg.fx.audioReactive || dspMode !== "idle") return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      dspMode = "simulated";
      if (reactivePill) reactivePill.textContent = "DSP SYNC";
      return;
    }
    try {
      audioCtx = new AudioContextClass();
      const source = audioCtx.createMediaElementSource(audio);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.8;
      source.connect(analyser);
      analyser.connect(audioCtx.destination);
      freqData = new Uint8Array(analyser.frequencyBinCount);
      dspMode = "live";
      if (reactivePill) reactivePill.textContent = "DSP LIVE";
    } catch {
      dspMode = "simulated";
      if (reactivePill) reactivePill.textContent = "DSP SYNC";
    }
  }

  function sampleAudioTelemetry(now) {
    if (audio.paused || !cfg.fx.audioReactive) {
      if (smoothBass > 0.001 || smoothEnergy > 0.001) {
        smoothBass *= 0.85;
        smoothEnergy *= 0.85;
      } else {
        smoothBass = 0;
        smoothEnergy = 0;
      }
      return;
    }

    let targetBass = 0;
    let targetEnergy = 0;

    if (dspMode === "live" && analyser && freqData) {
      analyser.getByteFrequencyData(freqData);
      let bassSum = 0;
      for (let i = 0; i < 6; i++) bassSum += freqData[i];
      targetBass = bassSum / (6 * 255);

      let totalSum = 0;
      for (let i = 0; i < freqData.length; i++) totalSum += freqData[i];
      targetEnergy = totalSum / (freqData.length * 255);

      for (let i = 0; i < eqBars.length; i++) {
        const binIndex = Math.min(
          freqData.length - 1,
          Math.floor((i / eqBars.length) * 36)
        );
        const val = Math.max(0.16, freqData[binIndex] / 255);
        eqBars[i].style.transform = `scaleY(${val.toFixed(2)})`;
      }
    } else {
      const beat = Math.max(0, Math.sin(now * 0.0065));
      targetBass = Math.pow(beat, 3) * 0.65;
      targetEnergy = 0.25 + beat * 0.35;
      for (let i = 0; i < eqBars.length; i++) {
        const wave = 0.2 + Math.abs(Math.sin(now * 0.007 + i * 0.55)) * 0.75;
        eqBars[i].style.transform = `scaleY(${wave.toFixed(2)})`;
      }
    }

    smoothBass += (targetBass - smoothBass) * 0.28;
    smoothEnergy += (targetEnergy - smoothEnergy) * 0.22;
  }

  // Shared Animation Frame Scheduler
  function requestFrame() {
    if (!rafId && pageVisible && stageVisible && !motionPaused)
      rafId = requestAnimationFrame(animate);
  }

  function cancelFrame() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
  }

  function setMotionPaused(paused) {
    motionPaused = paused;
    mainCanvas.classList.toggle("motion-paused", paused);
    motionToggle.setAttribute("aria-pressed", String(paused));
    motionToggle.setAttribute(
      "aria-label",
      paused ? "Resume ambient animations" : "Pause ambient animations"
    );
    motionIcon.textContent = paused ? "▶" : "Ⅱ";
    motionLabel.textContent = paused ? "Resume motion" : "Pause motion";
    if (paused) {
      cancelFrame();
      if (webgl) webgl.renderStatic();
    } else {
      requestFrame();
    }
  }

  motionToggle.addEventListener("click", () => setMotionPaused(!motionPaused));

  document.addEventListener("visibilitychange", () => {
    pageVisible = !document.hidden;
    if (!pageVisible) cancelFrame();
    else requestFrame();
  });

  const stageObserver =
    "IntersectionObserver" in window
      ? new IntersectionObserver(
          (entries) => {
            stageVisible = entries[0].isIntersecting;
            if (!stageVisible) cancelFrame();
            else requestFrame();
          },
          { threshold: 0.01 }
        )
      : null;
  if (stageObserver) stageObserver.observe(mainCanvas);

  prefersReducedMotion.addEventListener?.("change", (event) => {
    if (event.matches) setMotionPaused(true);
  });

  // Pointer & Touch Spotlight + Desktop Parallax / 3D Tilt
  if (!prefersReducedMotion.matches) {
    mainCanvas.addEventListener(
      "pointermove",
      (event) => {
        const rect = mainCanvas.getBoundingClientRect();
        const normX = (event.clientX - rect.left) / rect.width;
        const normY = (event.clientY - rect.top) / rect.height;
        targetSpotX = normX * 100;
        targetSpotY = normY * 100;

        if (event.pointerType === "mouse" && !coarsePointer) {
          pointerX = (normX - 0.5) * 2;
          pointerY = (normY - 0.5) * 2;
        }
      },
      { passive: true }
    );

    mainCanvas.addEventListener(
      "pointerdown",
      (event) => {
        const rect = mainCanvas.getBoundingClientRect();
        targetSpotX = ((event.clientX - rect.left) / rect.width) * 100;
        targetSpotY = ((event.clientY - rect.top) / rect.height) * 100;
      },
      { passive: true }
    );

    mainCanvas.addEventListener(
      "pointerleave",
      () => {
        pointerX = 0;
        pointerY = 0;
        targetSpotX = 62;
        targetSpotY = 42;
      },
      { passive: true }
    );
  }

  // Zero-Save/Restore Matrix-Transformed Canvas 2D Particle System
  function getMaxDpr() {
    if (perfTier === "eco") return cfg.performance.maxDprEco;
    if (perfTier === "balanced") return cfg.performance.maxDprBalanced;
    return cfg.performance.maxDprHigh;
  }

  function resizeStage() {
    const rect = mainCanvas.getBoundingClientRect();
    stageWidth = Math.max(1, rect.width);
    stageHeight = Math.max(1, rect.height);
    pixelRatio = Math.min(window.devicePixelRatio || 1, getMaxDpr());
    if (!particlesSeeded && rect.width > 1 && rect.height > 1) {
      particlesSeeded = true;
      particles.forEach((p) => p.reset(true));
    }
    petalCanvas.width = Math.round(stageWidth * pixelRatio);
    petalCanvas.height = Math.round(stageHeight * pixelRatio);
    petalCanvas.style.width = `${stageWidth}px`;
    petalCanvas.style.height = `${stageHeight}px`;
    if (webgl) webgl.resize();
    drawParticles(true);
  }

  class AmbientParticle {
    constructor(randomY = true) {
      this.reset(randomY);
    }
    reset(randomY = false) {
      this.x = Math.random() * stageWidth;
      this.y = randomY ? Math.random() * stageHeight : -14 - Math.random() * 35;
      this.size = 2.2 + Math.random() * 3.4;
      this.speedY = 0.35 + Math.random() * 0.62;
      this.speedX = -0.22 + Math.random() * 0.44;
      this.angle = Math.random() * Math.PI * 2;
      this.spin = -0.014 + Math.random() * 0.028;
      this.colorIndex = (Math.random() * activePalette.particles.length) | 0;
    }
    update(energyBoost = 0) {
      const mult = 1 + energyBoost * 1.45;
      this.y += this.speedY * mult;
      this.x +=
        this.speedX + Math.sin(this.y * 0.025) * 0.22 + particleDrift * 0.015;
      this.angle += this.spin * mult;
      if (this.y > stageHeight + 14) this.reset(false);
      if (this.x < -20) this.x = stageWidth + 10;
      else if (this.x > stageWidth + 20) this.x = -10;
    }
    draw(dpr) {
      const c = Math.cos(this.angle) * dpr;
      const s = Math.sin(this.angle) * dpr;
      petalCtx.setTransform(c, s, -s, c, this.x * dpr, this.y * dpr);
      petalCtx.beginPath();

      switch (cfg.fx.particleShape) {
        case "shard":
          petalCtx.moveTo(0, -this.size * 1.3);
          petalCtx.lineTo(this.size * 0.75, 0);
          petalCtx.lineTo(0, this.size * 1.3);
          petalCtx.lineTo(-this.size * 0.75, 0);
          petalCtx.closePath();
          break;
        case "spark":
          petalCtx.rect(-this.size * 1.4, -0.8, this.size * 2.8, 1.6);
          break;
        case "ember":
          petalCtx.arc(0, 0, this.size * 0.72, 0, Math.PI * 2);
          break;
        case "petal":
        default:
          petalCtx.ellipse(0, 0, this.size, this.size / 1.8, 0, 0, Math.PI * 2);
          break;
      }

      petalCtx.fill();
    }
  }

  let particlesSeeded = false;
  const particles = Array.from(
    { length: disableEffects ? 0 : maxParticles },
    () => new AmbientParticle(true)
  );

  function drawParticles(staticOnly = false) {
    petalCtx.setTransform(1, 0, 0, 1, 0, 0);
    petalCtx.clearRect(0, 0, petalCanvas.width, petalCanvas.height);
    if (!particles.length) return;

    const paletteLen = activePalette.particles.length;
    for (let cIdx = 0; cIdx < paletteLen; cIdx++) {
      petalCtx.fillStyle = activePalette.particles[cIdx];
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (p.colorIndex !== cIdx) continue;
        if (!staticOnly) p.update(smoothBass);
        p.draw(pixelRatio);
      }
    }
  }

  // Interactive Element Resonance Switcher
  const switcher = $("#element-switcher");
  if (switcher) {
    switcher.addEventListener("click", (event) => {
      const btn = event.target.closest(".el-chip");
      if (!btn || !btn.dataset.el) return;
      const nextEl = btn.dataset.el;
      if (!ELEMENT_PALETTES[nextEl]) return;

      cfg.element = nextEl;
      activePalette = ELEMENT_PALETTES[nextEl];
      document.body.dataset.element = nextEl;

      $$(".el-chip", switcher).forEach((c) => {
        const active = c === btn;
        c.classList.toggle("is-active", active);
        c.setAttribute("aria-pressed", String(active));
      });
      $$('[data-bind="elementUpper"]').forEach((el) => {
        el.textContent = nextEl.toUpperCase();
      });
      $$('[data-bind="footerMode"]').forEach((el) => {
        el.textContent = `${nextEl.toUpperCase()} MODE`;
      });
      $$('[data-bind="captionLabel"]').forEach((el) => {
        el.textContent = `${nextEl.toUpperCase()} KINETIC PORTRAIT`;
      });

      if (motionPaused) {
        drawParticles(true);
        if (webgl) webgl.renderStatic();
      }
    });
  }

  // Batched Raw WebGL (3 Draw Calls Total, Zero Per-Frame Allocations & Smooth Rotation)
  function initWebGL() {
    const canvas = $("#webgl-scene");
    if (!cfg.fx.webglSphere) {
      canvas.style.display = "none";
      return null;
    }
    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: perfTier === "high",
      powerPreference: "low-power",
      depth: false,
      stencil: false
    });
    if (!gl) {
      canvas.style.display = "none";
      return null;
    }

    const vertexSource = `
      attribute vec3 aPosition;
      uniform mat4 uMvp;
      uniform float uPointSize;
      void main() {
        gl_Position = uMvp * vec4(aPosition, 1.0);
        gl_PointSize = uPointSize;
      }
    `;
    const fragmentSource = `
      precision mediump float;
      uniform vec4 uColor;
      uniform float uIsPoint;
      void main() {
        if (uIsPoint > 0.5) {
          vec2 c = gl_PointCoord - vec2(0.5);
          float dist = dot(c, c) * 4.0;
          if (dist > 1.0) discard;
          float glow = pow(1.0 - dist, 1.6);
          gl_FragColor = vec4(uColor.rgb, uColor.a * glow);
        } else {
          gl_FragColor = uColor;
        }
      }
    `;

    function compile(type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    }

    // GPU resources live in one rebuildable function so a lost WebGL context can be restored
    let vertexShader, fragmentShader, program, buffer;
    let positionLocation,
      mvpLocation,
      colorLocation,
      pointSizeLocation,
      isPointLocation;

    function buildGpuResources() {
      vertexShader = compile(gl.VERTEX_SHADER, vertexSource);
      fragmentShader = compile(gl.FRAGMENT_SHADER, fragmentSource);
      if (!vertexShader || !fragmentShader) return false;

      program = gl.createProgram();
      gl.attachShader(program, vertexShader);
      gl.attachShader(program, fragmentShader);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;

      gl.useProgram(program);
      positionLocation = gl.getAttribLocation(program, "aPosition");
      mvpLocation = gl.getUniformLocation(program, "uMvp");
      colorLocation = gl.getUniformLocation(program, "uColor");
      pointSizeLocation = gl.getUniformLocation(program, "uPointSize");
      isPointLocation = gl.getUniformLocation(program, "uIsPoint");

      buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, vertexData, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(positionLocation);
      gl.vertexAttribPointer(positionLocation, 3, gl.FLOAT, false, 0, 0);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      gl.clearColor(0, 0, 0, 0);
      return true;
    }

    const vertices = [];
    const latitudeBands = 14;
    const longitudeBands = 24;

    const spherePoint = (lat, lon) => {
      const theta = (lat * Math.PI) / latitudeBands;
      const phi = (lon * 2 * Math.PI) / longitudeBands;
      const sinT = Math.sin(theta);
      return [sinT * Math.cos(phi), Math.cos(theta), sinT * Math.sin(phi)];
    };

    for (let lat = 1; lat < latitudeBands; lat++) {
      for (let lon = 0; lon < longitudeBands; lon++) {
        const p1 = spherePoint(lat, lon);
        const p2 = spherePoint(lat, lon + 1);
        vertices.push(p1[0], p1[1], p1[2], p2[0], p2[1], p2[2]);
      }
    }
    for (let lon = 0; lon < longitudeBands; lon++) {
      for (let lat = 0; lat < latitudeBands; lat++) {
        const p1 = spherePoint(lat, lon);
        const p2 = spherePoint(lat + 1, lon);
        vertices.push(p1[0], p1[1], p1[2], p2[0], p2[1], p2[2]);
      }
    }

    const sphereLineVertexCount = vertices.length / 3;

    // Outer inclined orbital ring
    const ringSegments = 72;
    for (let i = 0; i <= ringSegments; i++) {
      const a = (i / ringSegments) * Math.PI * 2;
      vertices.push(Math.cos(a) * 1.38, Math.sin(a) * 0.14, Math.sin(a) * 1.38);
    }

    const vertexData = new Float32Array(vertices);
    if (!buildGpuResources()) {
      canvas.style.display = "none";
      return null;
    }

    // Pre-allocated typed matrices for zero GC overhead per frame
    const projMat = new Float32Array(16);
    const transMat = new Float32Array([
      1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0.35, -0.03, -3.25, 1
    ]);
    const viewProjMat = new Float32Array(16);
    const mvpMat = new Float32Array(16);
    const tmpA = new Float32Array(16);
    const tmpB = new Float32Array(16);
    const rotYMat = new Float32Array(16);
    const rotXMat = new Float32Array(16);
    const rotZMat = new Float32Array(16);
    const sclMat = new Float32Array(16);

    function setPerspective(out, fov, aspect, near, far) {
      const f = 1 / Math.tan(fov / 2);
      const nf = 1 / (near - far);
      out.fill(0);
      out[0] = f / aspect;
      out[5] = f;
      out[10] = (far + near) * nf;
      out[11] = -1;
      out[14] = 2 * far * near * nf;
    }

    function mulMat(out, a, b) {
      for (let col = 0; col < 4; col++) {
        const c4 = col * 4;
        const b0 = b[c4],
          b1 = b[c4 + 1],
          b2 = b[c4 + 2],
          b3 = b[c4 + 3];
        out[c4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
        out[c4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
        out[c4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
        out[c4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
      }
    }

    function setRotationY(out, angle) {
      const c = Math.cos(angle),
        s = Math.sin(angle);
      out.fill(0);
      out[0] = c;
      out[2] = -s;
      out[5] = 1;
      out[8] = s;
      out[10] = c;
      out[12] = 0.3;
      out[15] = 1;
      return out;
    }

    function setRotationX(out, angle) {
      const c = Math.cos(angle),
        s = Math.sin(angle);
      out.fill(0);
      out[0] = 1;
      out[5] = c;
      out[6] = s;
      out[9] = -s;
      out[10] = c;
      out[15] = 1;
      return out;
    }

    function setRotationZ(out, angle) {
      const c = Math.cos(angle),
        s = Math.sin(angle);
      out.fill(0);
      out[0] = c;
      out[1] = s;
      out[4] = -s;
      out[5] = c;
      out[10] = 1;
      out[15] = 1;
      return out;
    }

    function setScale(out, s) {
      out.fill(0);
      out[0] = s;
      out[5] = s;
      out[10] = s;
      out[15] = 1;
      return out;
    }

    let spinAccum = 0;
    let currentSpinSpeed = cfg.fx.baseSpinSpeed;
    let prevRenderTime = 0;
    let contextLost = false;

    canvas.addEventListener(
      "webglcontextlost",
      (e) => {
        e.preventDefault();
        contextLost = true;
      },
      false
    );
    canvas.addEventListener(
      "webglcontextrestored",
      () => {
        contextLost = false;
        buildGpuResources();
        resize();
        requestFrame();
      },
      false
    );

    function render(time = 0) {
      if (contextLost) return;
      const dt = prevRenderTime ? Math.min(48, time - prevRenderTime) : 16;
      prevRenderTime = time;

      const w = canvas.width;
      const h = canvas.height;
      gl.viewport(0, 0, w, h);
      gl.clear(gl.COLOR_BUFFER_BIT);

      const aspect = Math.max(1, w) / Math.max(1, h);
      setPerspective(projMat, Math.PI / 3, aspect, 0.1, 100);
      mulMat(viewProjMat, projMat, transMat);

      // Smoothly damp angular velocity so bass hits glide instead of lurching
      const targetSpinSpeed =
        cfg.fx.baseSpinSpeed + smoothBass * cfg.fx.bassSpinBoost;
      currentSpinSpeed += (targetSpinSpeed - currentSpinSpeed) * 0.06;
      spinAccum += dt * currentSpinSpeed;

      const reactiveScale = 1 + smoothBass * 0.045;
      const tiltPitch =
        0.28 + Math.sin(spinAccum * 0.4) * 0.08 - smoothY * 0.012;
      const tiltYaw = spinAccum + smoothX * 0.015;

      mulMat(
        tmpA,
        setRotationY(rotYMat, tiltYaw),
        setRotationX(rotXMat, tiltPitch)
      );
      mulMat(tmpB, tmpA, setScale(sclMat, reactiveScale));
      mulMat(mvpMat, viewProjMat, tmpB);

      gl.uniformMatrix4fv(mvpLocation, false, mvpMat);
      gl.uniform1f(isPointLocation, 0.0);

      const [r1, g1, b1, a1] = activePalette.webglPrimary;
      const alphaBoost = Math.min(0.14, smoothBass * 0.16);

      // Draw Call 1: Airy wireframe sphere
      gl.uniform4f(colorLocation, r1, g1, b1, Math.min(0.62, a1 + alphaBoost));
      gl.drawArrays(gl.LINES, 0, sphereLineVertexCount);

      // Draw Call 2: Delicate vertex nodes
      gl.uniform1f(isPointLocation, 1.0);
      gl.uniform1f(pointSizeLocation, 2.0 + smoothBass * 1.8);
      gl.uniform4f(
        colorLocation,
        Math.min(1, r1 + 0.2),
        Math.min(1, g1 + 0.2),
        Math.min(1, b1 + 0.2),
        0.22 + smoothEnergy * 0.35
      );
      gl.drawArrays(gl.POINTS, 0, sphereLineVertexCount);

      // Draw Call 3: Gentle counter-rotating gold orbital ring
      mulMat(
        tmpA,
        setRotationZ(rotZMat, -0.42),
        setRotationY(rotYMat, -spinAccum * 0.85)
      );
      mulMat(tmpB, tmpA, setRotationX(rotXMat, 0.52));
      mulMat(tmpA, tmpB, setScale(sclMat, 1 + smoothBass * 0.035));
      mulMat(mvpMat, viewProjMat, tmpA);
      gl.uniformMatrix4fv(mvpLocation, false, mvpMat);
      gl.uniform1f(isPointLocation, 0.0);
      gl.uniform4f(colorLocation, 0.81, 0.66, 0.45, 0.28 + smoothBass * 0.16);
      gl.drawArrays(gl.LINE_STRIP, sphereLineVertexCount, ringSegments + 1);
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, getMaxDpr());
      const width = Math.max(1, Math.round(rect.width * dpr));
      const height = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
    }

    function destroy() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
    }

    return {
      resize,
      render: (time) => render(time),
      renderStatic: () => render(0),
      destroy
    };
  }

  webgl = disableEffects ? null : initWebGL();
  if (!webgl) $("#webgl-scene").style.display = "none";

  // Main Adaptive-FPS Kinetic Loop
  let lastCharTransform = "";
  let lastCanvasTransform = "";
  let lastSpotStr = "";

  function animate(now) {
    rafId = 0;
    if (!pageVisible || !stageVisible || motionPaused) return;

    if (now - lastFrame >= frameIntervalMs) {
      lastFrame = now;
      sampleAudioTelemetry(now);

      const targetX = pointerX * 12;
      const targetY = pointerY * 8;
      smoothX =
        Math.abs(targetX - smoothX) < 0.02
          ? targetX
          : smoothX + (targetX - smoothX) * 0.08;
      smoothY =
        Math.abs(targetY - smoothY) < 0.02
          ? targetY
          : smoothY + (targetY - smoothY) * 0.08;
      particleDrift += (-pointerX * 10 - particleDrift) * 0.04;
      spotX =
        Math.abs(targetSpotX - spotX) < 0.05
          ? targetSpotX
          : spotX + (targetSpotX - spotX) * 0.1;
      spotY =
        Math.abs(targetSpotY - spotY) < 0.05
          ? targetSpotY
          : spotY + (targetSpotY - spotY) * 0.1;

      if (spotlightEl && cfg.ui.enableSpotlight) {
        const spotKey = `${spotX.toFixed(1)},${spotY.toFixed(1)}`;
        if (spotKey !== lastSpotStr) {
          lastSpotStr = spotKey;
          spotlightEl.style.setProperty("--spot-x", `${spotX.toFixed(1)}%`);
          spotlightEl.style.setProperty("--spot-y", `${spotY.toFixed(1)}%`);
        }
      }

      if (!coarsePointer) {
        if (charLayer) {
          const nextCharTf = `translate3d(${smoothX.toFixed(2)}px, ${smoothY.toFixed(2)}px, 0)`;
          if (nextCharTf !== lastCharTransform) {
            lastCharTransform = nextCharTf;
            charLayer.style.transform = nextCharTf;
          }
        }
        if (cfg.ui.enable3DTilt && perfTier !== "eco") {
          const tiltY = ((smoothX / 12) * 1.5).toFixed(2);
          const tiltX = (-(smoothY / 8) * 1.2).toFixed(2);
          const nextCanvasTf =
            tiltX === "0.00" && tiltY === "0.00"
              ? "translateZ(0)"
              : `rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateZ(0)`;
          if (nextCanvasTf !== lastCanvasTransform) {
            lastCanvasTransform = nextCanvasTf;
            mainCanvas.style.transform = nextCanvasTf;
          }
        }
      }

      if (pulseBar && !audio.paused) {
        pulseBar.style.animation = "none";
        pulseBar.style.transform = `scaleX(${(0.35 + smoothEnergy * 0.95).toFixed(3)})`;
      } else if (pulseBar && pulseBar.style.animation === "none") {
        pulseBar.style.animation = "";
        pulseBar.style.transform = "";
      }

      if (ringOne && !audio.paused) {
        ringOne.style.opacity = (0.38 + smoothBass * 0.24).toFixed(3);
      }

      drawParticles(false);
      if (webgl) webgl.render(now);
    }
    requestFrame();
  }

  const resizeObserver =
    "ResizeObserver" in window ? new ResizeObserver(resizeStage) : null;
  if (resizeObserver) resizeObserver.observe(mainCanvas);
  window.addEventListener("resize", resizeStage, { passive: true });

  characterImg.addEventListener(
    "error",
    () => {
      characterImg.style.display = "none";
      mainCanvas.classList.add("character-asset-missing");
    },
    { once: true }
  );

  resizeStage();
  if (!motionPaused) requestFrame();
  else {
    drawParticles(true);
    if (webgl) webgl.renderStatic();
  }

  // Accessible Audio Deck with Smooth Drag Scrubbing & Cached DOM Diffing
  audio.volume = Number(volumeSlider.value);
  volumeSlider.style.setProperty(
    "--vol-fill",
    `${Math.round(audio.volume * 100)}%`
  );

  let lastTimeText = "";
  let lastPctInt = -1;
  let isScrubbing = false;

  progressRange.addEventListener(
    "pointerdown",
    () => {
      isScrubbing = true;
    },
    { passive: true }
  );
  window.addEventListener(
    "pointerup",
    () => {
      isScrubbing = false;
    },
    { passive: true }
  );
  window.addEventListener(
    "pointercancel",
    () => {
      isScrubbing = false;
    },
    { passive: true }
  );

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const minutes = Math.floor(seconds / 60);
    const remaining = Math.floor(seconds % 60);
    return `${minutes}:${String(remaining).padStart(2, "0")}`;
  }

  function updatePlayState(isPlaying) {
    playBtn.setAttribute("aria-pressed", String(isPlaying));
    playBtn.setAttribute(
      "aria-label",
      isPlaying ? "Pause music" : "Play music"
    );
    playLabel.textContent = isPlaying ? "Pause" : "Play";
    playerCard.classList.toggle("is-playing", isPlaying);
    if (!isPlaying) {
      for (let i = 0; i < eqBars.length; i++)
        eqBars[i].style.transform = "scaleY(0.18)";
    }
    if ("mediaSession" in navigator) {
      navigator.mediaSession.playbackState = isPlaying ? "playing" : "paused";
    }
  }

  function setupMediaSession() {
    if (!("mediaSession" in navigator)) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: cfg.assets.trackTitle,
        artist: cfg.assets.trackArtist,
        album: `${cfg.identity.codeName} // Archive ${cfg.archiveNumber}`
      });
      navigator.mediaSession.setActionHandler("play", () => togglePlayback());
      navigator.mediaSession.setActionHandler("pause", () => togglePlayback());
      navigator.mediaSession.setActionHandler("seekbackward", () => {
        audio.currentTime = Math.max(0, audio.currentTime - 5);
      });
      navigator.mediaSession.setActionHandler("seekforward", () => {
        if (Number.isFinite(audio.duration))
          audio.currentTime = Math.min(audio.duration, audio.currentTime + 5);
      });
    } catch {
      // Ignore unsupported MediaSession actions
    }
  }

  async function togglePlayback() {
    if (audio.paused) {
      initAudioAnalyser();
      if (audioCtx && audioCtx.state === "suspended") {
        await audioCtx.resume().catch(() => {});
      }
      audioNote.textContent = "Loading audio…";
      try {
        await audio.play();
        updatePlayState(true);
        setupMediaSession();
        audioNote.textContent = "Now playing.";
      } catch (err) {
        updatePlayState(false);
        audioNote.textContent =
          err && err.name === "NotAllowedError"
            ? "Playback was blocked by the browser. Press Play again."
            : err && err.name === "AbortError"
              ? "Playback was interrupted. Press Play again."
              : "Audio could not be loaded. Check assets.audioSrc in config.js.";
      }
    } else {
      audio.pause();
      updatePlayState(false);
      audioNote.textContent = "Playback paused.";
    }
  }

  function toggleMute() {
    audio.muted = !audio.muted;
    muteBtn.setAttribute("aria-pressed", String(audio.muted));
    muteBtn.textContent = audio.muted ? "MUTE" : "VOL";
    volumeSlider.style.setProperty(
      "--vol-fill",
      audio.muted ? "0%" : `${Math.round(audio.volume * 100)}%`
    );
  }

  playBtn.addEventListener("click", togglePlayback);
  muteBtn.addEventListener("click", toggleMute);

  skipBackBtn?.addEventListener("click", () => {
    if (Number.isFinite(audio.duration))
      audio.currentTime = Math.max(0, audio.currentTime - 5);
  });
  skipFwdBtn?.addEventListener("click", () => {
    if (Number.isFinite(audio.duration))
      audio.currentTime = Math.min(audio.duration, audio.currentTime + 5);
  });

  audio.addEventListener("play", () => updatePlayState(true));
  audio.addEventListener("pause", () => updatePlayState(false));
  audio.addEventListener("error", () => {
    audioNote.textContent =
      "Audio file not found — drop track into assets.audioSrc.";
  });
  audio.addEventListener("loadedmetadata", () => {
    const nextText = `${formatTime(audio.currentTime)} / ${formatTime(audio.duration)}`;
    if (nextText !== lastTimeText) {
      lastTimeText = nextText;
      timeDisplay.textContent = nextText;
    }
  });
  audio.addEventListener("timeupdate", () => {
    const duration = audio.duration;
    if (!Number.isFinite(duration) || duration <= 0 || isScrubbing) return;
    const ratio = Math.min(1, Math.max(0, audio.currentTime / duration));
    const pctInt = Math.round(ratio * 100);
    progressRange.value = String(Math.round(ratio * 1000));
    progressRange.style.setProperty("--fill", `${(ratio * 100).toFixed(1)}%`);

    if (pctInt !== lastPctInt) {
      lastPctInt = pctInt;
      progressRange.setAttribute("aria-valuetext", `${pctInt} percent played`);
      progressPercent.textContent = `${pctInt}%`;
    }

    const nextText = `${formatTime(audio.currentTime)} / ${formatTime(duration)}`;
    if (nextText !== lastTimeText) {
      lastTimeText = nextText;
      timeDisplay.textContent = nextText;
    }
  });

  progressRange.addEventListener("input", () => {
    const duration = audio.duration;
    const ratio = Number(progressRange.value) / 1000;
    const pctInt = Math.round(ratio * 100);
    progressRange.style.setProperty("--fill", `${(ratio * 100).toFixed(1)}%`);
    if (pctInt !== lastPctInt) {
      lastPctInt = pctInt;
      progressPercent.textContent = `${pctInt}%`;
      progressRange.setAttribute("aria-valuetext", `${pctInt} percent played`);
    }
    if (Number.isFinite(duration) && duration > 0) {
      audio.currentTime = ratio * duration;
      const nextText = `${formatTime(audio.currentTime)} / ${formatTime(duration)}`;
      if (nextText !== lastTimeText) {
        lastTimeText = nextText;
        timeDisplay.textContent = nextText;
      }
    }
  });

  volumeSlider.addEventListener("input", () => {
    audio.volume = Number(volumeSlider.value);
    volumeSlider.style.setProperty(
      "--vol-fill",
      `${Math.round(audio.volume * 100)}%`
    );
    if (audio.muted && audio.volume > 0) toggleMute();
  });

  audio.addEventListener("ended", () => {
    updatePlayState(false);
    progressRange.value = "0";
    progressRange.style.setProperty("--fill", "0%");
    lastPctInt = 0;
    progressPercent.textContent = "0%";
    audioNote.textContent = "Track finished.";
  });

  document.addEventListener("keydown", (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (
      event.code === "Space" &&
      document.activeElement?.tagName !== "BUTTON"
    ) {
      event.preventDefault();
      togglePlayback();
    } else if (event.key === "m" || event.key === "M") {
      toggleMute();
    } else if (event.code === "ArrowLeft" && Number.isFinite(audio.duration)) {
      audio.currentTime = Math.max(0, audio.currentTime - 5);
    } else if (event.code === "ArrowRight" && Number.isFinite(audio.duration)) {
      audio.currentTime = Math.min(audio.duration, audio.currentTime + 5);
    }
  });

  // Clean up GPU & observer resources on page unload
  window.addEventListener(
    "pagehide",
    () => {
      cancelFrame();
      if (preloadTimer) clearInterval(preloadTimer);
      resizeObserver?.disconnect();
      stageObserver?.disconnect();
      webgl?.destroy();
    },
    { once: true }
  );
})();
