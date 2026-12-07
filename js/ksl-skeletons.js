/* Layout-shaped loading placeholders for live CMS content. */
(function () {
    "use strict";

    function count(n, fallback) {
        var value = parseInt(n, 10);
        if (!isFinite(value) || value < 1) return fallback;
        return Math.min(value, 12);
    }

    function repeat(times, fn) {
        var html = "";
        var i;
        for (i = 0; i < times; i += 1) {
            html += fn(i);
        }
        return html;
    }

    function feedCardSkel() {
        return (
            '<div class="ksl-skel-card ksl-skel-feed-card" aria-hidden="true">' +
            '<span class="ksl-skel-block ksl-skel-feed-photo"></span>' +
            '<span class="ksl-skel-feed-body">' +
            '<span class="ksl-skel-line ksl-skel-pill"></span>' +
            '<span class="ksl-skel-line ksl-skel-title"></span>' +
            '<span class="ksl-skel-line ksl-skel-meta"></span>' +
            "</span></div>"
        );
    }

    function eventPackSkel() {
        return (
            '<article class="ksl-skel-card ksl-skel-event-pack" aria-hidden="true">' +
            '<span class="ksl-skel-block ksl-skel-event-photo"></span>' +
            '<span class="ksl-skel-event-body">' +
            '<span class="ksl-skel-line ksl-skel-chip"></span>' +
            '<span class="ksl-skel-line ksl-skel-title"></span>' +
            '<span class="ksl-skel-line ksl-skel-meta"></span>' +
            '<span class="ksl-skel-line ksl-skel-meta is-short"></span>' +
            "</span></article>"
        );
    }

    function projectCardSkel() {
        return (
            '<article class="ksl-skel-card ksl-skel-project" aria-hidden="true">' +
            '<span class="ksl-skel-block ksl-skel-project-photo"></span>' +
            '<span class="ksl-skel-project-copy">' +
            '<span class="ksl-skel-line ksl-skel-title"></span>' +
            '<span class="ksl-skel-line"></span>' +
            '<span class="ksl-skel-line is-short"></span>' +
            '<span class="ksl-skel-line ksl-skel-btn"></span>' +
            "</span></article>"
        );
    }

    function serviceCardSkel() {
        return (
            '<div class="col-lg-4 col-md-6" aria-hidden="true">' +
            '<div class="ksl-skel-card ksl-skel-service">' +
            '<span class="ksl-skel-block ksl-skel-service-img"></span>' +
            '<span class="ksl-skel-service-text">' +
            '<span class="ksl-skel-line ksl-skel-title"></span>' +
            '<span class="ksl-skel-line"></span>' +
            '<span class="ksl-skel-line"></span>' +
            '<span class="ksl-skel-line ksl-skel-btn"></span>' +
            "</span></div></div>"
        );
    }

    function productCardSkel() {
        return (
            '<div class="col-lg-4 col-md-6" aria-hidden="true">' +
            '<article class="ksl-skel-card ksl-skel-product">' +
            '<span class="ksl-skel-block ksl-skel-product-media"></span>' +
            '<span class="ksl-skel-product-body">' +
            '<span class="ksl-skel-line ksl-skel-eyebrow"></span>' +
            '<span class="ksl-skel-line ksl-skel-title"></span>' +
            '<span class="ksl-skel-line"></span>' +
            '<span class="ksl-skel-line is-short"></span>' +
            "</span></article></div>"
        );
    }

    function galleryItemSkel() {
        return (
            '<figure class="ksl-skel-card ksl-skel-gallery-item" aria-hidden="true">' +
            '<span class="ksl-skel-block ksl-skel-gallery-photo"></span>' +
            '<span class="ksl-skel-line ksl-skel-caption"></span>' +
            "</figure>"
        );
    }

    function documentRowSkel() {
        return (
            '<div class="ksl-skel-card ksl-skel-document" aria-hidden="true">' +
            '<span class="ksl-skel-line ksl-skel-title"></span>' +
            '<span class="ksl-skel-line ksl-skel-meta"></span>' +
            '<span class="ksl-skel-line ksl-skel-btn"></span>' +
            "</div>"
        );
    }

    function faqItemSkel() {
        return (
            '<div class="ksl-skel-card ksl-skel-faq-item" aria-hidden="true">' +
            '<span class="ksl-skel-line ksl-skel-title"></span>' +
            '<span class="ksl-skel-line"></span>' +
            '<span class="ksl-skel-line is-short"></span>' +
            "</div>"
        );
    }

    function careerCardSkel() {
        return (
            '<article class="ksl-skel-card ksl-skel-career" aria-hidden="true">' +
            '<span class="ksl-skel-line ksl-skel-title"></span>' +
            '<span class="ksl-skel-line ksl-skel-meta"></span>' +
            '<span class="ksl-skel-line"></span>' +
            '<span class="ksl-skel-line is-short"></span>' +
            "</article>"
        );
    }

    function staffCardSkel() {
        return (
            '<article class="ksl-skel-card ksl-skel-staff" aria-hidden="true">' +
            '<span class="ksl-skel-block ksl-skel-staff-photo"></span>' +
            '<span class="ksl-skel-staff-copy">' +
            '<span class="ksl-skel-line ksl-skel-meta"></span>' +
            '<span class="ksl-skel-line ksl-skel-title"></span>' +
            '<span class="ksl-skel-line"></span>' +
            "</span></article>"
        );
    }

    function catalogPageSkel() {
        return (
            '<div class="ksl-skel-catalog" aria-hidden="true">' +
            '<div class="ksl-skel-tabs">' +
            repeat(4, function () {
                return '<span class="ksl-skel-block ksl-skel-tab"></span>';
            }) +
            "</div>" +
            '<header class="ksl-skel-catalog-head">' +
            '<span class="ksl-skel-line ksl-skel-title"></span>' +
            '<span class="ksl-skel-line"></span>' +
            "</header>" +
            '<div class="ksl-skel-project-grid">' +
            repeat(4, projectCardSkel) +
            "</div></div>"
        );
    }

    function articleDetailSkel() {
        return (
            '<div class="ksl-skel-article" aria-hidden="true">' +
            repeat(4, function () {
                return '<span class="ksl-skel-line"></span>';
            }) +
            '<span class="ksl-skel-line is-short"></span>' +
            "</div>"
        );
    }

    var templates = {
        "feed-grid": function (n) {
            return (
                '<div class="ksl-skel-root ksl-feed-grid" role="status" aria-label="Loading">' +
                repeat(count(n, 3), feedCardSkel) +
                "</div>"
            );
        },
        "event-pack": function (n) {
            return (
                '<div class="ksl-skel-root ksl-event-pack-grid" role="status" aria-label="Loading events">' +
                repeat(count(n, 3), eventPackSkel) +
                "</div>"
            );
        },
        "project-cards": function (n) {
            return (
                '<div class="ksl-skel-root ksl-skel-project-grid ksl-project-grid" role="status" aria-label="Loading projects">' +
                repeat(count(n, 4), projectCardSkel) +
                "</div>"
            );
        },
        "catalog-page": function () {
            return '<div class="ksl-skel-root" role="status" aria-label="Loading">' + catalogPageSkel() + "</div>";
        },
        "service-cards": function (n) {
            return (
                '<div class="ksl-skel-root row g-4 ksl-services-grid" role="status" aria-label="Loading services">' +
                repeat(count(n, 6), serviceCardSkel) +
                "</div>"
            );
        },
        "product-grid": function (n) {
            return (
                '<div class="ksl-skel-root row g-4 product-grid" role="status" aria-label="Loading products">' +
                repeat(count(n, 6), productCardSkel) +
                "</div>"
            );
        },
        "gallery-grid": function (n) {
            return (
                '<div class="ksl-skel-root ksl-gallery-grid" role="status" aria-label="Loading gallery">' +
                repeat(count(n, 8), galleryItemSkel) +
                "</div>"
            );
        },
        "document-list": function (n) {
            return (
                '<div class="ksl-skel-root ksl-skel-document-list" role="status" aria-label="Loading documents">' +
                repeat(count(n, 5), documentRowSkel) +
                "</div>"
            );
        },
        "faq-list": function (n) {
            return (
                '<div class="ksl-skel-root" role="status" aria-label="Loading questions">' +
                '<span class="ksl-skel-line ksl-skel-section-title"></span>' +
                repeat(count(n, 5), faqItemSkel) +
                "</div>"
            );
        },
        "career-list": function (n) {
            return (
                '<div class="ksl-skel-root ksl-skel-career-list" role="status" aria-label="Loading roles">' +
                repeat(count(n, 3), careerCardSkel) +
                "</div>"
            );
        },
        "staff-grid": function (n) {
            return (
                '<div class="ksl-skel-root board-grid" role="status" aria-label="Loading people">' +
                repeat(count(n, 6), staffCardSkel) +
                "</div>"
            );
        },
        "article-detail": function () {
            return '<div class="ksl-skel-root" role="status" aria-label="Loading story">' + articleDetailSkel() + "</div>";
        },
        block: function () {
            return '<div class="ksl-skel-root ksl-skel-block is-tall" role="status" aria-label="Loading"></div>';
        }
    };

    function emptyState(title, message, actionsHtml) {
        return (
            '<section class="ksl-empty-state" role="status">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="m15.5 15.5 5 5"></path></svg>' +
            "<h3>" + String(title || "Content unavailable") + "</h3>" +
            "<p>" + String(message || "Try again in a moment.") + "</p>" +
            (actionsHtml ? '<div class="ksl-empty-state-actions">' + actionsHtml + "</div>" : "") +
            "</section>"
        );
    }

    function errorState(title, message, retryAttr) {
        var retry = retryAttr
            ? '<button class="btn btn-primary" type="button" data-ksl-retry="' + String(retryAttr) + '">Try again</button>'
            : '<button class="btn btn-primary" type="button" data-ksl-reload>Try again</button>';
        return emptyState(title || "Could not load this content", message || "Check your connection, then try again.", retry);
    }

    function mount(el, type, amount) {
        if (!el) return;
        var key = type || el.getAttribute("data-ksl-skeleton") || "block";
        var fn = templates[key] || templates.block;
        var n = amount != null ? amount : el.getAttribute("data-ksl-skeleton-count");
        var html = fn(n);
        if (
            html.indexOf("ksl-skel-root") !== -1 &&
            (el.classList.contains("row") ||
                el.classList.contains("product-grid") ||
                el.classList.contains("ksl-feed-grid") ||
                el.classList.contains("ksl-event-pack-grid") ||
                el.classList.contains("ksl-gallery-grid"))
        ) {
            html = html.replace(/^<div class="ksl-skel-root[^"]*"[^>]*>/, "").replace(/<\/div>\s*$/, "");
        }
        el.classList.add("ksl-skeleton-host");
        el.setAttribute("aria-busy", "true");
        el.innerHTML = html;
    }

    function clear(el) {
        if (!el) return;
        el.classList.remove("ksl-skeleton-host");
        el.removeAttribute("aria-busy");
    }

    function boot() {
        document.querySelectorAll("[data-ksl-skeleton]:not(.is-live)").forEach(function (el) {
            if (el.getAttribute("data-ksl-skel-mounted") === "1") return;
            if (el.querySelector(".ksl-skel-root")) return;
            mount(el, el.getAttribute("data-ksl-skeleton"));
            el.setAttribute("data-ksl-skel-mounted", "1");
        });
    }

    window.KSL_SKELETONS = {
        mount: mount,
        clear: clear,
        boot: boot,
        empty: emptyState,
        error: errorState,
        templates: templates
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", boot);
    } else {
        boot();
    }
})();