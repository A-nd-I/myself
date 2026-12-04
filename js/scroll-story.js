(() => {
  const canvas = document.querySelector('#scroll-story');
  const about = document.querySelector('#about');
  const aboutClosing = document.querySelector('#about-closing');
  const header = document.querySelector('.header');
  const toolkitCanvas = document.querySelector('#toolkit .canvas');
  const contactTitle = document.querySelector('#contact-title');
  const pen = canvas.getContext('2d');
  if (!pen) return;

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = value => Math.max(0, Math.min(1, value));
  const mix = (from, to, t) => from + (to - from) * t;
  const smooth = t => t * t * (3 - 2 * t);
  const between = (value, start, end) => clamp((value - start) / (end - start));

  const logs = [
    { pile: [71, 117, -.26, 81], robot: [72, 50, 0, 78] },
    { pile: [74, 120, .28, 81], robot: [72, 110, 0, 78] },
    { pile: [66, 110, .11, 62], robot: [34, 80, Math.PI / 2, 60] },
    { pile: [80, 112, -.18, 64], robot: [110, 80, Math.PI / 2, 60] }
  ];
  const fasteners = [
    { pile: [49, 113], corner: [34, 50], twist: 1.8, washer: false },
    { pile: [95, 112], corner: [110, 50], twist: -1.5, washer: true },
    { pile: [47, 120], corner: [34, 110], twist: -2.3, washer: true },
    { pile: [99, 119], corner: [110, 110], twist: 2, washer: false }
  ];
  const fastenersStart = .56;
  const fastenersFinish = .86;
  let frame = null;
  let previousState = '';
  let loopTimer = null;
  const binaryRows = ['10110010', '01001101'];
  let typingStarted = null;

  function stroke(x1, y1, x2, y2, width, color) {
    pen.beginPath();
    pen.moveTo(x1, y1);
    pen.lineTo(x2, y2);
    pen.lineWidth = width;
    pen.strokeStyle = color;
    pen.stroke();
  }

  function drawLog(x, y, angle, length, char, formation) {
    pen.save();
    pen.translate(x, y);
    pen.rotate(angle);
    const half = length / 2;
    pen.lineCap = 'round';
    stroke(-half, 0, half, 0, 11, char > .35 ? '#252a2d' : '#603821');
    stroke(-half, 0, half, 0, 7.5, char > .35 ? '#41474b' : '#a4653b');
    pen.globalAlpha *= 1 - formation * .65;
    stroke(-half + 3, -1.9, half - 4, -1.9, 1.2, char > .35 ? '#727d82' : '#d49159');
    pen.fillStyle = char > .35 ? '#60666b' : '#d6a16d';
    pen.beginPath();
    pen.arc(half, 0, 2.6, 0, Math.PI * 2);
    pen.fill();
    pen.restore();
  }

  function flame(x, y, width, height, sway, bright, faded) {
    const gradient = pen.createLinearGradient(0, y, 0, y - height);
    gradient.addColorStop(0, bright);
    gradient.addColorStop(1, faded);
    pen.fillStyle = gradient;
    pen.beginPath();
    pen.moveTo(x - width / 2, y);
    pen.bezierCurveTo(x - width * .9, y - height * .34, x + sway * .26, y - height * .42, x + sway, y - height);
    pen.bezierCurveTo(x + sway * .4, y - height * .54, x + width * .82, y - height * .31, x + width / 2, y);
    pen.quadraticCurveTo(x, y + width * .29, x - width / 2, y);
    pen.fill();
  }

  function drawFire(level, time) {
    if (!level) return;
    pen.save();
    pen.globalAlpha = Math.min(1, level * 1.6);
    const glow = pen.createRadialGradient(72, 99, 5, 72, 99, 51);
    glow.addColorStop(0, '#318ddb66');
    glow.addColorStop(1, '#318ddb00');
    pen.fillStyle = glow;
    pen.fillRect(20, 48, 104, 101);
    for (const [i, x, h, w] of [[0, 60, 46, 27], [1, 74, 62, 34], [2, 87, 39, 22]]) {
      const pulse = 1 + Math.sin(time * 8 + i * 2.2) * .14 + Math.cos(time * 13 + i * 1.1) * .07;
      flame(x, 113, w, h * (.12 + level * .88) * pulse, Math.sin(time * 6 + i * 1.5) * 11, '#5dd7fa', '#2459bc');
    }
    flame(72, 114, 23, (14 + Math.sin(time * 10) * 3) * level + 14 * level, Math.cos(time * 8) * 5, '#ddfaff', '#48b9f5');
    for (let index = 0; index < 6; index++) {
      const drift = (time * (.43 + index * .035) + index * .17) % 1;
      pen.globalAlpha = Math.sin(Math.PI * drift) * level * .85;
      pen.fillStyle = index % 2 ? '#adf0ff' : '#55b7f1';
      pen.beginPath();
      pen.arc(70 + Math.sin(time * 3 + index * 3) * (6 + drift * 19), 105 - drift * 62 * level, 1.25, 0, Math.PI * 2);
      pen.fill();
    }
    pen.restore();
  }

  function drawRobot(formation, smile, dark, typingTime) {
    if (formation <= .44) return;
    pen.save();
    pen.globalAlpha = smooth(between(formation, .44, .96));
    const plate = pen.createLinearGradient(38, 51, 105, 110);
    plate.addColorStop(0, dark ? '#a9e3f1' : '#d6f3fa');
    plate.addColorStop(1, dark ? '#3c7188' : '#71b2c9');
    pen.fillStyle = plate;
    pen.fillRect(35, 50, 74, 60);

    if (typingTime !== null) {
      const step = Math.floor(typingTime * 5);
      pen.save();
      pen.font = '6px monospace';
      for (const [row, digits] of binaryRows.entries()) {
        for (let column = 0; column < digits.length; column++) {
          const wave = (column - step + row * 3 + digits.length * 5) % digits.length;
          pen.fillStyle = wave < 2 ? '#dbfbff' : '#27667c';
          pen.globalAlpha = wave < 2 ? .93 : .62;
          pen.fillText(digits[(column + step + row) % digits.length], 42 + column * 8, row ? 102 : 63);
        }
      }
      pen.restore();
    }

    pen.globalAlpha *= smooth(between(formation, .66, 1));
    pen.lineCap = 'round';
    stroke(72, 48, 72, 34, 3, '#454e54');
    pen.fillStyle = '#60d8eb';
    pen.beginPath();
    pen.arc(72, 32, 3.4, 0, Math.PI * 2);
    pen.fill();
    for (const x of [56, 88]) {
      pen.fillStyle = '#203d4d';
      pen.beginPath();
      pen.arc(x, 74, 4.5, 0, Math.PI * 2);
      pen.fill();
      pen.fillStyle = '#edfaff';
      pen.beginPath();
      pen.arc(x + 1, 73, 1.3, 0, Math.PI * 2);
      pen.fill();
    }

    pen.strokeStyle = '#203d4d';
    pen.lineWidth = 2.7;
    pen.beginPath();
    pen.moveTo(mix(66, 61, smile), mix(91, 88, smile));
    pen.quadraticCurveTo(72, mix(91, 103, smile), mix(78, 83, smile), mix(91, 88, smile));
    pen.stroke();
    pen.restore();
  }

  function drawRider(stage, typingTime, dropDistance) {
    const progress = between(stage, 1.05, 1.26);
    if (progress <= 0) return;
    const fall = progress ** 1.45;
    const using = smooth(between(stage, 1.24, 1.39));
    const outline = '#141820';
    const clothing = '#222733';
    const skin = '#f2d7ca';
    const tap = Math.sin((typingTime ?? 0) * Math.PI * 6) * using;

    pen.save();
    pen.globalAlpha = Math.min(1, progress * 6);
    pen.translate(mix(12, 0, smooth(progress)), mix(-dropDistance, 0, fall));
    pen.lineCap = 'round';
    pen.lineJoin = 'round';

    // A low elbow and a hand under the chin support the upper body.
    stroke(51, 43, 34, 45, 9, outline);
    stroke(34, 45, 18, 43, 7, outline);
    stroke(18, 43, 12, 40, 6, outline);
    stroke(53, 44, 33, 47, 9, clothing);
    stroke(33, 47, 17, 48, 7, clothing);
    stroke(17, 48, 10, 46, 6, outline);
    stroke(52, 42, 70, 40, 15, outline);
    stroke(52, 41, 69, 39, 11, clothing);
    stroke(72, 38, 77, 34, 6, skin);

    stroke(69, 41, 75, 47, 6, outline);
    stroke(75, 46, 85, 37, 4.8, clothing);
    stroke(85, 37, 87, 34.5, 3.6, skin);

    pen.fillStyle = '#101218';
    pen.beginPath();
    pen.ellipse(81, 28, 10, 9, .20, 0, Math.PI * 2);
    pen.fill();
    pen.fillStyle = skin;
    pen.beginPath();
    pen.ellipse(84, 31, 7.3, 6.5, .20, 0, Math.PI * 2);
    pen.fill();
    pen.fillStyle = '#101218';
    pen.beginPath();
    pen.moveTo(73, 28);
    pen.quadraticCurveTo(73, 18, 84, 19);
    pen.quadraticCurveTo(90, 20, 91, 25);
    pen.quadraticCurveTo(84, 24, 79, 31);
    pen.closePath();
    pen.fill();
    stroke(80, 29.5, 86.5, 30, 1.15, outline);
    pen.strokeStyle = outline;
    pen.lineWidth = 1.05;
    pen.strokeRect(86.5, 28.5, 4.3, 3.4);
    stroke(87.1, 35.9, 88.1, 36.7, 1.45, '#101218');

    const handX = mix(89, 100, using);
    stroke(73, 42, 87, 46, 4.8, outline);
    stroke(87, 46, handX, 44.5 + tap, 3.9, clothing);
    stroke(handX, 44.5 + tap, handX + 3, 44 + tap, 2.9, skin);

    if (using > 0) {
      pen.globalAlpha *= using;
      stroke(95, 47, 117, 47, 2.8, '#364953');
      stroke(117, 46, 121, 31, 3.5, '#364953');
      stroke(116, 43, 119, 33, 1.35, '#92d9f0');
      stroke(99, 45, 111, 45, 1.15, '#a5dcec');
      pen.fillStyle = '#17627c';
      pen.beginPath();
      pen.roundRect(105, 7, 29, 16, 5);
      pen.fill();
      pen.beginPath();
      pen.moveTo(120, 20);
      pen.lineTo(116, 27);
      pen.lineTo(125, 21);
      pen.fill();
      stroke(111, 12, 127, 12, 1.4, '#d8f8ff');
      stroke(111, 17, 123, 17, 1.4, '#d8f8ff');
    }
    pen.restore();
  }

  function drawFasteners(stage, formation, dropDistance) {
    fasteners.forEach(({ pile, corner, twist, washer }, index) => {
      const stagger = index * .04;
      const arrival = between(stage, fastenersStart + stagger, fastenersFinish - .12 + stagger);
      if (arrival === 0) return;
      const drop = arrival ** 1.4;
      pen.save();
      pen.globalAlpha = smooth(clamp(arrival * 4));
      pen.translate(mix(pile[0], corner[0], formation) + (1 - drop) * (22 - index * 5),
        mix(pile[1], corner[1], formation) - (1 - drop) * dropDistance);
      pen.rotate(twist * (1 - drop) + Math.PI / 6);
      const radius = mix(6.2, 3.8, drop);
      pen.beginPath();
      if (washer) {
        pen.arc(0, 0, radius, 0, Math.PI * 2);
      } else {
        for (let side = 0; side < 6; side++) {
          const angle = side * Math.PI / 3;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius;
          if (side === 0) pen.moveTo(x, y);
          else pen.lineTo(x, y);
        }
        pen.closePath();
      }
      pen.moveTo(radius * .43, 0);
      pen.arc(0, 0, radius * .43, 0, Math.PI * 2);
      pen.fillStyle = '#b6dce9';
      pen.fill('evenodd');
      pen.lineWidth = .8;
      pen.strokeStyle = '#4b6875';
      pen.stroke();
      pen.restore();
    });
  }

  function drawWave(reveal, time) {
    if (!reveal) return;
    const lift = smooth(reveal);
    const wristY = mix(101, 67, lift);
    const swing = reveal >= .995 ? Math.sin(time * Math.PI * 2) * .32 : 0;
    const angle = mix(1.1, .12, lift) + swing;
    pen.save();
    pen.globalAlpha = lift;
    pen.lineCap = 'round';
    stroke(111, 91, 123, 86, 6, '#314a58');
    stroke(123, 86, 128, wristY, 5, '#3a5869');
    stroke(124, 84, 128, wristY, 2, '#84c3da');
    pen.translate(128, wristY);
    pen.rotate(angle);
    pen.fillStyle = '#9fd8eb';
    pen.strokeStyle = '#345668';
    pen.lineWidth = 1.2;
    pen.beginPath();
    pen.moveTo(-4, 3);
    pen.lineTo(-6, -2);
    pen.lineTo(-8, -5);
    pen.quadraticCurveTo(-8, -8, -6, -7);
    pen.lineTo(-3.5, -4);
    pen.lineTo(-3.5, -12);
    pen.quadraticCurveTo(-2, -15, -1, -12);
    pen.lineTo(-1, -7);
    pen.lineTo(0, -14);
    pen.quadraticCurveTo(2, -16, 2.7, -13);
    pen.lineTo(2.5, -7);
    pen.lineTo(4, -12);
    pen.quadraticCurveTo(5.8, -13, 6, -10);
    pen.lineTo(5, -4.5);
    pen.lineTo(7, -8);
    pen.quadraticCurveTo(8.8, -8, 8, -5);
    pen.lineTo(6, 1);
    pen.quadraticCurveTo(2, 6, -4, 3);
    pen.closePath();
    pen.fill();
    pen.stroke();
    pen.restore();
  }

  function draw(stage, width, height, headerBottom, time, dark, typingTime, redrawBottom, wave, returnProgress) {
    const scale = width / 144;
    const ground = height - width;
    const dropDistance = Math.max(0, (ground - headerBottom) / scale + 96);
    const formation = smooth(between(stage, .72, .94));
    const smile = smooth(between(stage, .93, 1));
    const char = smooth(between(stage, .53, .72));
    const fire = smooth(between(stage, .31, .43)) * (1 - smooth(between(stage, .58, .72)));

    pen.setTransform(1, 0, 0, 1, 0, 0);
    const clearFrom = redrawBottom ? Math.max(0, ground) : 0;
    pen.clearRect(0, clearFrom, width, height - clearFrom);
    let sceneTop = ground;
    if (returnProgress < 1) {
      const peak = Math.min(ground, (height - width) / 2);
      const halfway = .46;
      sceneTop = returnProgress < halfway
        ? mix(height - width * .08, peak, smooth(between(returnProgress, 0, halfway)))
        : mix(peak, ground, smooth(between(returnProgress, halfway, 1)));
    }
    pen.setTransform(scale, 0, 0, scale, 0, sceneTop);
    const faceAssembly = smooth(between(stage, fastenersFinish, .94));
    drawRobot(faceAssembly, smile, dark, typingTime);

    logs.forEach(({ pile, robot }, index) => {
      const arrival = between(stage, index * .049, index * .049 + .14);
      if (arrival <= 0) return;
      const drop = arrival ** 1.4;
      const [x, y, angle, length] = pile.map((value, position) => mix(value, robot[position], formation));
      drawLog(x + (16 - index * 3) * (1 - drop), y - dropDistance * (1 - drop),
        angle + (1 - drop) * (index % 2 ? -.8 : .65), length, char, formation);
    });
    drawFire(fire, time);
    drawFasteners(stage, formation, dropDistance);
    drawWave(wave, typingTime ?? 0);
    drawRider(stage, typingTime, ground / scale + 54);
  }

  function schedule() {
    if (loopTimer !== null) {
      clearTimeout(loopTimer);
      loopTimer = null;
    }
    if (!document.hidden && frame === null) frame = requestAnimationFrame(update);
  }

  function scheduleLoop(rate) {
    if (document.hidden) return;
    loopTimer = setTimeout(schedule, 1000 / rate);
  }

  function syncVisibility() {
    if (!document.hidden) {
      schedule();
      return;
    }
    if (loopTimer !== null) clearTimeout(loopTimer);
    if (frame !== null) cancelAnimationFrame(frame);
    loopTimer = frame = null;
  }

  function update(now) {
    frame = null;
    if (document.hidden) return;
    const scroll = window.scrollY;
    if (scroll <= 0) {
      canvas.hidden = true;
      typingStarted = null;
      return;
    }

    const viewport = window.innerHeight;
    const headerBottom = header.getBoundingClientRect().bottom;
    const toolkit = toolkitCanvas.getBoundingClientRect();
    const toolkitVisibleAt = scroll + toolkit.top - Math.max(headerBottom, viewport * .64);
    const pageEnd = Math.max(0, document.documentElement.scrollHeight - viewport);
    const contactVisibleAt = scroll + contactTitle.getBoundingClientRect().top - viewport;
    const returning = scroll >= contactVisibleAt && scroll >= toolkitVisibleAt;
    if (scroll >= toolkitVisibleAt && !returning) {
      canvas.hidden = true;
      typingStarted = null;
      return;
    }

    const still = motion.matches;
    const atPageEnd = pageEnd - scroll < 1;
    const returnProgress = returning && !still && !atPageEnd
      ? between(scroll, contactVisibleAt, Math.max(contactVisibleAt + 1, pageEnd))
      : 1;
    const wave = returning ? between(returnProgress, .48, 1) : 0;
    const aboutStart = Math.max(1, about.getBoundingClientRect().top + scroll - headerBottom);
    const closingVisible = aboutClosing.getBoundingClientRect().bottom + scroll - viewport + 12;
    const landingDistance = Math.max(110, Math.min(aboutStart * .46, viewport * .46));
    const fireStarts = landingDistance + Math.max(24, viewport * .04);
    const fireEnds = Math.max(fireStarts + 60, closingVisible);
    const extinguished = fireEnds + Math.max(85, viewport * .18);
    const robotBuilt = extinguished + Math.max(220, viewport * .50);
    const robotReady = robotBuilt + Math.max(60, viewport * .13);
    const riderReady = robotReady + Math.max(120, viewport * .25);
    let progress = mix(.28, .43, between(scroll, landingDistance, fireStarts));
    if (scroll <= landingDistance) progress = mix(0, .28, clamp(scroll / landingDistance));
    else if (scroll >= robotReady) progress = mix(1, 1.39, between(scroll, robotReady, riderReady));
    else if (scroll >= robotBuilt) progress = mix(.94, 1, between(scroll, robotBuilt, robotReady));
    else if (scroll >= extinguished) progress = mix(.72, .94, between(scroll, extinguished, robotBuilt));
    else if (scroll >= fireEnds) progress = mix(.58, .72, between(scroll, fireEnds, extinguished));
    else if (scroll >= fireStarts) progress = mix(.43, .58, between(scroll, fireStarts, fireEnds));

    const burn = !returning && progress > .31 && progress < .72;
    const stage = returning ? 1.39 : !still ? progress : progress < .31 ? .30 : progress < .72 ? .56 : progress < 1.05 ? 1 : 1.39;
    canvas.hidden = false;
    const density = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(canvas.clientWidth * density));
    const height = Math.max(width, Math.round(canvas.clientHeight * density));
    const dark = document.documentElement.dataset.theme !== 'light';
    const typing = !still && stage >= 1.29 && returnProgress === 1;
    if (typing) typingStarted ??= now;
    else typingStarted = null;
    const typingTime = typing ? ((now - typingStarted) % 8000) / 1000 : null;
    const state = [stage, width, height, headerBottom, dark, still, typing, wave, returnProgress].join(':');
    const stateChanged = state !== previousState;

    if (stateChanged || (burn && !still) || typing) {
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      const redrawBottom = !stateChanged && ((typing && stage >= 1.39) || (burn && progress >= .29 && progress < fastenersStart));
      draw(stage, width, height, headerBottom * density, still ? 0 : now / 1000, dark, typingTime, redrawBottom, wave, returnProgress);
      previousState = state;
    }
    if (typing) scheduleLoop(16);
    else if (burn && !still) scheduleLoop(30);
  }


  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('pageshow', schedule);
  document.addEventListener('andi:language', schedule);
  document.addEventListener('visibilitychange', syncVisibility);
  document.querySelector('#theme-select').addEventListener('change', schedule);
  motion.addEventListener('change', schedule);
  schedule();
})();
