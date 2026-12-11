/* "same" loads live content from this website's own /api/public.
   The web server forwards that path privately. An empty string uses data/*.json. */
(function () {
    "use strict";
    var origin = "same";
    if (origin === "same") {
        document.documentElement.setAttribute("data-ksl-content-api", location.origin);
        return;
    }
    if (!origin) return;
    document.documentElement.setAttribute("data-ksl-content-api", origin.replace(/\/$/, ""));
})();
