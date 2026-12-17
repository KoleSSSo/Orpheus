(() => {
  const quizSets = [
    [
      {
        id: 1,
        title: 'Полный лого на тёмном',
        correct: 'yes',
        src: 'do/do_4.svg',
        alt: 'Пример: полный логотип на тёмном фоне',
        frame: 'dark',
        explainOk: 'Да. Контраст есть, знак читается целиком.',
        explainBad: 'Это правильный пример: полный лого на тёмном фоне.'
      },
      {
        id: 2,
        title: 'Отсутствие контраста',
        correct: 'no',
        src: 'dont/dont_3.svg',
        alt: 'Пример: отсутствие контраста',
        frame: 'lime',
        explainOk: 'Верно. Без контраста знак пропадает.',
        explainBad: 'Нельзя. Знак и фон не должны сливаться.'
      },
      {
        id: 3,
        title: 'Мини-версия на светлом',
        correct: 'yes',
        src: 'do/do.svg',
        alt: 'Пример: мини-версия логотипа на светлом фоне',
        frame: 'light',
        explainOk: 'Да. Мини-версия ок, если сохранены размер и поля.',
        explainBad: 'Это допустимый пример: компактный знак на светлом.'
      },
      {
        id: 4,
        title: 'Не фирменные цвета',
        correct: 'no',
        src: 'dont/dont_9.svg',
        alt: 'Пример: не фирменные цвета',
        frame: 'light',
        explainOk: 'Верно. Цвета только из гайда.',
        explainBad: 'Нельзя. Свои цвета и обводки вне бренда.'
      },
      {
        id: 5,
        title: 'Лого на лицах',
        correct: 'no',
        src: 'dont/dont_4.svg',
        alt: 'Пример: логотип на лицах',
        frame: 'photo',
        explainOk: 'Верно. На лицах и деталях знак класть нельзя.',
        explainBad: 'Нельзя. Не перекрывай лица и сложные участки кадра.'
      }
    ],
    [
      {
        id: 1,
        title: 'Размещение на фото',
        correct: 'yes',
        src: 'do/do_6.svg',
        alt: 'Пример: логотип на спокойном участке фото',
        frame: 'photo',
        explainOk: 'Да. На спокойном участке кадра знак читается.',
        explainBad: 'Это правильный пример: лого не на лицах и не в каше.'
      },
      {
        id: 2,
        title: 'Лого на лицах',
        correct: 'no',
        src: 'dont/dont_4.svg',
        alt: 'Пример: логотип на лицах',
        frame: 'photo',
        explainOk: 'Верно. Лица и детализация — плохая подложка.',
        explainBad: 'Нельзя. Уводи знак с лиц и сложных зон.'
      },
      {
        id: 3,
        title: 'Белый знак на тёмном',
        correct: 'yes',
        src: 'do/do_7.svg',
        alt: 'Пример: белый логотип на тёмном фоне',
        frame: 'dark',
        explainOk: 'Да. Контраст полный, пропорции целые.',
        explainBad: 'Это допустимый пример: светлый знак на тёмном.'
      },
      {
        id: 4,
        title: 'Отсутствие контраста',
        correct: 'no',
        src: 'dont/dont_3.svg',
        alt: 'Пример: отсутствие контраста',
        frame: 'lime',
        explainOk: 'Верно. Acid на acid не читается.',
        explainBad: 'Нельзя. Нужен явный контраст с фоном.'
      },
      {
        id: 5,
        title: 'Поворот знака',
        correct: 'no',
        src: 'dont/dont_6.svg',
        alt: 'Пример: повёрнутый логотип',
        frame: 'light',
        explainOk: 'Верно. Дополнительно крутить знак нельзя.',
        explainBad: 'Нельзя. Наклон уже в знаке — диагональ запрещена.'
      }
    ],
    [
      {
        id: 1,
        title: 'Кислотный знак',
        correct: 'yes',
        src: 'do/do_1.svg',
        alt: 'Пример: кислотный логотип на тёмном фоне',
        frame: 'dark',
        explainOk: 'Да. Фирменный цвет на тёмном читается сразу.',
        explainBad: 'Это правильный пример: acid на тёмном фоне.'
      },
      {
        id: 2,
        title: 'Не фирменные цвета',
        correct: 'no',
        src: 'dont/dont_9.svg',
        alt: 'Пример: не фирменные цвета',
        frame: 'light',
        explainOk: 'Верно. Палитра только из гайда.',
        explainBad: 'Нельзя. Не выдумывай цвет и обводку.'
      },
      {
        id: 3,
        title: 'Монохром на светлом',
        correct: 'yes',
        src: 'do/do_3.svg',
        alt: 'Пример: чёрный логотип на светлом фоне',
        frame: 'light',
        explainOk: 'Да. Чёрный знак на светлом — нормальный контраст.',
        explainBad: 'Это допустимый пример: монохром на светлом.'
      },
      {
        id: 4,
        title: 'Слишком мелкий знак',
        correct: 'no',
        src: 'dont/dont_1.svg',
        alt: 'Пример: слишком мелкий логотип',
        frame: 'light',
        explainOk: 'Верно. Ниже минимального размера знак теряется.',
        explainBad: 'Нельзя. Держи размер и охранные поля.'
      },
      {
        id: 5,
        title: 'Чужой градиент',
        correct: 'no',
        src: 'dont/dont_8.svg',
        alt: 'Пример: логотип в чужих цветах',
        frame: 'light',
        explainOk: 'Верно. Свои градиенты вне бренда.',
        explainBad: 'Нельзя. Цвета только из фирменной палитры.'
      }
    ]
  ];

  const EXPAND_MS = 1200;
  // текст после того, как круг стал непрозрачным
  const OPAQUE_MS = 400;
  // крайние полосы как на схеме; центр — мёртвая зона
  const ZONE = 0.26;
  // полный круг за ~1.35с удержания; уход из зоны — медленное сжатие
  const HOLD_FILL_SEC = 1.35;
  const FADE_SEC = 0.8;
  const MOVE_SCALE = 1.15;

  const progress = document.getElementById('quizProgress');
  const qnum = document.getElementById('quizQnum');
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

  let questions = [];
  let setIndex = -1;
  let index = 0;
  let score = 0;
  let locked = false;
  let lastChoice = null;
  let side = null; // 'left' | 'right' | null
  let zone = null; // зона курсора сейчас
  let radius = 0;
  let lastClientX = null;
  let holdRaf = 0;
  let holdTs = 0;
  let fadeRaf = 0;
  let fadeTs = 0;
  let expandTimer = 0;
  let opaqueTimer = 0;
  const answers = [];

  function pickQuizSet() {
    if (quizSets.length === 1) {
      setIndex = 0;
      questions = quizSets[0];
      return;
    }
    let next = Math.floor(Math.random() * quizSets.length);
    if (next === setIndex) next = (next + 1) % quizSets.length;
    setIndex = next;
    questions = quizSets[setIndex];
  }

  function maxRadius() {
    // max = ширина зоны активации
    return Math.max(1, card.clientWidth * ZONE);
  }

  function expandRadius() {
    // радиус = 150% ширины экрана
    return window.innerWidth * 1.5;
  }

  function setRadius(el, r) {
    const size = Math.max(0, r) * 2;
    el.style.width = `${size}px`;
    el.style.height = `${size}px`;
  }

  function circleFor(which) {
    return which === 'left' ? circleYes : circleNo;
  }

  function paintCircle() {
    if (side === 'left') {
      setRadius(circleYes, radius);
      setRadius(circleNo, 0);
    } else if (side === 'right') {
      setRadius(circleNo, radius);
      setRadius(circleYes, 0);
    } else {
      setRadius(circleYes, 0);
      setRadius(circleNo, 0);
    }
  }

  function applySideClasses(next) {
    card.classList.toggle('is-left', next === 'left');
    card.classList.toggle('is-right', next === 'right');
  }

  function clearSide() {
    side = null;
    radius = 0;
    card.classList.remove('is-left', 'is-right');
    circleYes.classList.remove('is-live');
    circleNo.classList.remove('is-live');
    paintCircle();
  }

  function setLive(active) {
    circleYes.classList.toggle('is-live', active && side === 'left');
    circleNo.classList.toggle('is-live', active && side === 'right');
  }

  function stopHoldLoop() {
    if (holdRaf) cancelAnimationFrame(holdRaf);
    holdRaf = 0;
    holdTs = 0;
    setLive(false);
  }

  function stopFadeLoop() {
    if (fadeRaf) cancelAnimationFrame(fadeRaf);
    fadeRaf = 0;
    fadeTs = 0;
  }

  function holdTick(ts) {
    if (locked || !zone || !side || zone !== side || reduced.matches) {
      holdRaf = 0;
      holdTs = 0;
      setLive(false);
      return;
    }
    holdRaf = requestAnimationFrame(holdTick);

    if (!holdTs) holdTs = ts;
    const dt = Math.min(0.05, (ts - holdTs) / 1000);
    holdTs = ts;

    const max = maxRadius();
    radius = Math.min(max, radius + (max / HOLD_FILL_SEC) * dt);
    setLive(true);
    paintCircle();
  }

  function fadeTick(ts) {
    if (locked || zone) {
      stopFadeLoop();
      return;
    }
    fadeRaf = requestAnimationFrame(fadeTick);
    if (!side || radius <= 0) {
      clearSide();
      stopFadeLoop();
      return;
    }

    if (!fadeTs) fadeTs = ts;
    const dt = Math.min(0.05, (ts - fadeTs) / 1000);
    fadeTs = ts;

    const max = maxRadius();
    radius = Math.max(0, radius - (max / FADE_SEC) * dt);
    setLive(false);
    paintCircle();

    if (radius <= 1) {
      clearSide();
      stopFadeLoop();
    }
  }

  function ensureHoldLoop() {
    if (locked || reduced.matches) return;
    stopFadeLoop();
    if (!holdRaf) {
      holdTs = 0;
      holdRaf = requestAnimationFrame(holdTick);
    }
  }

  function startFadeOut() {
    if (locked) return;
    zone = null;
    lastClientX = null;
    stopHoldLoop();
    if (!side || radius <= 0) {
      clearSide();
      return;
    }
    if (reduced.matches) {
      clearSide();
      return;
    }
    if (!fadeRaf) {
      fadeTs = 0;
      fadeRaf = requestAnimationFrame(fadeTick);
    }
  }

  function zoneFromX(localX, width) {
    const leftEnd = width * ZONE;
    const rightStart = width * (1 - ZONE);
    if (localX <= leftEnd) return 'left';
    if (localX >= rightStart) return 'right';
    return null;
  }

  function resetCircles() {
    stopHoldLoop();
    stopFadeLoop();
    window.clearTimeout(expandTimer);
    window.clearTimeout(opaqueTimer);
    zone = null;
    lastClientX = null;
    clearSide();
    card.classList.remove('is-expanding', 'is-answered');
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
    window.clearTimeout(opaqueTimer);
    const q = questions[index];
    locked = false;
    lastChoice = null;
    card.hidden = false;
    result.hidden = true;
    closeFeedback();
    resetCircles();
    if (progress) progress.textContent = `${index + 1} / ${questions.length}`;
    qnum.textContent = `вопрос №${index + 1}`;
    qnum.hidden = false;
    const frame = q.frame || 'dark';
    stage.innerHTML = `
      <div class="mock mock-frame">
        <div class="example-frame example-frame-${frame}">
          <img class="example" src="${q.src}" alt="${q.alt}"/>
        </div>
      </div>`;
    nextBtn.textContent = index === questions.length - 1 ? 'К результату' : 'Дальше';
  }

  function updateHover(clientX) {
    if (locked) return;
    const rect = card.getBoundingClientRect();
    const localX = clientX - rect.left;
    const nextZone = zoneFromX(localX, rect.width);
    const max = maxRadius();
    const dx = lastClientX == null ? 0 : clientX - lastClientX;
    lastClientX = clientX;
    zone = nextZone;

    // выход из зоны — медленно схлопнуть, как будто не выбирали
    if (!nextZone) {
      if (side && radius > 0) startFadeOut();
      else stopHoldLoop();
      return;
    }

    stopFadeLoop();

    // смена на противоположный ответ — сброс и рост с нуля
    if (side && nextZone !== side) {
      setRadius(circleFor(side), 0);
      side = nextZone;
      radius = reduced.matches ? max * 0.35 : max * 0.06;
      applySideClasses(side);
      ensureHoldLoop();
      paintCircle();
      return;
    }

    if (!side) {
      side = nextZone;
      radius = reduced.matches ? max * 0.35 : max * 0.06;
      applySideClasses(side);
      ensureHoldLoop();
      paintCircle();
      return;
    }

    // движение к противоположному ответу уменьшает круг
    if (dx !== 0) {
      const towardOpposite =
        (side === 'left' && dx > 0) ||
        (side === 'right' && dx < 0);
      const towardSame =
        (side === 'left' && dx < 0) ||
        (side === 'right' && dx > 0);

      if (towardOpposite) {
        radius = Math.max(0, radius - Math.abs(dx) * MOVE_SCALE);
        if (radius <= 1) {
          clearSide();
          stopHoldLoop();
          return;
        }
        paintCircle();
      } else if (towardSame) {
        radius = Math.min(max, radius + Math.abs(dx) * MOVE_SCALE);
        paintCircle();
      }
    }

    ensureHoldLoop();
  }

  function onAnswer(choice) {
    if (locked) return;
    locked = true;
    lastChoice = choice;
    stopHoldLoop();
    stopFadeLoop();

    const q = questions[index];
    const ok = choice === q.correct;
    const isYes = choice === 'yes';
    const active = isYes ? circleYes : circleNo;
    const other = isYes ? circleNo : circleYes;
    const full = expandRadius();

    circleYes.classList.remove('is-live');
    circleNo.classList.remove('is-live');

    card.classList.add('is-expanding');
    card.classList.toggle('is-left', isYes);
    card.classList.toggle('is-right', !isYes);

    setRadius(other, 0);
    // следующий кадр — чтобы transition поймал рост и смену фона
    requestAnimationFrame(() => {
      setRadius(active, full);
    });
    side = isYes ? 'left' : 'right';
    radius = full;

    verdict.textContent = ok ? 'Верно' : 'Неверно';
    feedbackText.textContent = ok ? q.explainOk : q.explainBad;

    const finishExpand = () => {
      card.classList.remove('is-expanding');
      card.classList.add('is-answered');
    };

    const showText = () => {
      openFeedback();
      retryBtn.focus();
    };

    if (reduced.matches) {
      setRadius(active, full);
      finishExpand();
      showText();
    } else {
      // сначала непрозрачность 100%, потом текст; круг может ещё расти
      opaqueTimer = window.setTimeout(showText, OPAQUE_MS);
      expandTimer = window.setTimeout(finishExpand, EXPAND_MS);
    }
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
    qnum.hidden = true;
    if (progress) progress.textContent = 'готово';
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
    startFadeOut();
  });

  hotspots.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-answer]');
    if (!btn || locked) return;
    onAnswer(btn.dataset.answer);
  });

  hotspots.addEventListener('pointerdown', (e) => {
    if (locked) return;
    updateHover(e.clientX);
  });

  hotspots.addEventListener('pointerup', (e) => {
    // на таче отпускание = выход из зоны → медленное исчезновение
    if (e.pointerType === 'touch') startFadeOut();
  });

  retryBtn.addEventListener('click', () => {
    window.clearTimeout(expandTimer);
    window.clearTimeout(opaqueTimer);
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
    pickQuizSet();
    showQuestion();
    document.getElementById('quiz').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  pickQuizSet();
  showQuestion();
})();
