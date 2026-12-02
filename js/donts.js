(() => {
  const questions = [
    {
      id: 1,
      title: 'Охранное поле на афише',
      correct: 'yes',
      explainOk: 'Да. На тёмном фоне жёлтый знак читается, а вокруг логотипа остаётся воздух.',
      explainBad: 'Это как раз правильный пример: контраст есть, охранное поле сохранено.',
      html: `
        <div class="mock mock-ok-poster">
          <img class="logo" src="assets/logos/logo-yellow.svg" alt="Логотип Орфей на афише"/>
        </div>`
    },
    {
      id: 2,
      title: 'Растянутый знак',
      correct: 'no',
      explainOk: 'Верно. Знак нельзя сжимать и растягивать — пропорции ломаются.',
      explainBad: 'Нельзя. Растягивание искажает орбиту и буквы. Бери исходный SVG без искажения.',
      html: `
        <div class="mock mock-stretch">
          <img class="logo" src="assets/logos/logo-yellow.svg" alt="Растянутый логотип"/>
        </div>`
    },
    {
      id: 3,
      title: 'Поворот без причины',
      correct: 'no',
      explainOk: 'Верно. Произвольный поворот и край кадра убивают узнаваемость.',
      explainBad: 'Нельзя. Наклон уже заложен в самом знаке — дополнительно крутить его не нужно.',
      html: `
        <div class="mock mock-rotate">
          <img class="logo" src="assets/logos/logo-white.svg" alt="Повёрнутый логотип"/>
        </div>`
    },
    {
      id: 4,
      title: 'Угол и воздух',
      correct: 'yes',
      explainOk: 'Да. Угол — нормальное место, если сохранены отступы и контраст.',
      explainBad: 'Это допустимый вариант: знак не режется краем и не спорит с фоном.',
      html: `
        <div class="mock mock-ok-corner">
          <img class="logo" src="assets/logos/logo-yellow.svg" alt="Логотип в углу плаката"/>
        </div>`
    },
    {
      id: 5,
      title: 'Контраст и каша',
      correct: 'no',
      explainOk: 'Верно. Знак тонет в фоне и спорит с текстом — читать невозможно.',
      explainBad: 'Нельзя. На acid-лайме нужен тёмный знак или другой фон, плюс место без чужого текста.',
      html: `
        <div class="mock mock-clash">
          <div class="noise" aria-hidden="true"></div>
          <div class="busy" aria-hidden="true">BEYOND<br/>THE BEAT</div>
          <img class="logo" src="assets/logos/logo-yellow.svg" alt="Логотип на кислотном фоне без контраста"/>
        </div>`
    }
  ];

  const EXPAND_MS = 980;
  const SWITCH_MS = 220;

  const progress = document.getElementById('quizProgress');
  const card = document.getElementById('quizCard');
  const stage = document.getElementById('quizStage');
  const circleYes = document.getElementById('circleYes');
  const circleNo = document.getElementById('circleNo');
  const hotspots = document.getElementById('hotspots');
  const feedback = document.getElementById('quizFeedback');
  const verdict = document.getElementById('feedbackVerdict');
  const feedbackText = document.getElementById('feedbackText');
  const nextBtn = document.getElementById('nextQuestion');
  const retryBtn = document.getElementById('retryQuestion');
  const result = document.getElementById('quizResult');
  const resultTitle = document.getElementById('resultTitle');
  const resultText = document.getElementById('resultText');
  const resultList = document.getElementById('resultList');
  const resultScoreLabel = document.getElementById('resultScoreLabel');
  const restartBtn = document.getElementById('restartQuiz');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  let index = 0;
  let score = 0;
  let locked = false;
  let lastChoice = null;
  let side = null; // 'left' | 'right' | null
  let switching = false;
  let pendingRadius = 0;
  let expandTimer = 0;
  let switchTimer = 0;
  const answers = [];

  function maxRadius() {
    return Math.max(card.clientWidth, card.clientHeight) * 0.5;
  }

  function coverRadius() {
    const w = card.clientWidth;
    const h = card.clientHeight;
    return Math.sqrt(w * w + h * h) / 2 + 80;
  }

  function setRadius(el, r) {
    const size = Math.max(0, r) * 2;
    el.style.width = `${size}px`;
    el.style.height = `${size}px`;
  }

  function circleFor(which) {
    return which === 'left' ? circleYes : circleNo;
  }

  function resetCircles() {
    window.clearTimeout(switchTimer);
    switching = false;
    pendingRadius = 0;
    side = null;
    card.classList.remove('is-left', 'is-right', 'is-expanding', 'is-answered');
    circleYes.classList.remove('is-switching');
    circleNo.classList.remove('is-switching');
    setRadius(circleYes, 0);
    setRadius(circleNo, 0);
  }

  function closeFeedback() {
    feedback.classList.remove('is-open');
    feedback.setAttribute('aria-hidden', 'true');
  }

  function openFeedback() {
    feedback.classList.add('is-open');
    feedback.setAttribute('aria-hidden', 'false');
  }

  function showQuestion() {
    window.clearTimeout(expandTimer);
    window.clearTimeout(switchTimer);
    const q = questions[index];
    locked = false;
    lastChoice = null;
    card.hidden = false;
    result.hidden = true;
    closeFeedback();
    resetCircles();
    progress.textContent = `${index + 1} / ${questions.length}`;
    stage.innerHTML = q.html;
    nextBtn.textContent = index === questions.length - 1 ? 'К результату' : 'Дальше';
  }

  function applySideClasses(next) {
    card.classList.toggle('is-left', next === 'left');
    card.classList.toggle('is-right', next === 'right');
  }

  function goToSide(next, radius) {
    if (locked) return;

    if (side === next) {
      if (!switching) setRadius(circleFor(next), radius);
      else pendingRadius = radius;
      return;
    }

    // первая сторона — сразу нарастаем
    if (!side) {
      side = next;
      applySideClasses(next);
      setRadius(circleFor(next), radius);
      return;
    }

    // смена стороны: быстро схлопнуть одну, затем раздуть другую
    const prev = side;
    const prevEl = circleFor(prev);
    const nextEl = circleFor(next);
    side = next;
    pendingRadius = radius;
    switching = true;
    applySideClasses(next);

    prevEl.classList.add('is-switching');
    nextEl.classList.add('is-switching');
    setRadius(prevEl, 0);
    setRadius(nextEl, 0);

    window.clearTimeout(switchTimer);
    const delay = reduced.matches ? 0 : SWITCH_MS;
    switchTimer = window.setTimeout(() => {
      setRadius(nextEl, pendingRadius);
      switching = false;
      // после короткой смены снова следим за мышью без тяжёлой анимации
      window.setTimeout(() => {
        prevEl.classList.remove('is-switching');
        nextEl.classList.remove('is-switching');
      }, 40);
    }, delay);
  }

  function updateHover(clientX) {
    if (locked) return;
    const rect = card.getBoundingClientRect();
    const x = clientX - rect.left;
    const mid = rect.width / 2;
    const target = maxRadius();

    if (x < mid) {
      const t = (mid - x) / mid;
      goToSide('left', target * t);
    } else {
      const t = (x - mid) / mid;
      goToSide('right', target * t);
    }
  }

  function shrinkAway() {
    if (locked) return;
    window.clearTimeout(switchTimer);
    switching = false;
    card.classList.remove('is-left', 'is-right');
    setRadius(circleYes, 0);
    setRadius(circleNo, 0);
    side = null;
  }

  function onAnswer(choice) {
    if (locked) return;
    locked = true;
    lastChoice = choice;
    window.clearTimeout(switchTimer);
    switching = false;

    const q = questions[index];
    const ok = choice === q.correct;
    const isYes = choice === 'yes';
    const active = isYes ? circleYes : circleNo;
    const other = isYes ? circleNo : circleYes;

    card.classList.add('is-expanding');
    card.classList.toggle('is-left', isYes);
    card.classList.toggle('is-right', !isYes);

    setRadius(other, 0);
    setRadius(active, coverRadius());
    side = isYes ? 'left' : 'right';

    verdict.textContent = ok ? 'Верно' : 'Неверно';
    feedbackText.textContent = ok ? q.explainOk : q.explainBad;

    const reveal = () => {
      card.classList.remove('is-expanding');
      card.classList.add('is-answered');
      openFeedback();
      retryBtn.focus();
    };

    if (reduced.matches) reveal();
    else expandTimer = window.setTimeout(reveal, EXPAND_MS);
  }

  function commitAnswer() {
    const q = questions[index];
    const ok = lastChoice === q.correct;
    const already = answers.find((a) => a.id === q.id);
    if (!already) {
      if (ok) score += 1;
      answers.push({ id: q.id, title: q.title, ok, choice: lastChoice });
      return;
    }
    if (already.ok && !ok) score -= 1;
    if (!already.ok && ok) score += 1;
    already.ok = ok;
    already.choice = lastChoice;
  }

  function showResult() {
    card.hidden = true;
    result.hidden = false;
    progress.textContent = 'готово';
    resultScoreLabel.textContent = `${score} / ${questions.length}`;

    let headline = 'Неплохо.';
    let text = 'База есть. Ещё раз пройди спорные кейсы — и можно собирать афиши спокойно.';
    if (score === questions.length) {
      headline = 'Чистый <em>ритм.</em>';
      text = 'Все пять. Знак на графике держишь уверенно: воздух, контраст, без растягиваний.';
    } else if (score <= 2) {
      headline = 'Ещё круг.';
      text = 'Правила логотипа стоит повторить. Пройди тест снова.';
    }

    resultTitle.innerHTML = headline;
    resultText.textContent = text;
    resultList.innerHTML = answers.map((a) => `
      <li>
        <span class="mark ${a.ok ? '' : 'bad'}">${a.ok ? 'OK' : 'NO'}</span>
        <span><b>${a.title}</b><br/>ответ: ${a.choice === 'yes' ? 'можно' : 'нельзя'}</span>
      </li>`).join('');
    restartBtn.focus();
  }

  card.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    updateHover(e.clientX);
  });

  card.addEventListener('pointerleave', () => {
    shrinkAway();
  });

  hotspots.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-answer]');
    if (!btn || locked) return;
    onAnswer(btn.dataset.answer);
  });

  hotspots.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch' || locked) return;
    updateHover(e.clientX);
  });

  retryBtn.addEventListener('click', () => {
    window.clearTimeout(expandTimer);
    locked = false;
    lastChoice = null;
    closeFeedback();
    resetCircles();
  });

  nextBtn.addEventListener('click', () => {
    if (!locked || !lastChoice) return;
    commitAnswer();
    if (index >= questions.length - 1) {
      showResult();
      return;
    }
    index += 1;
    showQuestion();
  });

  restartBtn.addEventListener('click', () => {
    index = 0;
    score = 0;
    answers.length = 0;
    showQuestion();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  showQuestion();
})();
