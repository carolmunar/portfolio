/* ─────────────────────────────────────────────────────────
   Floating section menu — case study pages
   ─────────────────────────────────────────────────────────
   Styles live in alphin.css ("FLOATING SECTION MENU").

   WHAT THIS SCRIPT DOES
   1. Reads every <section class="cs-section"> and its <h2>
      (Problem, Solution, Impact, Learnings… whatever the page has).
   2. Builds the menu card with one link per section.
   3. Shows the card once you scroll down to the first section.
   4. Marks the section you're currently reading as "active".
   5. Clicking an item scrolls smoothly to that section.
──────────────────────────────────────────────────────────── */

(function () {
    var sections = document.querySelectorAll('.cs-section');
    if (!sections.length) return;   /* not a case study page */

    /* Leave a little room above a section when we scroll to it,
       so its title isn't hidden under the fixed header (73px). */
    var HEADER_OFFSET = 96;

    /* ── 1 + 2. Build the menu ── */
    var nav = document.createElement('nav');
    nav.className = 'cs-nav';
    nav.setAttribute('aria-label', 'Case study sections');

    var items = [];

    sections.forEach(function (section) {
        var heading = section.querySelector('h2');
        if (!heading) return;

        var label = heading.textContent.trim();

        /* Give the section an id (e.g. "problem") so it can be linked to */
        if (!section.id) {
            section.id = label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        }

        var link = document.createElement('a');
        link.href = '#' + section.id;
        link.textContent = label;
        nav.appendChild(link);

        items.push({ section: section, link: link });
    });

    document.body.appendChild(nav);

    /* Tells alphin.css the menu exists, so it can hide the grey
       section titles on desktop (the menu replaces them there) */
    document.documentElement.classList.add('has-cs-nav');


    /* ── Liquid Glass: light follows the mouse ──
       Tells the CSS (.cs-nav::after) where the pointer is, so the glow
       sits under your cursor, like Apple's glass lighting up on touch. */
    nav.addEventListener('pointermove', function (e) {
        var r = nav.getBoundingClientRect();
        nav.style.setProperty('--glass-x', (e.clientX - r.left) + 'px');
        nav.style.setProperty('--glass-y', (e.clientY - r.top) + 'px');
    });


    /* ── Liquid Glass: lensing (Chrome & Edge only) ──
       Real glass BENDS light near its edges. We fake it with an SVG
       "displacement map": a small picture where each pixel's colour says
       how far to shift what's behind the glass. Near the edges the shift
       points inward, so your work looks refracted at the rim; in the
       middle there is no shift, so it stays clear.
       Only Chromium browsers can apply SVG filters to what's BEHIND an
       element; Safari/Firefox simply keep the CSS glass. */
    var LENS_EDGE  = 14;   /* TUNE: how wide the bending rim is (px) */
    var LENS_FORCE = 22;   /* TUNE: how strongly light bends (0 = off) */

    var canLens = !!navigator.userAgentData &&      /* Chromium only */
        !window.matchMedia('(prefers-reduced-transparency: reduce)').matches &&
        !window.matchMedia('(prefers-contrast: more)').matches;

    function buildLens() {
        var w = nav.offsetWidth, h = nav.offsetHeight;
        if (!w || !h) return;

        /* 1. Paint the displacement map. Red = sideways shift,
              green = up/down shift, 128 = no shift. */
        var canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        var ctx = canvas.getContext('2d');
        var img = ctx.createImageData(w, h);
        function edge(d) {                 /* 1 at the rim → 0 inside */
            var t = 1 - Math.min(d, LENS_EDGE) / LENS_EDGE;
            return t * t;                  /* curved, like a lens */
        }
        for (var y = 0; y < h; y++) {
            for (var x = 0; x < w; x++) {
                var fx = edge(x) - edge(w - 1 - x);   /* left edge → look right */
                var fy = edge(y) - edge(h - 1 - y);   /* top edge → look down */
                var i = (y * w + x) * 4;
                img.data[i]     = 128 + fx * 127;
                img.data[i + 1] = 128 + fy * 127;
                img.data[i + 2] = 128;
                img.data[i + 3] = 255;
            }
        }
        ctx.putImageData(img, 0, 0);

        /* 2. Put it in an invisible SVG filter */
        var NS = 'http://www.w3.org/2000/svg';
        var svg = document.getElementById('cs-glass-svg');
        if (!svg) {
            svg = document.createElementNS(NS, 'svg');
            svg.id = 'cs-glass-svg';
            svg.setAttribute('aria-hidden', 'true');
            svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
            document.body.appendChild(svg);
        }
        svg.innerHTML =
            '<filter id="cs-glass-lens" filterUnits="userSpaceOnUse" ' +
                'x="0" y="0" width="' + w + '" height="' + h + '" ' +
                'color-interpolation-filters="sRGB">' +
              '<feImage href="' + canvas.toDataURL() + '" x="0" y="0" ' +
                'width="' + w + '" height="' + h + '" result="map"/>' +
              '<feDisplacementMap in="SourceGraphic" in2="map" ' +
                'scale="' + LENS_FORCE + '" xChannelSelector="R" yChannelSelector="G"/>' +
            '</filter>';

        /* 3. Use it. No blur here on purpose: in Chrome, adding blur
              after the lens washes the glass out to plain white, and
              without it your work stays visible through the menu. */
        nav.style.backdropFilter =
            'url(#cs-glass-lens) saturate(150%) brightness(1.06)';
    }

    if (canLens) {
        buildLens();
        /* the card's size depends on the font, so rebuild once it loads */
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(buildLens);
        window.addEventListener('resize', buildLens);
    }


    /* ── 5. Smooth scroll on click ──
       (instant jump for people who asked for reduced motion) */
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    items.forEach(function (item) {
        item.link.addEventListener('click', function (e) {
            e.preventDefault();
            var top = item.section.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
            window.scrollTo({ top: top, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
            history.replaceState(null, '', '#' + item.section.id);
        });
    });


    /* ── 3 + 4. Show the menu + highlight the current section ──
       "Current" = the last section whose top has passed the
       middle of the screen. Re-checked on every scroll (it's only a
       few measurements, so this is cheap). */
    function update() {
        var middle = window.innerHeight * 0.5;
        var current = null;

        items.forEach(function (item) {
            if (item.section.getBoundingClientRect().top <= middle) current = item;
        });

        /* Visible as soon as the first section starts entering the
           screen (Default state: all black), then Active once that
           section reaches the middle. Stays visible to the end. */
        var firstTop = items.length ? items[0].section.getBoundingClientRect().top : Infinity;

        /* …but wait until the page title has scrolled above the menu.
           On the About page the first section is already on screen when
           the page opens, and the menu would cover "Based in". */
        var titleArea = document.querySelector('.cs-title-area');
        var titleGone = !titleArea ||
            titleArea.getBoundingClientRect().bottom <= nav.getBoundingClientRect().top;

        nav.classList.toggle('is-visible', titleGone && firstTop <= window.innerHeight * 0.9);

        /* Active state */
        nav.classList.toggle('has-active', current !== null);
        items.forEach(function (item) {
            var isCurrent = item === current;
            item.link.classList.toggle('is-active', isCurrent);
            if (isCurrent) {
                item.link.setAttribute('aria-current', 'true');
            } else {
                item.link.removeAttribute('aria-current');
            }
        });
    }

    window.addEventListener('scroll', update, { passive: true });

    window.addEventListener('resize', update);

    /* Images and videos load AFTER this script runs and push the
       sections down. Re-check whenever the page's height changes,
       and once more when everything has finished loading. */
    window.addEventListener('load', update);
    if ('ResizeObserver' in window) {
        new ResizeObserver(update).observe(document.body);
    }

    update();
}());
