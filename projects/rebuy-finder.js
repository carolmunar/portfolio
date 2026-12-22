/* ============================================================
   REBUY CAMERA FINDER: rebuy-finder.js
   ─────────────────────────────────────────────────────────────
   The visitor gets a camera and has to find it, using the same
   four steps as the live rebuy flow:
     1. brand   2. camera type   3. model group   4. photo cards

   HOW THE FILE IS ORGANISED
     1. CONTENT     the cameras and questions (edit texts here)
     2. MEMORY      what the visitor has picked so far
     3. DRAWING     turns the memory into what you see
     4. REACTIONS   what happens on click, hover and key press
   The styles live in rebuy-finder.css.
   ============================================================ */
(function () {
    const root = document.getElementById('camera-finder');
    if (!root) return;               // not on this page: do nothing

    /* ── 1. CONTENT ─────────────────────────────────────────── */
    const IMG = 'img/rebuy-cams/';
    const DSLR = 'DSLR', COMPACT = 'Compact system camera', SYSTEM = 'System camera';

    // One line per camera: name, photo, and the small grey labels
    const cam = (name, photo, ...tags) => ({ name, photo: IMG + photo + '.webp', tags });

    // The four cameras the visitor can be given.
    // "answer" must match a camera name in BRANDS below.
    const TARGETS = [
        { answer: 'Canon EOS 200D',  photo: IMG + 'your-200d.webp',  hint: 'The model name is on a small badge, next to the lens.' },
        { answer: 'Sony Alpha 58',   photo: IMG + 'sony-58.webp',    hint: 'Look under the α sign for the number.' },
        { answer: 'Nikon D7500',     photo: IMG + 'your-d7500.webp', hint: 'The model number is on the side, near the grip dial.' },
        { answer: 'Sony Alpha 6000', photo: IMG + 'sony-6000.webp',  hint: 'A tricky one: no number on the front. Compare the shape and colour.' }
    ];

    // The path. Each option has EITHER a "next" question OR "cameras" to show.
    const BRANDS = [
        { label: 'Canon', photo: IMG + 'canon-2000d.webp', next: { title: 'What type of camera is it?', options: [
            { label: DSLR, photo: IMG + 'canon-2000d.webp', next: { title: 'Which model do you have?', options: [
                { label: '1-digit (5D, 6D, 7D)', photo: IMG + 'canon-7d2.webp', cameras: [cam('Canon EOS 7D Mark II', 'canon-7d2', DSLR, '2014')] },
                { label: '2-digit (40D to 90D)', photo: IMG + 'canon-80d.webp', cameras: [cam('Canon EOS 80D', 'canon-80d', DSLR, '2016')] },
                { label: '3-digit (100D to 850D)', photo: IMG + 'canon-250d.webp', cameras: [
                    cam('Canon EOS 100D', 'canon-100d', DSLR, '2013'),
                    cam('Canon EOS 200D', 'canon-200d', DSLR, '2017'),
                    cam('Canon EOS 250D', 'canon-250d', DSLR, '2019'),
                    cam('Canon EOS 600D', 'canon-600d', DSLR, '2011'),
                    cam('Canon EOS 700D', 'canon-700d', DSLR, '2013'),
                    cam('Canon EOS 750D', 'canon-750d', DSLR, '2015'),
                    cam('Canon EOS 800D', 'canon-800d', DSLR, '2017'),
                    cam('Canon EOS 850D', 'canon-850d', DSLR, '2020')
                ] },
                { label: '4-digit (1000D to 4000D)', photo: IMG + 'canon-2000d.webp', cameras: [cam('Canon EOS 2000D', 'canon-2000d', DSLR, '2018')] }
            ] } },
            { label: COMPACT, photo: IMG + 'canon-compact.webp', cameras: [cam('Canon EOS M', 'canon-m', COMPACT, '2012')] },
            { label: SYSTEM, photo: IMG + 'canon-system.webp', cameras: [cam('Canon EOS R7', 'canon-r7', SYSTEM, '2022')] }
        ] } },
        { label: 'Nikon', photo: IMG + 'nikon-dslr.webp', next: { title: 'What type of camera is it?', options: [
            { label: DSLR, photo: IMG + 'nikon-dslr.webp', next: { title: 'Which model do you have?', options: [
                { label: '3-digit (D500 to D850)', photo: IMG + 'nikon-d500.webp', cameras: [
                    cam('Nikon D500', 'nikon-d500', DSLR, '2016'),
                    cam('Nikon D810', 'nikon-d810', DSLR, '2014')
                ] },
                { label: '4-digit (D3000 to D7500)', photo: IMG + 'nikon-d7000.webp', cameras: [
                    cam('Nikon D3400', 'nikon-d3400', DSLR, '2016'),
                    cam('Nikon D3500', 'nikon-d3500', DSLR, '2018'),
                    cam('Nikon D7000', 'nikon-d7000', DSLR, '2010'),
                    cam('Nikon D7500', 'nikon-dslr', DSLR, '2017')
                ] }
            ] } },
            { label: SYSTEM, photo: IMG + 'nikon-z5.webp', cameras: [cam('Nikon Z5', 'nikon-z5', SYSTEM, '2020')] }
        ] } },
        { label: 'Sony', photo: IMG + 'sony-58.webp', next: { title: 'What type of camera is it?', options: [
            { label: DSLR, photo: IMG + 'sony-58.webp', next: { title: 'Which model number do you have?', options: [
                { label: 'Alpha 77', photo: IMG + 'sony-58.webp', cameras: [] },
                { label: 'Alpha 68', photo: IMG + 'sony-58.webp', cameras: [] },
                { label: 'Alpha 58', photo: IMG + 'sony-58.webp', cameras: [cam('Sony Alpha 58', 'sony-58', DSLR, '2013')] }
            ] } },
            { label: COMPACT, photo: IMG + 'sony-compact.webp', cameras: [
                cam('Sony Alpha 5000', 'sony-5000', COMPACT, '2014'),
                cam('Sony Alpha 6000', 'sony-6000', COMPACT, '2014'),
                cam('Sony Alpha 6100', 'sony-6100', COMPACT, '2019')
            ] },
            { label: SYSTEM, photo: IMG + 'sony-6700.webp', cameras: [cam('Sony Alpha 6700', 'sony-6700', SYSTEM, '2023')] }
        ] } },
        { label: 'Fujifilm', photo: IMG + 'fuji-xs20.webp', next: { title: 'What type of camera is it?', options: [
            { label: SYSTEM, photo: IMG + 'fuji-xs20.webp', cameras: [cam('Fujifilm X-S20', 'fuji-xs20', SYSTEM, '2023')] }
        ] } }
    ];

    /* ── 2. MEMORY ──────────────────────────────────────────── */
    let targetIndex = 0;     // which camera the visitor was given
    let path = [];           // options picked so far, e.g. [Canon, DSLR]
    let selected = null;     // option highlighted but not confirmed yet
    let misses = 0;          // wrong cards tried
    let found = false;
    let started = false;     // has the visitor touched the demo yet?

    // Sends a named event to PostHog (does nothing if PostHog didn't load)
    function track(name, details) {
        if (typeof posthog !== 'undefined') posthog.capture(name, details);
    }

    const target = () => TARGETS[targetIndex];
    const last = () => path[path.length - 1];

    /* ── 3. DRAWING ─────────────────────────────────────────── */
    root.innerHTML = `
        <div class="finder-yours">
            <p class="finder-kicker">Your turn</p>
            <p class="finder-task">You want to sell this camera. Can you find it?</p>
            <div class="finder-photo">
                <img alt="The camera you are looking for">
                <div class="finder-lens" aria-hidden="true"></div>
            </div>
            <p class="finder-hint"></p>
            <div class="finder-thumbs" role="group" aria-label="Pick a camera to look for">
                ${TARGETS.map((t, i) => `<button type="button" data-target="${i}" aria-label="Camera ${i + 1}"><img src="${t.photo}" alt=""></button>`).join('')}
            </div>
        </div>
        <div class="finder-app">
            <div class="finder-bar"></div>
            <div class="finder-screen"></div>
            <p class="finder-message" role="status"></p>
        </div>`;

    const $ = (selector) => root.querySelector(selector);
    const photoBox = $('.finder-photo'), photo = $('.finder-photo img'), lens = $('.finder-lens');
    const bar = $('.finder-bar'), screen = $('.finder-screen'), message = $('.finder-message');

    function drawTarget() {
        photo.src = target().photo;
        lens.style.backgroundImage = `url("${target().photo}")`;
        $('.finder-hint').textContent = 'Hover or tap the photo to zoom in. ' + target().hint;
        root.querySelectorAll('[data-target]').forEach((button, i) =>
            button.setAttribute('aria-pressed', String(i === targetIndex)));
    }

    // The trail at the top: "Brand / Canon / DSLR". Each part goes back to that step.
    function drawBar() {
        const parts = [{ label: 'All brands' }, ...path];
        bar.innerHTML = parts.map((part, i) => (i === parts.length - 1)
            ? `<span aria-current="step">${part.label}</span>`
            : `<button type="button" data-goto="${i}">${part.label}</button><i aria-hidden="true">/</i>`).join('');
    }

    const cardsScreen = (cameras) => `
        <h3 tabindex="-1">Is your camera here?</h3>
        <div class="finder-cards">
            ${cameras.map((c) => `
                <button type="button" class="finder-card" data-camera="${c.name}">
                    <img src="${c.photo}" alt="">
                    <strong>${c.name}</strong>
                    <span class="finder-tags">${c.tags.map((t) => `<span>${t}</span>`).join('')}</span>
                    <span class="finder-choose">Choose</span>
                </button>`).join('')}
        </div>`;

    const emptyScreen = () => `
        <h3 tabindex="-1">Not in this demo</h3>
        <p class="finder-text">On rebuy you would see the ${last().label} here. Your camera is a different one, so go back and compare again.</p>
        <button type="button" class="finder-next" data-back>Go back</button>`;

    const brandScreen = () => `
        <h3 tabindex="-1">Which brand are you selling?</h3>
        <div class="finder-cards finder-brands">
            ${BRANDS.map((b, i) => `
                <button type="button" class="finder-card" data-brand="${i}">
                    <img src="${b.photo}" alt=""><strong>${b.label}</strong>
                </button>`).join('')}
        </div>`;

    const questionScreen = (question) => `
        <div class="finder-question">
            <div class="finder-preview">
                <img src="${last().photo}" alt=""><span>${last().label}</span>
            </div>
            <div>
                <h3 tabindex="-1">${question.title}</h3>
                <div class="finder-options">
                    ${question.options.map((o, i) => `<button type="button" data-option="${i}" aria-pressed="false">${o.label}</button>`).join('')}
                </div>
                <div class="finder-actions">
                    <button type="button" class="finder-back" data-back>Back</button>
                    <button type="button" class="finder-next" data-next disabled>Next</button>
                </div>
            </div>
        </div>`;

    const foundScreen = () => `
        <div class="finder-found">
            <img src="${target().photo}" alt="">
            <h3 tabindex="-1">You found it: ${target().answer}</h3>
            <p class="finder-text">${misses === 0 ? 'First try.' : misses === 1 ? 'One wrong card on the way.' : misses + ' wrong cards on the way.'}
                In the A/B test, 71.5% of sellers reached a camera page with this flow, up from 65.2%.</p>
            <button type="button" class="finder-next" data-another>Try another camera</button>
        </div>`;

    // moveFocus: after a click we move keyboard focus to the new title, so
    // screen reader and keyboard users know the screen changed.
    function draw(moveFocus) {
        selected = null;
        message.textContent = '';
        drawBar();

        if (found) screen.innerHTML = foundScreen();
        else if (!path.length) screen.innerHTML = brandScreen();
        else if (last().next) screen.innerHTML = questionScreen(last().next);
        else screen.innerHTML = last().cameras.length ? cardsScreen(last().cameras) : emptyScreen();

        // Restart the small entrance animation
        screen.classList.remove('is-entering');
        void screen.offsetWidth;
        screen.classList.add('is-entering');

        if (moveFocus) {
            screen.querySelector('h3').focus({ preventScroll: true });
            // On phones the new step can start above what you see: bring it back
            const app = $('.finder-app');
            if (app.getBoundingClientRect().top < 0) app.scrollIntoView({ block: 'start' });
        }
    }

    function startWith(index) {
        targetIndex = index;
        path = []; misses = 0; found = false;
        drawTarget();
    }

    /* ── 4. REACTIONS ───────────────────────────────────────── */

    // Big preview: shows the option you point at, or the selected one
    function preview(option) {
        const img = $('.finder-preview img'), label = $('.finder-preview span');
        if (!img) return;
        const shown = option || selected || last();
        img.src = shown.photo;
        label.textContent = shown.label;
    }

    const optionOf = (button) => last().next.options[button.dataset.option];

    // One listener for the whole demo; it checks what was clicked
    root.addEventListener('click', (event) => {
        const b = event.target.closest('button');
        if (!b) return;
        const d = b.dataset;

        // First click on any button of the demo: count it once per visit to the page
        if (!started) { started = true; track('finder_started'); }

        if ('target' in d) { startWith(Number(d.target)); draw(false); }
        else if ('another' in d) { startWith((targetIndex + 1) % TARGETS.length); draw(true); }
        else if ('goto' in d) { path = path.slice(0, Number(d.goto)); found = false; draw(true); }
        else if ('back' in d) { path.pop(); draw(true); }
        else if ('brand' in d) { path.push(BRANDS[d.brand]); draw(true); }
        else if ('next' in d) { path.push(selected); draw(true); }
        else if ('option' in d) {
            selected = optionOf(b);
            screen.querySelectorAll('[data-option]').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
            $('[data-next]').disabled = false;
            preview();
        }
        else if ('camera' in d) {
            if (d.camera === target().answer) {
                found = true;
                track('finder_completed', { camera: target().answer, wrong_cards: misses });
                draw(true);
                return;
            }
            misses += 1;
            message.textContent = `That is the ${d.camera}. Compare it with your photo and try again.`;
            b.querySelector('.finder-choose').textContent = 'Not this one';
            b.classList.remove('is-wrong');
            void b.offsetWidth;                  // lets the shake play again
            b.classList.add('is-wrong');
        }
    });

    screen.addEventListener('pointerover', (e) => {
        const b = e.target.closest('[data-option]');
        if (b && e.pointerType === 'mouse') preview(optionOf(b));
    });
    screen.addEventListener('pointerout', (e) => {
        if (e.target.closest('[data-option]') && e.pointerType === 'mouse') preview();
    });

    // Magnifying glass: a circle filled with the same photo, 2.4x bigger,
    // moved the opposite way so it shows the spot under the pointer.
    const ZOOM = 2.4;
    function moveLens(e) {
        const box = photo.getBoundingClientRect(), outer = photoBox.getBoundingClientRect();
        const x = e.clientX - box.left, y = e.clientY - box.top;
        if (x < 0 || y < 0 || x > box.width || y > box.height) return hideLens();
        const half = lens.offsetWidth / 2;
        lens.style.left = e.clientX - outer.left - half + 'px';
        lens.style.top = e.clientY - outer.top - half + 'px';
        lens.style.backgroundSize = `${box.width * ZOOM}px ${box.height * ZOOM}px`;
        lens.style.backgroundPosition = `${half - x * ZOOM}px ${half - y * ZOOM}px`;
        lens.classList.add('is-on');
    }
    function hideLens() { lens.classList.remove('is-on'); }
    photoBox.addEventListener('pointermove', moveLens);
    photoBox.addEventListener('pointerdown', moveLens);      // tap on phones
    photoBox.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') hideLens(); });

    startWith(0);
    draw(false);
})();
