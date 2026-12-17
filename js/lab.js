/* ============================================================
   HERO LAB — lab.js
   ─────────────────────────────────────────────────────────────
   Runs AFTER main.js, only on lab.html. It does four jobs:

   A. Control panel  — checkboxes add/remove fx-… classes on <body>
                        and remember them in localStorage.
   B. Parallax       — takes over main.js's parallax loop so it can
                        switch between the live depths ("before")
                        and the corrected depths (fx-depth).
   C. Effects that need JS — entrance replay, lamp swing on click,
                        light flicker, dark-mode light pool + shadow
                        direction, glitch once on scroll, reduced motion.
   D. Start-up.
   ============================================================ */
(function () {

    var body  = document.body;
    var hero  = document.querySelector('.hero');
    var lamp  = document.getElementById('lamp');
    var lampImg = lamp ? lamp.querySelector('img') : null;
    var lightSwitch = document.getElementById('lightswitch');

    var FX = ['fx-shadows', 'fx-depth', 'fx-idle', 'fx-entrance',
              'fx-darklight', 'fx-hover', 'fx-a11y'];

    var STORAGE_KEY = 'heroLab.v1';


    /* ========================================================
       A. CONTROL PANEL + SAVED STATE
       ======================================================== */

    var boxes        = document.querySelectorAll('.lab-panel [data-fx]');
    var reducedBox   = document.getElementById('lab-reduced');
    var replayBtn    = document.getElementById('lab-replay');
    var themeBtn     = document.getElementById('lab-theme');
    var beforeAfter  = document.getElementById('lab-beforeafter');

    /* Default: every improvement ON, reduced-motion simulation OFF */
    var state = { fx: {}, reduced: false };
    FX.forEach(function (f) { state.fx[f] = true; });

    /* Is there a control panel on this page?
       • YES (a lab page)  → restore your saved checkbox setup.
       • NO  (the homepage) → everything stays ON for every visitor,
                              and saved lab settings are ignored. */
    var hasPanel = !!document.querySelector('.lab-panel');

    if (hasPanel) {
        try {
            var saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
            if (saved && saved.fx) state = saved;
        } catch (e) { /* ignore broken saved data */ }
    }

    function save() {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
    }

    /* Push the state onto <body> and the checkboxes */
    function applyState() {
        FX.forEach(function (f) {
            body.classList.toggle(f, !!state.fx[f]);
        });
        boxes.forEach(function (box) {
            box.checked = !!state.fx[box.dataset.fx];
        });
        if (reducedBox) reducedBox.checked = !!state.reduced;
        updateReducedMotion();
        updateShadowDirections();
    }

    boxes.forEach(function (box) {
        box.addEventListener('change', function () {
            state.fx[box.dataset.fx] = box.checked;
            save();
            applyState();
            /* Turning Entrance on → show it straight away */
            if (box.dataset.fx === 'fx-entrance' && box.checked) playEntrance();
        });
    });

    if (reducedBox) {
        reducedBox.addEventListener('change', function () {
            state.reduced = reducedBox.checked;
            save();
            applyState();
        });
    }

    /* Before / After: if anything is on → turn everything off.
       If everything is off → turn everything on. */
    if (beforeAfter) {
        beforeAfter.addEventListener('click', function () {
            var anyOn = FX.some(function (f) { return state.fx[f]; });
            FX.forEach(function (f) { state.fx[f] = !anyOn; });
            save();
            applyState();
            if (!anyOn) playEntrance();
        });
    }

    if (replayBtn) replayBtn.addEventListener('click', playEntrance);

    /* Light / Dark: behaves exactly like clicking the light switch
       (sound, toggle, flicker, swing…). On touch screens main.js
       doesn't wire the switch up, so we toggle the class ourselves. */
    if (themeBtn) {
        themeBtn.addEventListener('click', function () {
            var touch = (typeof isTouchDevice !== 'undefined') && isTouchDevice;
            if (lightSwitch && !touch) {
                lightSwitch.click();
            } else {
                body.classList.toggle('dark-mode');
                onLightToggled();
            }
        });
    }


    /* ========================================================
       REDUCED MOTION
       Active when Accessibility (fx-a11y) is ON and either the
       OS asks for reduced motion or the "Simulate" box is ticked.
       ======================================================== */
    var reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    function isReduced() {
        return body.classList.contains('lab-rm');
    }

    function updateReducedMotion() {
        var on = !!state.fx['fx-a11y'] && (reduceQuery.matches || !!state.reduced);
        body.classList.toggle('lab-rm', on);
    }

    if (reduceQuery.addEventListener) {
        reduceQuery.addEventListener('change', updateReducedMotion);
    }


    /* ========================================================
       B. PARALLAX
       ─────────────────────────────────────────────────────────
       main.js has a list called parallaxItems and its own loop.
       We copy each element out of that list and set its "el" to
       null — main.js's loop skips null elements, so from now on
       only OUR loop moves things. That lets one loop do both:
         • fx-depth OFF → live depths, 10% per frame (as today)
         • fx-depth ON  → new depths, frame-rate independent
       ======================================================== */

    /* New depths (px of movement at the edge of the screen).
       Floor books are 22 — they stand on the floor in front of the shelf. */
    var NEW_DEPTH = [
        ['.portrait-frame', 7],  ['#lightswitch', 7],
        ['.bookshelf', 13],      ['#plant', 13], ['#plantsuculent', 13],
        ['.camera', 13],         ['.chiva', 13],
        ['.monstera', 12],       ['.lamp', 14],
        ['.armchair', 20],       ['#plantsmall', 20],
        ['#book', 22],           ['#book2', 22], ['.pulp-fiction', 22]
    ];

    var items = [];

    if (typeof parallaxItems !== 'undefined') {
        parallaxItems.forEach(function (item) {
            if (!item.el) return;
            var newDepth = item.depth;   /* fallback: unchanged (e.g. FullHD-only objects) */
            NEW_DEPTH.forEach(function (pair) {
                if (document.querySelector(pair[0]) === item.el) newDepth = pair[1];
            });
            items.push({
                el: item.el,
                oldDepth: item.depth,
                newDepth: newDepth,
                cx: item.cx,
                cy: item.cy
            });
            item.el = null;   /* hand this element over to the lab loop */
        });
    }

    var mouseX = 0;
    var mouseY = 0;

    document.addEventListener('mousemove', function (e) {
        if (window.innerWidth < 768) return;
        mouseX = (e.clientX / window.innerWidth  - 0.5) * 2;
        mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    document.addEventListener('mouseleave', function () {
        mouseX = 0;
        mouseY = 0;
    });

    var lastTime = performance.now();

    function tick(now) {
        /* dt = milliseconds since the last frame (capped, so a
           background tab doesn't make things jump when you return) */
        var dt = Math.min(now - lastTime, 100);
        lastTime = now;

        var depthOn = body.classList.contains('fx-depth');
        var reduced = isReduced();

        /* Frame-rate independent lerp:
           at 60fps k = 0.1 (same feel as today), at 120fps each
           step is smaller, so the total speed stays the same. */
        var k = depthOn ? 1 - Math.pow(0.9, dt / 16.67) : 0.1;

        items.forEach(function (it) {
            if (reduced) {
                it.cx = 0;
                it.cy = 0;
            } else {
                var depth = depthOn ? it.newDepth : it.oldDepth;
                it.cx += (mouseX * depth - it.cx) * k;
                it.cy += (mouseY * depth - it.cy) * k;
            }
            it.el.style.setProperty('--px', it.cx + 'px');
            it.el.style.setProperty('--py', it.cy + 'px');
        });

        stepLampSwing(dt);
        updatePool();

        requestAnimationFrame(tick);
    }


    /* ========================================================
       C1. ENTRANCE
       Adds .lab-entering to <body>; lab.css does the animation.
       Removed again after 1.6s so nothing lingers.
       ======================================================== */
    var entranceTimer = null;

    function playEntrance() {
        clearTimeout(entranceTimer);
        body.classList.remove('lab-entering');

        if (!body.classList.contains('fx-entrance') || isReduced()) return;

        void body.offsetWidth;            /* forces the browser to "forget" the old run */
        body.classList.add('lab-entering');

        /* Lamp: restart its idle sway with a 1s wait,
           so it first lowers on its cord, then starts swinging */
        if (lampImg) {
            lampImg.style.animation = 'none';
            void lampImg.offsetWidth;
            lampImg.style.animation = '';
            lampImg.style.animationDelay = '1s';
        }

        entranceTimer = setTimeout(function () {
            body.classList.remove('lab-entering');
        }, 1600);
    }


    /* ========================================================
       C2. LAMP SWING ON SWITCH CLICK (damped spring)
       Writes the CSS `rotate` property, which adds on top of the
       idle sway (that one uses `transform`).
       ======================================================== */
    var swingAngle = 0;     /* degrees */
    var swingSpeed = 0;     /* degrees per second */
    var SPRING     = 60;    /* stiffness — higher = faster back-and-forth */
    var DAMPING    = 5;     /* friction  — higher = settles sooner (~1.2s now) */

    function kickLamp() {
        if (!body.classList.contains('fx-idle') || isReduced()) return;
        swingSpeed += 40;   /* ≈ 4deg peak swing */
    }

    function stepLampSwing(dt) {
        if (!lampImg) return;
        if (swingAngle === 0 && swingSpeed === 0) return;

        var s = dt / 1000;
        var acceleration = -SPRING * swingAngle - DAMPING * swingSpeed;
        swingSpeed += acceleration * s;
        swingAngle += swingSpeed * s;

        /* Close enough to rest → stop and clean up */
        if (Math.abs(swingAngle) < 0.01 && Math.abs(swingSpeed) < 0.05) {
            swingAngle = 0;
            swingSpeed = 0;
            lampImg.style.rotate = '';
            return;
        }
        lampImg.style.rotate = swingAngle + 'deg';
    }


    /* ========================================================
       C3. LIGHT SWITCH → flicker + swing + shadow direction
       Runs after main.js's own click handler (it was added first),
       so .dark-mode is already toggled when this runs.
       ======================================================== */
    var flickerTimer = null;

    function onLightToggled() {
        if (body.classList.contains('fx-darklight') && !isReduced()) {
            body.classList.remove('lab-flicker');
            void body.offsetWidth;
            body.classList.add('lab-flicker');
            clearTimeout(flickerTimer);
            flickerTimer = setTimeout(function () {
                body.classList.remove('lab-flicker');
            }, 300);
        }
        kickLamp();
        updateShadowDirections();
    }

    if (lightSwitch) lightSwitch.addEventListener('click', onLightToggled);


    /* ========================================================
       C4. DARK MODE — light pool position + shadow direction
       ======================================================== */

    /* Builds the two overlay layers lab.css styles */
    var dimLayer  = document.createElement('div');
    var poolLayer = document.createElement('div');
    dimLayer.className  = 'lab-dim';
    poolLayer.className = 'lab-pool';
    dimLayer.setAttribute('aria-hidden', 'true');
    poolLayer.setAttribute('aria-hidden', 'true');
    if (hero) {
        hero.appendChild(dimLayer);
        hero.appendChild(poolLayer);
    }

    function darkLightActive() {
        return body.classList.contains('dark-mode') &&
               body.classList.contains('fx-darklight');
    }

    /* Where the light comes from: the bottom of the lamp shade.
       lamp.webp has ~6% empty space under the shade (measured). */
    function lampPoint() {
        var r = lamp.getBoundingClientRect();
        return {
            x: r.left + r.width / 2,
            y: r.bottom - r.height * 0.06
        };
    }

    /* TUNED BY EYE — how far below the shade the pool is centred,
       as a share of the hero height */
    var POOL_DROP = 0.14;

    function updatePool() {
        if (!hero || !lamp || !darkLightActive()) return;
        var h = hero.getBoundingClientRect();
        var p = lampPoint();
        hero.style.setProperty('--pool-x', (p.x - h.left) + 'px');
        hero.style.setProperty('--pool-y', (p.y - h.top + h.height * POOL_DROP) + 'px');
    }

    /* Objects that cast shadows */
    var shadowObjects = document.querySelectorAll(
        '#chair, #regal, #plantbig, #plantsmall, #book, #book2, #pulpfiction,' +
        '#frame, #lightswitch, #camera, #chiva, #plantsuculent, #plant'
    );

    /* Light mode: everyone uses the window direction from lab.css.
       Dark mode + Dark lighting: each object gets its own direction,
       pointing from the lamp shade through the object's centre. */
    function updateShadowDirections() {
        var dark = darkLightActive();
        var p = (dark && lamp) ? lampPoint() : null;

        shadowObjects.forEach(function (el) {
            if (!dark || !p) {
                el.style.removeProperty('--lab-dx');
                el.style.removeProperty('--lab-dy');
                return;
            }
            var r  = el.getBoundingClientRect();
            var dx = (r.left + r.width / 2) - p.x;
            var dy = (r.top + r.height / 2) - p.y;
            var len = Math.sqrt(dx * dx + dy * dy) || 1;
            /* 1.17 = same strength as the light-mode offset (0.6, 1) */
            el.style.setProperty('--lab-dx', (dx / len * 1.17).toFixed(3));
            el.style.setProperty('--lab-dy', (dy / len * 1.17).toFixed(3));
        });
    }

    window.addEventListener('resize', updateShadowDirections);


    /* ========================================================
       C5. ABOUT GLITCH — once when it scrolls into view, and on hover
       (only while Accessibility is on; otherwise the live loop runs)
       ======================================================== */
    var aboutTexts = document.querySelectorAll('.about-text');

    function glitch(el) {
        if (!body.classList.contains('fx-a11y') || isReduced()) return;
        el.classList.remove('lab-glitch');
        void el.offsetWidth;
        el.classList.add('lab-glitch');
    }

    aboutTexts.forEach(function (el) {
        /* Clean up when the single run finishes */
        el.addEventListener('animationend', function (e) {
            if (e.animationName === 'glitch-move') el.classList.remove('lab-glitch');
        });
        el.addEventListener('mouseenter', function () {
            if (!el.classList.contains('lab-glitch')) glitch(el);
        });
    });

    var aboutBlock = document.querySelector('.about-paragraphs');
    if (aboutBlock && 'IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) aboutTexts.forEach(glitch);
            });
        }, { threshold: 0.4 }).observe(aboutBlock);
    }


    /* ========================================================
       D. START-UP
       ======================================================== */
    applyState();

    /* Entrance:
       • lab page → plays on every load (so you can keep checking it)
       • homepage → plays once per visit (sessionStorage = "this tab, until closed").
         The tiny script at the top of index.html already hid the objects
         from the first paint if it's going to play. */
    var INTRO_KEY = 'heroIntroPlayed';
    var introPlayed = false;
    try { introPlayed = !!sessionStorage.getItem(INTRO_KEY); } catch (e) {}

    if (hasPanel || !introPlayed) {
        playEntrance();
        try { sessionStorage.setItem(INTRO_KEY, '1'); } catch (e) {}
    } else {
        body.classList.remove('lab-entering');
    }

    requestAnimationFrame(tick);

}());
