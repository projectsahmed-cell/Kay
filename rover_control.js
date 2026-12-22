/**
 * ROVER VISION OS v4.5 — ESP32-S3 Wi-Fi Car Controller
 * Protocol matches /move?dir=F|B|L|R|S with 120ms keep-alive (under 300ms watchdog)
 * Features: SVG D-Pad, Keyboard WASD/Arrows, Space Brake & Human DANGER Auto-Brake
 */
window.RoverControl = (function () {
  let holdTimer = null;
  let currentDir = 'S';
  let autoBrakeEnabled = true;
  let ui = {};

  function getBaseUrl() {
    const raw = (ui.ipInput?.value || localStorage.getItem('rover_car_ip') || 'http://192.168.4.1').trim();
    return raw.replace(/\/$/, '');
  }

  function sendDir(dir) {
    const base = getBaseUrl();
    if (!base) return;
    // mode: 'no-cors' guarantees command reaches ESP32 even if CORS headers aren't flashed yet
    fetch(`${base}/move?dir=${dir}`, { mode: 'no-cors', cache: 'no-store' }).catch(() => {});
  }

  function setStatus(text, stateClass = 'idle') {
    if (!ui.statusBadge) return;
    ui.statusBadge.textContent = text;
    ui.statusBadge.className = `car-status-badge mono ${stateClass}`;
  }

  function startMove(dir) {
    if (currentDir === dir && holdTimer) return;
    stopMove(false);
    currentDir = dir;
    sendDir(dir);
    highlightButton(dir);
    const map = { F: 'FORWARD ▲', B: 'REVERSE ▼', L: 'LEFT ◄', R: 'RIGHT ►' };
    setStatus(map[dir] || dir, 'moving');
    holdTimer = setInterval(() => sendDir(dir), 120);
  }

  function stopMove(sendStopSignal = true) {
    if (holdTimer) {
      clearInterval(holdTimer);
      holdTimer = null;
    }
    currentDir = 'S';
    highlightButton(null);
    if (sendStopSignal) {
      sendDir('S');
      setStatus('STOPPED', 'idle');
    }
  }

  function highlightButton(dir) {
    document.querySelectorAll('.dpad-btn').forEach((btn) => {
      btn.classList.toggle('pressed', btn.dataset.dir === dir);
    });
  }

  /**
   * Called automatically by HumanSafety when a human enters DANGER zone
   */
  function triggerSafetyBrakeIfMoving() {
    if (!autoBrakeEnabled) return false;
    if (currentDir === 'F') {
      stopMove(true);
      setStatus('AUTO-BRAKE! HUMAN', 'brake');
      return true;
    }
    return false;
  }

  async function testConnection() {
    const base = getBaseUrl();
    localStorage.setItem('rover_car_ip', base);
    setStatus('PINGING...', 'idle');
    try {
      const controller = new AbortController();
      const t = setTimeout(() => controller.abort(), 2200);
      await fetch(`${base}/move?dir=S`, { mode: 'no-cors', signal: controller.signal });
      clearTimeout(t);
      setStatus('LINK READY', 'online');
      ui.onToast?.(`تم إرسال إشارة اختبار إلى العربية (${base})`);
    } catch {
      setStatus('UNREACHABLE', 'brake');
      ui.onToast?.('تعذر الوصول للعربية — تأكد من نفس الشبكة وإعداد Insecure Content');
    }
  }

  function init(elements = {}) {
    ui = elements;
    const savedIp = localStorage.getItem('rover_car_ip');
    if (savedIp && ui.ipInput) ui.ipInput.value = savedIp;

    ui.ipInput?.addEventListener('change', () => {
      localStorage.setItem('rover_car_ip', getBaseUrl());
    });

    ui.pingBtn?.addEventListener('click', testConnection);

    ui.autoBrakeChk?.addEventListener('change', (e) => {
      autoBrakeEnabled = e.target.checked;
    });

    // D-Pad Pointer Controls (Mouse + Mobile Touch)
    document.querySelectorAll('.dpad-btn').forEach((btn) => {
      const dir = btn.dataset.dir;
      if (dir === 'S') {
        btn.addEventListener('click', () => stopMove(true));
        return;
      }
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        startMove(dir);
      });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => {
        btn.addEventListener(ev, () => {
          if (currentDir === dir) stopMove(true);
        });
      });
    });

    // Keyboard Driving (WASD + Arrows + Space Stop)
    const keyMap = {
      ArrowUp: 'F', w: 'F', W: 'F',
      ArrowDown: 'B', s: 'B', S: 'B',
      ArrowLeft: 'L', a: 'L', A: 'L',
      ArrowRight: 'R', d: 'R', D: 'R'
    };

    window.addEventListener('keydown', (e) => {
      const tag = (e.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.code === 'Space') {
        if (currentDir !== 'S') { e.preventDefault(); stopMove(true); }
        return;
      }
      const dir = keyMap[e.key];
      if (dir) {
        e.preventDefault();
        if (!e.repeat) startMove(dir);
      }
    });

    window.addEventListener('keyup', (e) => {
      const dir = keyMap[e.key];
      if (dir && currentDir === dir) stopMove(true);
    });

    window.addEventListener('blur', () => {
      if (currentDir !== 'S') stopMove(true);
    });
  }

  return {
    init,
    startMove,
    stopMove,
    triggerSafetyBrakeIfMoving,
    getCurrentDir: () => currentDir
  };
})();
