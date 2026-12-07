/* Products. */
(function () {
    "use strict";

    var grid = document.querySelector(".product-grid");
    if (!grid || !window.KSL_CONTENT) {
        return;
    }

    if (window.KSL_SKELETONS) {
        window.KSL_SKELETONS.mount(grid, "product-grid", 6);
    }

    function escapeHtml(value) {
        return String(value == null ? "" : value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function safeUrl(value) {
        var url = String(value || "").trim();
        if (/^(https?:)?\/\//i.test(url) || /^[\w./#?=&%-]+$/.test(url)) {
            return url;
        }
        return "";
    }

    function specList(specs, className) {
        if (!specs || !specs.length) return "";
        return '<dl' + (className ? ' class="' + className + '"' : "") + ">" + specs.map(function (s) {
            return "<div><dt>" + escapeHtml(s.label) + "</dt><dd>" + escapeHtml(s.value) + "</dd></div>";
        }).join("") + "</dl>";
    }

    function card(item) {
        var id = escapeHtml(item.slug) + "-details";
        var toggle = ' data-product-toggle="' + id + '" aria-controls="' + id + '" aria-expanded="false"';
        var hasExtra = item.extraSpecs && item.extraSpecs.length;
        return (
            '<div class="col-lg-4 col-md-6 ksl-reveal is-visible" data-cat="' + escapeHtml(item.category) + '" data-slug="' + escapeHtml(item.slug) + '">' +
            '<article class="product-card h-100">' +
            (item.image
                ? '<button class="product-media" type="button"' + toggle + '>' +
                  '<img src="' + escapeHtml(safeUrl(item.image)) + '" alt="' + escapeHtml(item.imageAlt || item.name) + '" loading="lazy" decoding="async">' +
                  '<span class="visually-hidden">View ' + escapeHtml(item.name) + " specifications</span></button>"
                : "") +
            '<div class="product-card-body">' +
            (item.eyebrow ? '<p class="product-eyebrow">' + escapeHtml(item.eyebrow) + "</p>" : "") +
            "<h2><button type=\"button\"" + toggle + ">" + escapeHtml(item.name) + "</button></h2>" +
            specList(item.keySpecs, "product-spec-list") +
            '<div class="product-actions">' +
            (hasExtra ? '<button class="btn btn-outline-primary product-details-toggle" type="button"' + toggle + ">View details</button>" : "") +
            '<a class="btn btn-primary" href="contact.html">Enquire</a></div>' +
            (hasExtra
                ? '<div class="product-details-drawer" id="' + id + '" hidden><h3>Additional specifications</h3>' + specList(item.extraSpecs) + "</div>"
                : "") +
            "</div></article></div>"
        );
    }

    function render(data) {
        var items = data.items || [];

        var intro = document.querySelector(".product-intro");
        if (intro && (data.kicker || data.title || data.intro)) {
            var body = String(data.intro || "").trim();
            intro.innerHTML =
                (data.kicker ? '<p class="product-kicker">' + escapeHtml(data.kicker) + "</p>" : "") +
                (data.title ? "<h2>" + escapeHtml(data.title) + "</h2>" : "") +
                (body
                    ? body.split(/\n\n+/).filter(Boolean).map(function (block) {
                        return "<p>" + escapeHtml(block).replace(/\n/g, "<br>") + "</p>";
                    }).join("")
                    : "");
            intro.hidden = false;
        }

        if (!items.length) return;

        var groups = data.rangeGroups || [];
        var filters = document.querySelector(".product-filters");
        if (filters) {
            var seen = {};
            var html = '<button type="button" class="is-on" data-filter="all" aria-pressed="true">All vessels</button>';
            items.forEach(function (item) {
                if (seen[item.category]) return;
                seen[item.category] = true;
                html += '<button type="button" data-filter="' + escapeHtml(item.category) + '" aria-pressed="false">' + escapeHtml(item.categoryLabel || item.category) + "</button>";
            });
            if (groups.length) {
                html += '<button type="button" data-filter="range" aria-pressed="false">' + escapeHtml(data.rangeKicker || "Extended range") + "</button>";
            }
            filters.innerHTML = html;
        }

        grid.innerHTML = items.map(card).join("");
        var wanted = "";
        try { wanted = decodeURIComponent((location.hash || "").replace(/^#/, "")); } catch (e) { wanted = ""; }
        if (wanted) {
            var match = Array.prototype.filter.call(grid.querySelectorAll("[data-slug]"), function (el) {
                return el.getAttribute("data-slug") === wanted;
            })[0];
            if (match) {
                match.scrollIntoView({ block: "center" });
                var details = match.querySelector(".product-details-toggle");
                if (details) details.click();
            }
        }

        var range = document.querySelector(".product-range");
        if (range) {
            range.hidden = !groups.length;
            var heading = range.querySelector(".product-range-heading");
            if (heading) {
                var catalogue = safeUrl(data.catalogueUrl);
                heading.innerHTML =
                    "<div>" +
                    (data.rangeKicker ? '<p class="product-kicker">' + escapeHtml(data.rangeKicker) + "</p>" : "") +
                    '<h2 id="range-title">' + escapeHtml(data.rangeTitle || "") + "</h2></div>" +
                    (catalogue ? '<a class="btn btn-outline-gold" href="' + escapeHtml(catalogue) + '" target="_blank" rel="noopener">Product catalogue</a>' : "");
            }
            var rangeGrid = range.querySelector(".product-range-grid");
            if (rangeGrid) {
                rangeGrid.innerHTML = groups.map(function (g) {
                    return "<div><h3>" + escapeHtml(g.title) + "</h3><ul>" + (g.items || []).map(function (i) {
                        return "<li>" + escapeHtml(i) + "</li>";
                    }).join("") + "</ul></div>";
                }).join("");
            }
        }
    }

    function showPhotos() {
        grid.classList.remove("is-waiting");
    }

    window.KSL_CONTENT.fetchJson("/api/public/products", "data/products.json").then(function (data) {
        if (data) render(data);
        showPhotos();
        if (window.KSL_LIVE) window.KSL_LIVE.show("[data-ksl-await='page']");
    }).catch(function () {
        if (window.KSL_SKELETONS) {
            grid.innerHTML = window.KSL_SKELETONS.error(
                "Products unavailable",
                "We could not load the product range. Try again."
            );
        }
        showPhotos();
        if (window.KSL_LIVE) window.KSL_LIVE.show("[data-ksl-await='page']");
    });
    setTimeout(showPhotos, 4000);
})();
