/* Mobile menu sheet; uses the in-page navbar toggler (always in HTML). */
(function () {
    "use strict";

    var MQ = "(max-width: 991.98px)";
    var mq = window.matchMedia(MQ);
    var sheet;
    var menuBtn;
    var wired;

    function isMobileView() {
        return mq.matches || window.innerWidth <= 991.98;
    }

    function currentPage() {
        var path = window.location.pathname || "";
        var file = path.split("/").pop();
        return file || "index.html";
    }

    function findNavbar() {
        return document.querySelector(".ksl-mast .navbar") || document.querySelector("header .navbar") || document.querySelector(".navbar");
    }

    function prepareMenuButton(navbar) {
        menuBtn = navbar.querySelector(".navbar-toggler") || document.getElementById("kslOpenMobileSheet");
        if (!menuBtn) {
            menuBtn = document.createElement("button");
            menuBtn.type = "button";
            navbar.appendChild(menuBtn);
        }
        menuBtn.id = "kslOpenMobileSheet";
        menuBtn.classList.add("ksl-mobile-menu-trigger");
        menuBtn.classList.add("navbar-toggler");
        menuBtn.removeAttribute("data-bs-toggle");
        menuBtn.removeAttribute("data-bs-target");
        menuBtn.setAttribute("type", "button");
        menuBtn.setAttribute("aria-controls", "kslMobileSheet");
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.setAttribute("aria-label", "Open site menu");
        menuBtn.innerHTML =
            '<span class="ksl-hamburger" aria-hidden="true">' +
            '<span class="ksl-hamburger-line"></span>' +
            '<span class="ksl-hamburger-line"></span>' +
            '<span class="ksl-hamburger-line"></span>' +
            "</span>" +
            '<span class="visually-hidden">Menu</span>';
        navbar.appendChild(menuBtn);
        return menuBtn;
    }

    function buildSheet(page) {
        var sections = [
            {
                title: "Explore",
                links: [
                    { href: "index.html", label: "Home" },
                    { href: "about.html", label: "Who We Are" },
                    { href: "products.html", label: "Products" },
                    { href: "board.html", label: "KSL Board" },
                    { href: "organization.html", label: "Organization Structure" }
                ]
            },
            {
                title: "What We Do",
                links: [
                    { href: "service.html", label: "Services" },
                    { href: "project.html", label: "Projects" },
                    { href: "sustainability.html", label: "Sustainability" }
                ]
            },
            {
                title: "Media",
                links: [
                    { href: "news.html", label: "News and Events", match: ["news.html", "article.html", "event.html"] },
                    { href: "downloads.html", label: "Downloads" }
                ]
            },
            {
                title: "Connect",
                links: [
                    { href: "contact.html", label: "Contact Us" },
                    { href: "careers.html", label: "Careers" },
                    { href: "csr.html", label: "CSR" },
                    { href: "faq.html", label: "FAQ" }
                ]
            }
        ];

        sheet = document.createElement("div");
        sheet.className = "ksl-mobile-sheet";
        sheet.id = "kslMobileSheet";
        sheet.setAttribute("role", "dialog");
        sheet.setAttribute("aria-modal", "true");
        sheet.setAttribute("aria-labelledby", "kslMobileMenuTitle");
        sheet.setAttribute("aria-hidden", "true");
        sheet.setAttribute("inert", "");

        var panelHtml = '<div class="ksl-mobile-sheet-panel" tabindex="-1">';
        panelHtml += '<div class="ksl-mobile-sheet-head"><h2 id="kslMobileMenuTitle">Menu</h2><div class="ksl-mobile-sheet-tools"></div><button type="button" class="ksl-mobile-sheet-close" aria-label="Close menu">&times;</button></div>';
        panelHtml += '<form class="ksl-mobile-menu-search" action="#" method="get" role="search"><label class="visually-hidden" for="kslMobileSearch">Search the site</label><input id="kslMobileSearch" name="s" type="search" placeholder="Search the site" required><button type="submit" aria-label="Submit search"><i class="bi bi-search" aria-hidden="true"></i></button></form>';
        panelHtml += '<div class="ksl-mobile-sheet-sections">';
        sections.forEach(function (section) {
            panelHtml += "<section><h3>" + section.title + "</h3>";
            section.links.forEach(function (link) {
                var matches = link.match || [link.href];
                var active = matches.indexOf(page) !== -1 ? " is-active" : "";
                var current = active ? ' aria-current="page"' : "";
                var external = link.external ? ' target="_blank" rel="noopener"' : "";
                panelHtml += '<a class="' + active + '" href="' + link.href + '"' + external + current + ">" + link.label + "</a>";
            });
            panelHtml += "</section>";
        });
        panelHtml += "</div>";
        panelHtml += '<div class="ksl-mobile-sheet-contact"><a href="tel:+254726277377">+254 726 277 377</a><a href="mailto:publicaffairs@kenyashipyards.co.ke">publicaffairs@kenyashipyards.co.ke</a></div>';
        panelHtml += "</div>";
        sheet.innerHTML = panelHtml;
        document.body.appendChild(sheet);

        var searchValue = "";
        try {
            searchValue = new URLSearchParams(window.location.search).get("s") || "";
        } catch (e) {
            searchValue = "";
        }
        var mobileSearch = sheet.querySelector("#kslMobileSearch");
        if (mobileSearch && searchValue.trim()) {
            mobileSearch.value = searchValue.trim();
        }
    }

    function wireSheet() {
        if (wired || !sheet || !menuBtn) {
            return;
        }
        wired = true;

        var closeBtn = sheet.querySelector(".ksl-mobile-sheet-close");
        var panel = sheet.querySelector(".ksl-mobile-sheet-panel");

        function openSheet() {
            var openAccessibility = document.querySelector(".ksl-a11y.is-open [data-close]");
            var openWhatsapp = document.querySelector(".ksl-wa-pop.is-open [data-wa-close]");
            if (openAccessibility) {
                openAccessibility.click();
            }
            if (openWhatsapp) {
                openWhatsapp.click();
            }
            sheet.classList.add("is-open");
            sheet.removeAttribute("inert");
            sheet.setAttribute("aria-hidden", "false");
            menuBtn.setAttribute("aria-expanded", "true");
            menuBtn.setAttribute("aria-label", "Close site menu");
            document.body.classList.add("ksl-sheet-open");
            window.requestAnimationFrame(function () {
                closeBtn.focus();
            });
        }

        function closeSheet(restoreFocus) {
            if (!sheet.classList.contains("is-open")) {
                return;
            }
            sheet.classList.add("is-closing");
            sheet.classList.remove("is-open");
            sheet.setAttribute("inert", "");
            sheet.setAttribute("aria-hidden", "true");
            menuBtn.setAttribute("aria-expanded", "false");
            menuBtn.setAttribute("aria-label", "Open site menu");
            document.body.classList.remove("ksl-sheet-open");
            window.setTimeout(function () {
                sheet.classList.remove("is-closing");
            }, 400);
            if (restoreFocus) {
                menuBtn.focus();
            }
        }

        menuBtn.addEventListener("click", function (event) {
            event.preventDefault();
            if (sheet.classList.contains("is-open")) {
                closeSheet(true);
            } else {
                openSheet();
            }
        });
        closeBtn.addEventListener("click", function () {
            closeSheet(true);
        });
        sheet.addEventListener("click", function (event) {
            if (event.target === sheet) {
                closeSheet(true);
            }
        });
        sheet.querySelectorAll("a").forEach(function (link) {
            link.addEventListener("click", function () {
                closeSheet(false);
            });
        });
        document.addEventListener("keydown", function (event) {
            if (!sheet.classList.contains("is-open")) {
                return;
            }
            if (event.key === "Escape") {
                event.preventDefault();
                closeSheet(true);
                return;
            }
            if (event.key !== "Tab") {
                return;
            }
            var focusable = Array.prototype.slice.call(panel.querySelectorAll('a[href], button:not([disabled]), input:not([disabled])'));
            var first = focusable[0];
            var last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        });
    }

    function build() {
        if (!isMobileView()) {
            return;
        }
        var navbar = findNavbar();
        if (!navbar) {
            return;
        }
        var page = currentPage();
        prepareMenuButton(navbar);
        if (!document.getElementById("kslMobileSheet")) {
            buildSheet(page);
        } else {
            sheet = document.getElementById("kslMobileSheet");
        }
        wireSheet();
        placeMobileLang();
    }

    function placeMobileLang() {
        var lang = document.querySelector(".top-lang");
        var util = document.querySelector(".topbar-util");
        var tools = document.querySelector(".ksl-mobile-sheet-tools");
        if (!lang) {
            return;
        }
        if (isMobileView() && tools) {
            if (lang.parentElement !== tools) {
                tools.appendChild(lang);
            }
            return;
        }
        if (util && lang.parentElement !== util) {
            var socials = util.querySelector(".top-socials");
            util.insertBefore(lang, socials);
        }
    }

    function handleViewportChange() {
        var page = currentPage();
        if (page === "404.html" || document.body.classList.contains("ksl-404")) {
            return;
        }
        if (isMobileView()) {
            build();
        } else if (sheet && sheet.classList.contains("is-open")) {
            sheet.classList.remove("is-open");
            sheet.setAttribute("inert", "");
            sheet.setAttribute("aria-hidden", "true");
            if (menuBtn) {
                menuBtn.setAttribute("aria-expanded", "false");
            }
            document.body.classList.remove("ksl-sheet-open");
        }
        placeMobileLang();
    }

    function boot() {
        handleViewportChange();
        window.setTimeout(handleViewportChange, 0);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", boot);
    } else {
        boot();
    }

    if (mq.addEventListener) {
        mq.addEventListener("change", handleViewportChange);
    } else if (mq.addListener) {
        mq.addListener(handleViewportChange);
    }

    var resizeTimer;
    window.addEventListener("resize", function () {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(handleViewportChange, 120);
    });
})();