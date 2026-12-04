AndiToolkit.createAnimation = ({ intro, sequence, build, problem, solution, stages, onComplete }) => {
  let introFrame = null;
  const darkMiniColors = stages.map(({ color }) => {
    const rgb = color.slice(1).match(/.{2}/g).map(channel => Math.round(parseInt(channel, 16) * .84));
    return 'rgb(' + rgb.join(', ') + ')';
  });

  function stopIntro() {
    if (introFrame !== null) cancelAnimationFrame(introFrame);
    introFrame = null;
    intro.hidden = true;
  }

  function playIntro() {
    stopIntro();
    const pen = intro.getContext('2d');
    if (!pen) return;

    const duration = 5000;
    const construction = 2100;
    const travel = 1130;
    const burst = 510;
    const stagger = 210;
    let start;
    intro.hidden = false;
    introFrame = requestAnimationFrame(draw);

    function draw(now) {
      start ??= now;
      const elapsed = now - start;
      if (elapsed >= duration) {
        stopIntro();
        onComplete();
        return;
      }

      const frame = intro.getBoundingClientRect();
      const entry = problem.getBoundingClientRect();
      const destination = solution.getBoundingClientRect();
      const button = build.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.round(frame.width * ratio);
      const height = Math.round(frame.height * ratio);
      if (intro.width !== width || intro.height !== height) {
        intro.width = width;
        intro.height = height;
      }

      pen.setTransform(ratio, 0, 0, ratio, -frame.left * ratio, -frame.top * ratio);
      pen.clearRect(frame.left, frame.top, frame.width, frame.height);

      const centerX = (button.left + button.right) / 2;
      const styles = getComputedStyle(sequence);
      const homeOffset = parseFloat(styles.getPropertyValue('--button-start'));
      const palette = {
        rail: styles.getPropertyValue('--rail').trim() || '#98d9f6',
        tie: styles.getPropertyValue('--rail-tie').trim() || '#648196'
      };
      const centerY = sequence.getBoundingClientRect().top + homeOffset;
      const port = Math.min(28, button.width * .23);
      const entryEdge = { x: entry.right + 5, y: entry.top + entry.height / 2 };
      const bottomPort = { x: centerX - port, y: centerY + button.height / 2 - 1 };
      const topPort = { x: centerX + port, y: centerY - button.height / 2 + 1 };
      const impact = { x: destination.left - 9, y: destination.top + destination.height / 2 };
      const lower = Math.min(frame.bottom - 12, bottomPort.y + Math.min(90, 44 + (bottomPort.x - entryEdge.x) * .12));
      const upper = Math.max(frame.top + 12, topPort.y - Math.min(90, 44 + (impact.x - topPort.x) * .12));
      const inbound = sampleCurve(entryEdge, bottomPort, lower);
      const outbound = sampleCurve(topPort, impact, upper);
      const impactSize = Math.max(.5, Math.min(1, (impact.x - topPort.x) / 80));

      pen.globalAlpha = Math.min(1, (duration - elapsed) / 500);
      drawRail(pen, inbound, Math.min(1, elapsed / 1500), palette);
      pen.globalAlpha *= .75;
      const exitProgress = Math.max(0, Math.min(1, (elapsed - 1260) / (construction - 1260)));
      drawRail(pen, outbound, exitProgress, palette);

      pen.globalAlpha = 1;
      stages.forEach(({ color }, index) => {
        const time = elapsed - construction - index * stagger;
        if (time < 0 || time >= travel + burst) return;

        if (time >= travel) {
          drawBurst(pen, impact.x, impact.y, color, (time - travel) / burst, impactSize, index);
          return;
        }

        const progress = time / travel;
        const position = pointAtDistance(outbound, outbound.length * progress);
        pen.save();
        pen.globalAlpha = Math.min(1, progress * 12);
        pen.translate(position.x, position.y);
        pen.rotate(progress * Math.PI * 2 + index * .28);
        pen.scale(impactSize, impactSize);
        drawMiniCube(pen, darkMiniColors[index]);
        pen.restore();
      });
      introFrame = requestAnimationFrame(draw);
    }
  }

  function sampleCurve(from, to, bend) {
    const samples = [];
    let length = 0;
    const c1x = from.x + (to.x - from.x) * .22;
    const c2x = from.x + (to.x - from.x) * .78;
    for (let index = 0; index <= 48; index++) {
      const t = index / 48;
      const u = 1 - t;
      const x = u ** 3 * from.x + 3 * u ** 2 * t * c1x + 3 * u * t ** 2 * c2x + t ** 3 * to.x;
      const y = u ** 3 * from.y + 3 * u * t * bend + t ** 3 * to.y;
      const dx = u ** 2 * (c1x - from.x) + 2 * u * t * (c2x - c1x) + t ** 2 * (to.x - c2x);
      const dy = u ** 2 * (bend - from.y) + t ** 2 * (to.y - bend);
      const magnitude = Math.hypot(dx, dy) || 1;
      const previous = samples.at(-1);
      if (previous) length += Math.hypot(x - previous.x, y - previous.y);
      samples.push({ x, y, nx: -dy / magnitude, ny: dx / magnitude, distance: length });
    }
    return { samples, length };
  }

  function pointAtDistance(curve, distance) {
    const { samples } = curve;
    const index = samples.findIndex(sample => sample.distance >= distance);
    if (index <= 0) return index === 0 ? samples[0] : samples.at(-1);
    const from = samples[index - 1];
    const to = samples[index];
    const t = (distance - from.distance) / (to.distance - from.distance);
    return {
      x: from.x + (to.x - from.x) * t,
      y: from.y + (to.y - from.y) * t,
      nx: from.nx + (to.nx - from.nx) * t,
      ny: from.ny + (to.ny - from.ny) * t
    };
  }

  function drawRail(pen, curve, progress, palette) {
    if (progress <= 0) return;
    const distance = curve.length * progress;
    const points = curve.samples.filter(sample => sample.distance < distance);
    points.push(pointAtDistance(curve, distance));
    const gauge = 4.7;
    pen.lineCap = 'round';
    pen.lineWidth = 2.5;
    pen.strokeStyle = palette.tie;
    pen.beginPath();
    for (let step = 5; step <= distance; step += 11) {
      const { x, y, nx, ny } = pointAtDistance(curve, step);
      pen.moveTo(x - nx * (gauge + 3), y - ny * (gauge + 3));
      pen.lineTo(x + nx * (gauge + 3), y + ny * (gauge + 3));
    }
    pen.stroke();

    pen.lineWidth = 1.6;
    pen.strokeStyle = palette.rail;
    pen.beginPath();
    for (const offset of [-gauge, gauge]) {
      points.forEach(({ x, y, nx, ny }, index) => {
        if (index === 0) pen.moveTo(x + nx * offset, y + ny * offset);
        else pen.lineTo(x + nx * offset, y + ny * offset);
      });
    }
    pen.stroke();
  }

  function drawBurst(pen, x, y, color, progress, scale, index) {
    const fade = 1 - progress;
    const expansion = 1 - fade ** 3;
    const haloRadius = (6 + expansion * 24) * scale;

    pen.save();
    pen.translate(x, y);
    pen.globalAlpha = fade * .72;
    const glow = pen.createRadialGradient(0, 0, 0, 0, 0, haloRadius);
    glow.addColorStop(0, '#fff6ff');
    glow.addColorStop(.23, color);
    glow.addColorStop(1, 'transparent');
    pen.fillStyle = glow;
    pen.fillRect(-haloRadius, -haloRadius, haloRadius * 2, haloRadius * 2);

    pen.strokeStyle = color;
    pen.globalAlpha = fade ** 2 * .64;
    pen.lineWidth = 1;
    pen.beginPath();
    pen.arc(0, 0, (3 + expansion * 20) * scale, 0, Math.PI * 2);
    pen.stroke();

    for (let spark = 0; spark < 11; spark++) {
      const angle = spark * Math.PI * 2 / 11 + index * .55;
      const length = (4 + expansion * (12 + (spark * 7 % 15))) * scale;
      const endX = Math.cos(angle) * length;
      const endY = Math.sin(angle) * length;
      const size = (spark % 3 === 0 ? 1.8 : 1.1) * scale;
      pen.globalAlpha = fade * (.64 + (spark % 3) * .16);
      pen.fillStyle = spark % 3 === 0 ? '#fff6ff' : color;
      pen.fillRect(endX - size / 2, endY - size / 2, size, size);
    }
    pen.restore();
  }

  function drawMiniCube(pen, color) {
    pen.fillStyle = color;
    pen.fillRect(-4, -3, 7, 7);
    pen.beginPath();
    pen.moveTo(-4, -3);
    pen.lineTo(-1, -6);
    pen.lineTo(6, -6);
    pen.lineTo(3, -3);
    pen.closePath();
    pen.fill();
    pen.save();
    pen.globalAlpha *= .52;
    pen.beginPath();
    pen.moveTo(3, -3);
    pen.lineTo(6, -6);
    pen.lineTo(6, 1);
    pen.lineTo(3, 4);
    pen.closePath();
    pen.fill();
    pen.restore();
  }

  return { play: playIntro, stop: stopIntro };
};
