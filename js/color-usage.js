/* Назначение палитр. Подключать после captain.js, не изменяет OrpheusState. */
(() => {
    'use strict';
    const options = document.getElementById('paletteOptions');
    const preview = document.getElementById('colorPreview');
    const state = window.OrpheusState;
    if (!options || !preview || !state) return;

    const usage = {
        acid: {
            name: 'Acid Stage',
            purpose: 'Сайт и брендбук',
            description: 'Основная палитра для официального сайта, интерактивного брендбука, навигации и элементов веб-интерфейса.',
            accent: '#B6FF00'
        },
        digital: {
            name: 'Digital Pop',
            purpose: 'Анонсы и социальные сети',
            description: 'Дополнительная палитра для информационных материалов: публикаций в социальных сетях, анонсов тренировок, расписаний, афиш мастер-классов и соревнований.',
            accent: '#FFF12B'
        },
        pink: {
            name: 'Pink Noise',
            purpose: 'Мерч и специальные проекты',
            description: 'Дополнительная палитра для мерча, стикеров, тематических мероприятий, лимитированных коллекций и творческих проектов студии.',
            accent: '#FF8DD1'
        }
    };

    function node(tag, className, content) {
        const el = document.createElement(tag);
        if (className) el.className = className;
        if (content) el.textContent = content;
        return el;
    }

    // Add a concise purpose directly inside the existing palette selection cards.
    function decorateCards() {
        for (const button of options.querySelectorAll('button[data-palette]')) {
            const item = usage[button.dataset.palette];
            if (!item || button.querySelector('.palette-purpose')) continue;
            const purpose = node('span', 'palette-purpose', item.purpose);
            button.insertBefore(purpose, button.querySelector('small'));
        }
    }

    // A compact explanation follows the selected palette.
    const information = node('div', 'palette-usage');
    information.setAttribute('role', 'status');
    information.setAttribute('aria-live', 'polite');

    const heading = node('div');
    heading.append(node('span', 'palette-usage-label', 'НАЗНАЧЕНИЕ'));
    const title = node('p', 'palette-usage-title');
    heading.append(title);

    const description = node('p', 'palette-usage-description');
    information.append(heading, description);
    options.after(information);

    // Usage guidelines below the live example, without changing its behaviour.
    const rules = node('section', 'palette-rules');
    const rulesTitle = node('h3', '', 'Правила использования');
    rulesTitle.id = 'paletteRulesTitle';
    rules.setAttribute('aria-labelledby', rulesTitle.id);
    const list = node('ul');
    const guidelines = [
        ['ОДНА ПАЛИТРА', 'Выбирай одну палитру для каждого носителя. Не смешивай акцентные цвета разных палитр без необходимости.'],
        ['КОНТРАСТ', 'Используй сочетания, при которых текст, логотип и основные элементы остаются читаемыми.'],
        ['МОНОХРОМ', 'При ограничениях печати или невозможности использования фирменных цветов применяй монохромную версию логотипа.']
    ];
    for (const [label, text] of guidelines) {
        const item = node('li');
        item.append(node('strong', '', label), document.createTextNode(text));
        list.append(item);
    }
    rules.append(rulesTitle, list);
    const footnote = preview.parentElement.querySelector('.footnote');
    (footnote || preview).after(rules);

    // Observe the existing shared palette, never replace or reset it.
    function render(s) {
        decorateCards();
        const item = usage[s.palette] || usage.acid;
        title.textContent = item.name.toUpperCase();
        description.textContent = item.description;
        information.style.setProperty('--usage-accent', item.accent);
    }
    state.subscribe(render);
})();
