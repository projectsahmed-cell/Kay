/**
 * ROVER VISION OS v4.0 — Live 2D Tactical Spatial Radar
 * Maps camera detections to real-time spatial blips (Red=Human, Cyan=Electronics, Amber=Obstacle)
 */
window.TacticalRadar = (function () {
  let canvas = null;
  let ctx = null;
  let sweepAngle = 0;
  let blips = [];
  let rafId = null;

  function init(canvasEl) {
    canvas = canvasEl;
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    renderLoop();
  }

  /**
   * Convert COCO-SSD bounding boxes to radar coordinates (bearing + estimated depth)
   */
  function updateTargets(predictions, frameW, frameH) {
    if (!frameW || !frameH) {
      blips = [];
      return;
    }
    blips = predictions.map((p) => {
      const [x, y, w, h] = p.bbox;
      const centerX = x + w / 2;
      // Normalized horizontal offset: -1 (left edge) to +1 (right edge)
      const normX = (centerX / frameW) * 2 - 1;
      // Larger height in frame => closer to the rover
      const heightRatio = Math.min(1, h / frameH);
      const distNorm = Math.max(0.18, Math.min(0.92, 1 - heightRatio * 0.85));

      const group = getEntityGroup(p.class);
      let color = '#f59e0b'; // Amber obstacle/general
      if (group === 'human') color = '#ef4444'; // Red human
      else if (group === 'electronic') color = '#00f0ff'; // Cyan electronic

      return {
        label: p.class.toUpperCase(),
        group,
        color,
        normX,
        distNorm
      };
    });
  }

  function renderLoop() {
    if (!ctx || !canvas) return;
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h - 18; // Rover sits at bottom center (forward-facing 180-deg FOV)
    const maxR = Math.min(w / 2 - 14, h - 28);

    ctx.clearRect(0, 0, w, h);

    // Dark Radar Backdrop
    ctx.fillStyle = '#040914';
    ctx.fillRect(0, 0, w, h);

    // Concentric Range Arcs (1m, 2m, 3m)
    [0.33, 0.66, 1].forEach((rFrac, i) => {
      ctx.beginPath();
      ctx.arc(cx, cy, maxR * rFrac, Math.PI, 0, false);
      ctx.strokeStyle = i === 0 ? 'rgba(239, 68, 68, 0.25)' : 'rgba(0, 240, 255, 0.18)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    });

    // FOV Radial Lines
    [-60, -30, 0, 30, 60].forEach((deg) => {
      const rad = ((deg - 90) * Math.PI) / 180;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(rad) * maxR, cy + Math.sin(rad) * maxR);
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.12)';
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // Animated Radar Sweep Beam (-180 deg to 0 deg ping-pong)
    sweepAngle = (sweepAngle + 0.032) % (Math.PI * 2);
    const beamPos = Math.PI + ((Math.sin(sweepAngle) + 1) / 2) * Math.PI;
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, maxR);
    grad.addColorStop(0, 'rgba(0, 240, 255, 0.32)');
    grad.addColorStop(1, 'rgba(0, 240, 255, 0.02)');

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, maxR, beamPos - 0.18, beamPos + 0.02);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Draw Detected Blips
    const pulse = 0.6 + 0.4 * Math.sin(performance.now() / 180);
    blips.forEach((b) => {
      // Map normX (-1..1) to FOV angles (-62 deg to +62 deg around straight up -90 deg)
      const angle = ((-90 + b.normX * 62) * Math.PI) / 180;
      const r = b.distNorm * maxR;
      const bx = cx + Math.cos(angle) * r;
      const by = cy + Math.sin(angle) * r;

      // Outer pulse glow
      ctx.beginPath();
      ctx.arc(bx, by, b.group === 'human' ? 9 + pulse * 4 : 7, 0, Math.PI * 2);
      ctx.fillStyle = b.color + '33';
      ctx.fill();

      // Core dot
      ctx.beginPath();
      ctx.arc(bx, by, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = b.color;
      ctx.fill();

      // Tiny label
      ctx.font = 'bold 9px "JetBrains Mono", sans-serif';
      ctx.fillStyle = '#e2e8f0';
      ctx.textAlign = 'center';
      ctx.fillText(b.label.slice(0, 10), bx, by - 9);
    });

    // Rover Icon Triangle at Origin
    ctx.beginPath();
    ctx.moveTo(cx, cy - 8);
    ctx.lineTo(cx - 7, cy + 5);
    ctx.lineTo(cx + 7, cy + 5);
    ctx.closePath();
    ctx.fillStyle = '#00f0ff';
    ctx.fill();

    // Range Labels
    ctx.font = '9px "JetBrains Mono", sans-serif';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.65)';
    ctx.textAlign = 'left';
    ctx.fillText('1m', cx + 4, cy - maxR * 0.33 + 10);
    ctx.fillText('2m', cx + 4, cy - maxR * 0.66 + 10);
    ctx.fillText('3m', cx + 4, cy - maxR + 10);

    rafId = requestAnimationFrame(renderLoop);
  }

  return { init, updateTargets };
})();
