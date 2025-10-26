// Focus Timer - pure JS Pomodoro (25/5)
(function () {
  'use strict';

  // Durations (in seconds)
  const WORK_DURATION = 25 * 60; // 25 minutes
  const BREAK_DURATION = 5 * 60; // 5 minutes

  // Elements
  const $ = (s) => document.querySelector(s);
  const root = document.documentElement;
  const timeDisplay = $('#timeDisplay');
  const ringProgress = $('#ringProgress');
  const startBtn = $('#startBtn');
  const pauseBtn = $('#pauseBtn');
  const resetBtn = $('#resetBtn');
  const sessionTypeEl = $('#sessionType');
  const sessionCounterEl = $('#sessionCounter');
  const themeToggle = $('#themeToggle');

  // Ring math
  const R = 100; // matches r in SVG
  const CIRC = 2 * Math.PI * R;
  ringProgress.style.strokeDasharray = String(CIRC);
  ringProgress.style.strokeDashoffset = String(CIRC);

  // State
  let state = {
    mode: 'work', // 'work' | 'break'
    remaining: WORK_DURATION, // in seconds
    running: false,
    lastTick: null, // ms timestamp
    sessionCount: 0,
  };
  const STORAGE_KEY = 'focusTimerState';
  const THEME_KEY = 'focusTimerTheme';

  // Load persisted state
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      // Basic validation and restore
      if (saved && (saved.mode === 'work' || saved.mode === 'break')) {
        state.mode = saved.mode;
        state.remaining = typeof saved.remaining === 'number' ? saved.remaining : (saved.mode === 'work' ? WORK_DURATION : BREAK_DURATION);
        state.running = !!saved.running;
        state.sessionCount = typeof saved.sessionCount === 'number' ? saved.sessionCount : 0;
        // If it was running, account for elapsed time while away
        if (state.running && typeof saved.lastTick === 'number') {
          const elapsed = Math.floor((Date.now() - saved.lastTick) / 1000);
          state.remaining = Math.max(0, state.remaining - elapsed);
        }
      }
    }
  } catch (e) {
    // ignore
  }

  // Apply initial mode and UI
  updateModeAttrs();
  updateDisplay();
  updateButtons();

  // Interval
  let intervalId = null;

  function startTimer() {
    if (state.running) return;
    state.running = true;
    state.lastTick = Date.now();
    saveState();
    updateButtons();
    intervalId = setInterval(tick, 250);
  }

  function pauseTimer() {
    if (!state.running) return;
    state.running = false;
    saveState();
    updateButtons();
    if (intervalId) clearInterval(intervalId);
    intervalId = null;
  }

  function resetTimer() {
    state.remaining = state.mode === 'work' ? WORK_DURATION : BREAK_DURATION;
    state.running = false;
    saveState();
    updateButtons();
    if (intervalId) clearInterval(intervalId);
    intervalId = null;
    updateDisplay();
  }

  function switchMode() {
    // subtle transition hint
    document.documentElement.classList.add('mode-transition');
    setTimeout(() => document.documentElement.classList.remove('mode-transition'), 180);

    if (state.mode === 'work') {
      state.mode = 'break';
      state.sessionCount += 1; // completed a work session
      state.remaining = BREAK_DURATION;
    } else {
      state.mode = 'work';
      state.remaining = WORK_DURATION;
    }
    beep();
    updateModeAttrs();
    updateDisplay();
    saveState();
  }

  function tick() {
    if (!state.running) return;
    const now = Date.now();
    const delta = Math.floor((now - state.lastTick) / 1000);
    if (delta >= 1) {
      state.remaining = Math.max(0, state.remaining - delta);
      state.lastTick = now;
      updateDisplay();
      saveState();
      if (state.remaining <= 0) {
        // auto switch
        switchMode();
      }
    }
  }

  function updateModeAttrs() {
    root.setAttribute('data-mode', state.mode);
    sessionTypeEl.textContent = state.mode === 'work' ? 'Work' : 'Break';
    sessionCounterEl.textContent = `Completed: ${state.sessionCount}`;
  }

  function updateButtons() {
    startBtn.disabled = state.running;
    pauseBtn.disabled = !state.running;
  }

  function updateDisplay() {
    timeDisplay.textContent = formatTime(state.remaining);
    const total = state.mode === 'work' ? WORK_DURATION : BREAK_DURATION;
    const progress = 1 - state.remaining / total;
    const offset = CIRC * (1 - progress);
    ringProgress.style.strokeDashoffset = String(Math.max(0, Math.min(CIRC, offset)));
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function saveState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          mode: state.mode,
          remaining: state.remaining,
          running: state.running,
          lastTick: state.lastTick,
          sessionCount: state.sessionCount,
        })
      );
    } catch (e) {}
  }

  // Notification beep (offline-friendly) via WebAudio
  let audioCtx = null;
  function beep() {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = 'sine';
      o.frequency.value = state.mode === 'work' ? 880 : 660; // different tone per mode
      o.connect(g);
      g.connect(audioCtx.destination);
      const now = audioCtx.currentTime;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.3, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
      o.start();
      o.stop(now + 0.26);
    } catch (e) {
      // ignore if not allowed
    }
  }

  // Theme toggle
  function setTheme(next) {
    root.setAttribute('data-theme', next);
    try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
  }
  themeToggle.addEventListener('click', () => {
    const current = root.getAttribute('data-theme') || 'light';
    setTheme(current === 'light' ? 'dark' : 'light');
  });

  // Controls
  startBtn.addEventListener('click', startTimer);
  pauseBtn.addEventListener('click', pauseTimer);
  resetBtn.addEventListener('click', resetTimer);

  // Keep accurate after tab inactive
  document.addEventListener('visibilitychange', () => {
    if (state.running) {
      // force re-tick on return
      state.lastTick = Date.now();
    }
  });

  // If state said it was running, actually start interval now
  if (state.running) {
    startTimer();
  }
})();
