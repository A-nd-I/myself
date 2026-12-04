(() => {
  const { stages } = AndiToolkit;
  const cubes = document.querySelector('#cubes');
  const build = document.querySelector('#build');
  const buildText = document.querySelector('#build-text');
  const intro = document.querySelector('#intro');
  const sequence = document.querySelector('.sequence');
  const replay = document.querySelector('#replay');
  const validation = document.querySelector('#validation');
  const validationTitle = document.querySelector('#validation-title');
  const validationStage = document.querySelector('#validation-stage');
  const validationGoal = document.querySelector('#validation-goal');
  const questions = document.querySelector('#questions');
  const gauge = document.querySelector('#gauge');
  const gaugeValue = document.querySelector('#gauge-value');
  const readinessStatus = document.querySelector('#readiness-status');
  const previousStage = document.querySelector('#previous-stage');
  const nextStage = document.querySelector('#next-stage');
  const exportPdf = document.querySelector('#export-pdf');
  const exportStatus = document.querySelector('#export-status');
  let activeStage = 0;
  let language = document.documentElement.lang === 'es' ? 'es' : 'en';
  let copy = AndiToolkit.messages[language];
  let exportState = '';
  const answers = stages.map(stage => stage.questions.en.map(() => ({ points: null, reasons: {}, reasonOpen: false })));
  const [problem, solution] = document.querySelectorAll('.toolkit .endpoint');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const animation = AndiToolkit.createAnimation({
    intro, sequence, build, problem, solution, stages,
    onComplete: () => { if (cubes.hidden) build.classList.add('build-prompt'); }
  });
  let introObserver;

  const tiles = '<span class="tile"></span>'.repeat(9);
  const stageButtons = stages.map(({ name, color }, index) => {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'cube-stage';
    button.lang = 'en';
    button.setAttribute('aria-controls', 'validation');
    button.setAttribute('aria-expanded', 'false');
    item.style.setProperty('--index', index);
    item.style.setProperty('--stage', color);
    button.innerHTML =
      '<span class="model" aria-hidden="true">' +
      '<span class="face top">' + tiles + '</span>' +
      '<span class="face side">' + tiles + '</span>' +
      '<span class="face front">' + tiles + '</span></span>' +
      '<span class="cube-label">' + name + '</span>';
    button.addEventListener('click', () => showValidation(index));
    item.append(button);
    cubes.append(item);
    return button;
  });

  previousStage.addEventListener('click', () => {
    if (activeStage > 0) showValidation(activeStage - 1);
  });
  nextStage.addEventListener('click', () => showValidation((activeStage + 1) % stages.length));

  function showValidation(index, scroll = true) {
    activeStage = index;
    const stage = stages[index];
    const next = stages[index + 1];
    stageButtons.forEach((button, position) => button.setAttribute('aria-expanded', String(position === index)));
    validation.style.setProperty('--stage', stage.color);
    validationStage.textContent = stage.name;
    previousStage.hidden = index === 0;
    previousStage.textContent = index ? '← ' + stages[index - 1].name : '';
    if (index) previousStage.setAttribute('aria-label', copy.previous(stages[index - 1].name));
    nextStage.textContent = (next?.name ?? stages[0].name) + ' →';
    nextStage.setAttribute('aria-label', next ? copy.next(next.name) : copy.restart);
    validationGoal.textContent = next
      ? copy.goal(next.name)
      : copy.retireGoal;

    questions.replaceChildren(...stage.questions[language].map((question, position) => {
      const group = document.createElement('fieldset');
      group.className = 'question';
      const legend = document.createElement('legend');
      legend.textContent = (position + 1) + '. ' + question;

      const answer = answers[index][position];
      const reason = document.createElement('details');
      reason.className = 'reason';
      reason.hidden = answer.points === null;
      reason.open = answer.reasonOpen;
      reason.addEventListener('toggle', () => { answer.reasonOpen = reason.open; });
      const summary = document.createElement('summary');
      summary.textContent = copy.optional;
      const reasonLabel = document.createElement('label');
      const note = document.createElement('textarea');
      note.id = 'reason-' + index + '-' + position;
      note.rows = 2;
      note.value = answer.reasons[answer.points] ?? '';
      note.addEventListener('input', () => { answer.reasons[answer.points] = note.value; });
      reasonLabel.htmlFor = note.id;
      reasonLabel.textContent = copy.choices.find(choice => choice.points === answer.points)?.prompt ?? '';
      reason.append(summary, reasonLabel, note);

      const options = document.createElement('div');
      options.className = 'choices';
      for (const { text, points, prompt } of copy.choices) {
        const label = document.createElement('label');
        label.className = 'choice';
        const input = document.createElement('input');
        input.type = 'radio';
        input.name = 'criterion-' + position;
        input.checked = answer.points === points;
        input.addEventListener('change', () => {
          answer.points = points;
          note.value = answer.reasons[points] ?? '';
          reasonLabel.textContent = prompt;
          reason.hidden = false;
          updateReadiness(index);
        });
        const caption = document.createElement('span');
        caption.textContent = text;
        label.append(input, caption);
        options.append(label);
      }
      group.append(legend, options, reason);
      return group;
    }));

    validation.hidden = false;
    updateReadiness(index);
    if (scroll) {
      validationTitle.focus({ preventScroll: true });
      validation.scrollIntoView({ block: 'start', behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    }
  }

  function stageResult(index) {
    const current = answers[index];
    const score = current.reduce((total, { points }) => total + (points ?? 0), 0);
    const answered = current.filter(({ points }) => points !== null).length;
    const remaining = current.length - answered;
    let status = 'far';
    if (answered === 0) status = 'unassessed';
    else if (score === 100) status = stages[index + 1] ? 'ready' : 'retired';
    else if (score >= 70) status = 'close';
    else if (score >= 40) status = 'progress';

    return { score, answered, remaining, status, incomplete: current.filter(({ points }) => points < 20).length };
  }

  function updateReadiness(index) {
    const { score, remaining, status, incomplete } = stageResult(index);
    gauge.style.setProperty('--score', score + '%');
    gaugeValue.textContent = score + '%';
    readinessStatus.textContent = copy.status[status] + ' · ' + copy.readiness(score) + ' ' + (
      remaining ? copy.pending(remaining) : score === 100 ? copy.validated : copy.incomplete(incomplete)
    );
  }

  function setBuilt(built) {
    build.classList.remove('build-prompt');
    cubes.hidden = !built;
    build.setAttribute('aria-expanded', String(built));
    buildText.textContent = built ? copy.reset : copy.build;
    if (!built) {
      cubes.closest('.track').scrollLeft = 0;
      validation.hidden = true;
      stageButtons.forEach(button => button.setAttribute('aria-expanded', 'false'));
    }
  }

  function playAnimation() {
    build.classList.remove('build-prompt');
    animation.play();
  }

  document.addEventListener('andi:toolkit-entry', () => {
    introObserver?.disconnect();
    if (cubes.hidden && !reducedMotion.matches) playAnimation();
  });

  build.addEventListener('click', () => {
    const opening = cubes.hidden;
    setBuilt(opening);
    introObserver?.disconnect();
    if (opening) animation.stop();
    else if (!reducedMotion.matches) playAnimation();
  });

  replay.addEventListener('click', () => {
    setBuilt(false);
    introObserver?.disconnect();
    playAnimation();
  });

  if (!reducedMotion.matches) {
    if ('IntersectionObserver' in window) {
      introObserver = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        introObserver.disconnect();
        if (cubes.hidden && !reducedMotion.matches) playAnimation();
      }, { threshold: .3 });
      introObserver.observe(sequence);
    } else {
      playAnimation();
    }
  }

  document.addEventListener('andi:language', event => {
    language = event.detail;
    copy = AndiToolkit.messages[language];
    buildText.textContent = cubes.hidden ? copy.build : copy.reset;
    if (exportState) exportStatus.textContent = copy[exportState];
    if (!validation.hidden) showValidation(activeStage, false);
  });

  function showExportStatus(state) {
    exportState = state;
    exportStatus.hidden = false;
    exportStatus.textContent = copy[state];
  }

  exportPdf.addEventListener('click', async () => {
    const exportLanguage = language;
    const exportCopy = copy;
    const report = stages.map((stage, index) => {
      const result = stageResult(index);
      const criteria = stage.questions[exportLanguage].map((question, position) => {
        const { points, reasons } = answers[index][position];
        return {
          question,
          answer: exportCopy.choices.find(choice => choice.points === points)?.text ?? exportCopy.report.blankAnswer,
          reason: reasons[points]?.trim() || exportCopy.report.blankReason
        };
      });
      return { ...result, name: stage.name, status: exportCopy.status[result.status], criteria };
    });
    exportPdf.disabled = true;
    showExportStatus('exporting');
    try {
      const bytes = await AndiToolkit.buildReport(report, exportLanguage);
      const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = exportCopy.report.file;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      showExportStatus('exported');
    } catch (error) {
      showExportStatus('exportError');
      console.error(error);
    } finally {
      exportPdf.disabled = false;
    }
  });

  buildText.textContent = copy.build;

})();
