/**
 * ARCHIVE 006 // VISUAL SYSTEM v6.0 — CHARACTER MANIFEST
 * Configure character identity, element resonance, media assets, performance tier, and FX.
 */
window.ARCHIVE_CONFIG = {
  archiveNumber: "006",
  systemVersion: "v6.0",

  // Built-in element presets: 'havoc' | 'glacio' | 'fusion' | 'electro' | 'aero' | 'spectro'
  element: "havoc",

  // Optional custom palette override (leave null to use the selected element preset)
  customPalette: null,

  performance: {
    // 'auto' detects device cores, RAM, Save-Data & battery saver; or force 'high' | 'balanced' | 'eco'
    tier: "auto",
    targetFpsHigh: 60,
    targetFpsBalanced: 30,
    maxDprHigh: 1.5,
    maxDprBalanced: 1.25,
    maxDprEco: 1.0
  },

  ui: {
    showElementSwitcher: true, // Interactive element resonance pills in the top status bar
    enable3DTilt: true, // Subtle damped 3D perspective tilt on desktop pointer move
    enableSpotlight: true, // Specular glass spotlight tracking cursor / touch position
    enableFilmGrain: true // Ultra-fine tactile noise overlay over obsidian surfaces
  },

  identity: {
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

  assets: {
    renderSrc: "./character-render.png",
    renderAlt: "Archive 006 character kinetic portrait",
    backdropSrc: "./stage-backdrop.jpg",
    audioSrc: "./theme-track.mp3",
    trackTitle: "Abyssal Frequency — Archive 006",
    trackArtist: "WHD Studio // Kinetic Audio",
    ogImage: "./stage-backdrop.jpg"
  },

  fx: {
    webglSphere: true,
    audioReactive: true,
    particleShape: "petal", // 'petal' | 'ember' | 'shard' | 'spark'
    particleCountDesktop: 24,
    particleCountLowPower: 10,
    baseSpinSpeed: 0.000095, // Calm, weightless idle revolution (~66s per full turn)
    bassSpinBoost: 0.00011 // Gentle damped audio-reactive glide without sudden surges
  }
};
