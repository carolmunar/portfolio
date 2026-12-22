/* ============================================================
   CASE STUDY EVENTS FOR POSTHOG
   Loaded on every case study page. PostHog already records visits
   and clicks by itself; these two get their own name because they
   are the ones worth following in a chart:

   say_hola_clicked       "Say Hola!" in the header (same name as on
                          the homepage, so they are counted together)
   elternpop_site_clicked "Visit elternpop.com"

   The camera finder sends its own events from rebuy-finder.js.
   ============================================================ */
(function () {
    // One listener for the whole page: it checks which link was clicked
    document.addEventListener('click', function (event) {
        // If PostHog didn't load (an ad blocker, for example), do nothing
        if (typeof posthog === 'undefined') return;

        var link = event.target.closest('a[href]');
        if (!link) return;

        if (link.protocol === 'mailto:') {
            posthog.capture('say_hola_clicked', { element: 'case_study' });
        } else if (/(^|\.)elternpop\.com$/.test(link.hostname)) {
            posthog.capture('elternpop_site_clicked');
        }
    });
}());
