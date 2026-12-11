/* About page: the story, the values and the path graphic. */
(function () {
    "use strict";

    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function initPath() {
        var section = document.querySelector(".ksl-path");
        var list = section && section.querySelector("[data-ksl-path]");
        if (!list) {
            return;
        }
        var items = Array.prototype.slice.call(list.children);
        initStory(items);
        if (reduceMotion || !("IntersectionObserver" in window)) {
            return;
        }
        section.classList.add("is-scroll");
        var track = initTrack(section, list, items);

        var reveal = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-in");
                    reveal.unobserve(entry.target);
                }
            });
        }, { threshold: 0.25 });
        items.forEach(function (item) { reveal.observe(item); });

        var ticking = false;
        function update() {
            ticking = false;
            var vh = window.innerHeight;
            var mid = vh / 2;
            var best = null;
            var bestDist = Infinity;
            items.forEach(function (item) {
                var rect = item.getBoundingClientRect();
                item.classList.toggle("is-reached", rect.top < vh * 0.6);
                var dist = Math.abs(rect.top + rect.height / 2 - mid);
                if (rect.bottom > 0 && rect.top < vh && dist < bestDist) {
                    bestDist = dist;
                    best = item;
                }
            });
            items.forEach(function (item) {
                item.classList.toggle("is-on", item === best);
            });
            if (track) {
                var box = list.getBoundingClientRect();
                track.set((vh * 0.6 - box.top) / box.height);
            }
        }
        function request() {
            if (!ticking) {
                ticking = true;
                window.requestAnimationFrame(update);
            }
        }
        window.addEventListener("scroll", request, { passive: true });
        window.addEventListener("resize", request);
        if (track) {
            track.onBuild = request;
        }
        update();
    }

    function initStory(items) {
        var linked = items.filter(function (item) {
            return item.hasAttribute("data-ksl-story");
        });
        linked.forEach(function (item) {
            var story = item.getAttribute("data-ksl-story");
            var peers = linked.filter(function (other) {
                return other !== item && other.getAttribute("data-ksl-story") === story;
            });
            item.addEventListener("mouseenter", function () {
                peers.forEach(function (peer) { peer.classList.add("is-linked"); });
            });
            item.addEventListener("mouseleave", function () {
                peers.forEach(function (peer) { peer.classList.remove("is-linked"); });
            });
        });
    }

    function initTrack(section, list, items) {
        var ns = "http://www.w3.org/2000/svg";
        var svg = document.createElementNS(ns, "svg");
        var line = document.createElementNS(ns, "path");
        var ship = document.createElementNS(ns, "g");
        var dot = document.createElementNS(ns, "circle");
        var ping = document.createElementNS(ns, "circle");
        var start = document.createElementNS(ns, "circle");
        if (!line.getTotalLength) {
            return null;
        }
        start.setAttribute("class", "ksl-path-start");
        start.setAttribute("r", "6.5");
        svg.setAttribute("class", "ksl-path-track");
        svg.setAttribute("aria-hidden", "true");
        ship.setAttribute("class", "ksl-path-ship");
        dot.setAttribute("r", "8");
        ping.setAttribute("r", "8");
        ship.appendChild(dot);
        ship.appendChild(ping);
        svg.appendChild(line);
        svg.appendChild(start);
        svg.appendChild(ship);
        list.parentNode.insertBefore(svg, list.nextSibling);

        var api = { total: 0, progress: 0, target: 0, onBuild: null };
        var frame = 0;
        var last = items[items.length - 1];

        function build() {
            var radius = parseFloat(getComputedStyle(list).getPropertyValue("--ksl-path-r")) || 76;
            var c = 1.5;
            var r = radius - c;
            var d = "";
            items.forEach(function (item, i) {
                var x = item.offsetLeft;
                var w = item.offsetWidth;
                var top = item.offsetTop + c;
                var bottom = item.offsetTop + item.offsetHeight - c;
                if (i % 2 === 0) {
                    var right = x + w - c;
                    d += (i === 0 ? "M" + x + " " + top : "") +
                        "H" + (right - r) +
                        "A" + r + " " + r + " 0 0 1 " + right + " " + (top + r) +
                        "V" + (bottom - r) +
                        "A" + r + " " + r + " 0 0 1 " + (right - r) + " " + bottom +
                        "H" + x;
                } else {
                    var left = x + c;
                    d += "H" + (left + r) +
                        "A" + r + " " + r + " 0 0 0 " + left + " " + (top + r) +
                        "V" + (bottom - r) +
                        "A" + r + " " + r + " 0 0 0 " + (left + r) + " " + bottom +
                        "H" + (x + w);
                }
            });
            svg.setAttribute("width", section.offsetWidth);
            svg.setAttribute("height", section.offsetHeight);
            line.setAttribute("d", d);
            api.total = line.getTotalLength();
            var origin = line.getPointAtLength(0);
            start.setAttribute("cx", origin.x);
            start.setAttribute("cy", origin.y);
            line.style.strokeDasharray = api.total + " " + api.total;
            section.classList.add("is-tracked");
            draw();
            if (api.onBuild) {
                api.onBuild();
            }
        }

        function draw() {
            var length = api.total * api.progress;
            var point = line.getPointAtLength(length);
            line.style.strokeDashoffset = api.total - length;
            ship.setAttribute("transform", "translate(" + point.x + " " + point.y + ")");
            last.classList.toggle("is-done", api.progress >= 1);
            ship.classList.toggle("is-done", api.progress >= 1);
        }

        var lastTime = 0;

        function ease(now) {
            var dt = lastTime ? Math.min(now - lastTime, 250) : 16;
            var gap = api.target - api.progress;
            lastTime = now;
            if (Math.abs(gap) < 0.0005) {
                api.progress = api.target;
                frame = 0;
                lastTime = 0;
            } else {
                api.progress += gap * (1 - Math.exp(-dt / 130));
                frame = window.requestAnimationFrame(ease);
            }
            draw();
        }

        api.set = function (value) {
            api.target = Math.min(1, Math.max(0, value));
            if (api.total && !frame) {
                frame = window.requestAnimationFrame(ease);
            }
        };

        build();
        if ("ResizeObserver" in window) {
            new ResizeObserver(build).observe(list);
        } else {
            window.addEventListener("resize", build);
        }
        return api;
    }

    function initValues() {
        var root = document.querySelector(".ksl-values-stack");
        if (!root) {
            return;
        }
        var rows = Array.prototype.slice.call(root.querySelectorAll(".ksl-values-list li"));

        function select(index) {
            rows.forEach(function (row) {
                row.classList.toggle("is-on", Number(row.getAttribute("data-value")) === index);
            });
        }

        rows.forEach(function (row) {
            var index = Number(row.getAttribute("data-value"));
            row.addEventListener("mouseenter", function () { select(index); });
            row.addEventListener("click", function () { select(index); });
            row.addEventListener("focus", function () { select(index); });
            row.addEventListener("keydown", function (event) {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    select(index);
                }
            });
        });

        select(0);
    }

    initValues();
    fetchAboutPage();
    loadMilestones(initPath);

    function fetchAboutPage() {
        var pending = window.KSL_ORG_PROMISE;
        var request =
            pending && typeof pending.then === "function"
                ? pending
                : window.KSL_CONTENT
                  ? window.KSL_CONTENT.fetchJson("/api/public/organization", "data/organization.json")
                  : fetch("data/organization.json")
                        .then(function (res) {
                            return res.ok ? res.json() : null;
                        })
                        .catch(function () {
                            return null;
                        });
        Promise.resolve(request).then(function (data) {
            if (data && data.aboutPage && data.aboutPage.version === 1) {
                paintAboutPage(data.aboutPage);
                initValues();
            }
        });
    }

    function loadMilestones(done) {
        var section = document.querySelector(".ksl-path");
        if (!section) {
            done();
            return;
        }
        function finish(data) {
            paintMilestones(section, data);
            section.classList.remove("is-holding");
            if (window.KSL_LIVE) window.KSL_LIVE.show(section);
            if (!section.hidden) {
                window.requestAnimationFrame(function () { done(); });
            }
        }
        var pending = window.KSL_ORG_PROMISE;
        if (pending && typeof pending.then === "function") {
            pending.then(finish, function () { finish(null); });
            return;
        }
        var request = window.KSL_CONTENT
            ? window.KSL_CONTENT.fetchJson("/api/public/organization", "data/organization.json")
            : fetch("data/organization.json").then(function (res) { return res.ok ? res.json() : null; }).catch(function () { return null; });
        Promise.resolve(request).then(finish, function () { finish(null); });
    }

    function paintMilestones(section, data) {
        if (!data || !Array.isArray(data.milestones)) return;
        var list = section.querySelector("[data-ksl-path]");
        if (!list) return;
        if (!data.milestones.length) {
            section.hidden = true;
            return;
        }
        section.hidden = false;
        var esc = window.KSL_ESCAPE || function (value) { return String(value == null ? "" : value); };
        var heading = section.querySelector("h2");
        var lead = section.querySelector(".ksl-learn-lead");
        if (heading && data.milestonesTitle) heading.textContent = data.milestonesTitle;
        if (lead && data.milestonesLead) lead.textContent = data.milestonesLead;
        var html = data.milestones.map(milestoneHtml).filter(Boolean);
        if (!html.length) {
            section.hidden = true;
            return;
        }
        list.innerHTML = html.join("");

        function milestoneHtml(item) {
            var when = dateParts(item && item.date);
            var title = item && item.title ? String(item.title) : "";
            var summary = item && item.summary ? String(item.summary) : "";
            var image = safeImage(item && item.image);
            if (!when && !title && !summary && !image) return "";
            var story = safeKey(item.story);
            var slot = image && image.indexOf("img/") === 0 ? safeSlot(item.imageSlot) : "";
            var alt = item.alt ? String(item.alt) : title;
            var tag = item.tag ? String(item.tag).trim() : "";
            var note = item.note ? String(item.note).trim() : "";
            var html = "<li" + (image ? "" : ' class="is-text"') + (story ? ' data-ksl-story="' + story + '"' : "") + ">";
            if (image) html += '<img' + (slot ? ' data-ksl-image="' + slot + '"' : "") + ' src="' + esc(image) + '" alt="' + esc(alt) + '">';
            html += "<div>";
            if (when) html += "<time datetime=\"" + when.iso + "\"><b>" + esc(when.year) + "</b>" + esc(when.rest) + "</time>";
            if (title) html += "<h3>" + esc(title) + "</h3>";
            if (summary) html += "<p>" + esc(summary) + "</p>";
            if (tag) {
                html += '<span class="ksl-path-tag"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1 .6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M19.38 20A11.6 11.6 0 0 0 21 14l-9-4-9 4c0 2.9.94 5.34 2.81 7.76"/><path d="M19 13V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6"/><path d="M12 10v4"/><path d="M12 2v3"/></svg>' + esc(tag);
                if (note) html += "<em>" + esc(note) + "</em>";
                html += "</span>";
            }
            html += "</div></li>";
            return html;
        }
    }

    function dateParts(value) {
        var text = String(value || "");
        var yearOnly = /^(\d{4})$/.exec(text);
        if (yearOnly) return { iso: yearOnly[1], year: yearOnly[1], rest: "" };
        var yearMonth = /^(\d{4})-(\d{2})$/.exec(text);
        if (yearMonth) {
            var monthDate = new Date(Date.UTC(Number(yearMonth[1]), Number(yearMonth[2]) - 1, 1));
            if (monthDate.getUTCMonth() !== Number(yearMonth[2]) - 1) return null;
            return {
                iso: yearMonth[0],
                year: yearMonth[1],
                rest: monthDate.toLocaleDateString("en-GB", { month: "long", timeZone: "UTC" })
            };
        }
        var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
        if (!match) return null;
        var year = Number(match[1]);
        var month = Number(match[2]);
        var day = Number(match[3]);
        var date = new Date(Date.UTC(year, month - 1, day));
        if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
        return {
            iso: match[0],
            year: match[1],
            rest: date.toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" })
        };
    }

    function safeImage(value) {
        if (window.KSL_CONTENT && window.KSL_CONTENT.safeMediaUrl) {
            var live = window.KSL_CONTENT.safeMediaUrl(value);
            if (live) return live;
        }
        var text = String(value || "").trim();
        if (/^img\/[A-Za-z0-9_./-]+\.(jpe?g|png|webp)$/.test(text)) return text;
        if (/^https:\/\/[^\s"'<>]+$/.test(text) && /\.(jpe?g|png|webp)(\?|#|$)/i.test(text)) return text;
        return "";
    }

    function safeSlot(value) {
        var text = String(value || "");
        return /^about\.\d{1,3}-[a-z0-9-]{1,80}$/.test(text) ? text : "";
    }

    function safeKey(value) {
        var text = String(value || "");
        return /^[a-z0-9-]{1,40}$/.test(text) ? text : "";
    }

    var FLOW_SVG = {
        build: '<path d="M7 21V7"/><path d="M10 21V7"/><path d="M7 11l3 3"/><path d="M10 16l-3 3"/><path d="M2 7h20"/><path d="M8.5 7V3"/><path d="M8.5 3 21 7"/><path d="M8.5 3 3 7"/><path d="M18 7v4"/><path d="M16.5 11h3v1.5a1.5 1.5 0 0 1-3 0z"/><path d="M4 21h9"/>',
        refit: '<path d="M12 10.2V14"/><path d="M12 2v3"/><path d="M19 13V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6"/><path d="M19.38 20A11.6 11.6 0 0 0 21 14l-8.19-3.64a2 2 0 0 0-1.62 0L3 14a11.6 11.6 0 0 0 2.81 7.76"/><path d="M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1s1.2 1 2.5 1c2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>',
        maintain: '<path d="M12 22V8"/><path d="M5 12H2a10 10 0 0 0 20 0h-3"/><circle cx="12" cy="5" r="3"/>',
        repair: '<path d="M10 10V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5"/><path d="M14 6a6 6 0 0 1 6 6v3"/><path d="M4 15v-3a6 6 0 0 1 6-6"/><rect x="2" y="15" width="20" height="4" rx="1"/>'
    };

    var VALUE_STYLES = {
        integrity: { bar: "#14213d", number: "#0A3E95", fold: "#082d70", ink: "#fff", copy: "#dfe5ee", icon: "#fff" },
        professionalism: { bar: "#0A3E95", number: "#14213d", fold: "#09152e", ink: "#fff", copy: "#dfe5ee", icon: "#fff" },
        team: { bar: "#C4A35A", number: "#E2C985", fold: "#9b7c3d", ink: "#14213d", copy: "#25314a", icon: "#14213d" },
        excellence: { bar: "#eef2f8", number: "#dfe5ee", fold: "#c9d3e2", ink: "#14213d", copy: "#3d4a63", icon: "#0A3E95" }
    };

    var VALUE_SVG = {
        integrity: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
        professionalism: '<path d="m15.48 12.89 1.51 8.53a.5.5 0 0 1-.81.47l-3.58-2.69a1 1 0 0 0-1.2 0l-3.59 2.69a.5.5 0 0 1-.81-.47l1.51-8.53"/><circle cx="12" cy="8" r="6"/>',
        team: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
        excellence: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>'
    };

    function paintAboutPage(doc) {
        var esc = window.KSL_ESCAPE || function (value) { return String(value == null ? "" : value); };
        var hero = document.querySelector(".about-page-hero");
        if (hero && doc.hero) {
            var kicker = hero.querySelector(".org-kicker");
            if (kicker) kicker.textContent = doc.hero.kicker || "";
            var h2 = hero.querySelector("h2");
            if (h2) h2.textContent = doc.hero.title || "";
            var lead = hero.querySelector(".lead");
            if (lead) lead.textContent = doc.hero.lead || "";
            var badges = hero.querySelector(".about-page-badges");
            if (badges && Array.isArray(doc.hero.badges)) {
                badges.innerHTML = doc.hero.badges.map(function (b) { return "<span>" + esc(b) + "</span>"; }).join("");
            }
            var mediaWrap = hero.querySelector(".about-page-media");
            if (mediaWrap && Array.isArray(doc.hero.media) && doc.hero.media.length) {
                var duo = doc.hero.media.length > 1 ? " is-duo" : "";
                mediaWrap.className = "about-page-media" + duo;
                mediaWrap.innerHTML = doc.hero.media
                    .map(function (pair) {
                        var main = safeImage(pair.image);
                        var hover = safeImage(pair.hoverImage);
                        if (!main) return "";
                        var slot = safeSlot(pair.imageSlot);
                        var hoverSlot = "";
                        var html = "<figure><img" + (slot ? ' data-ksl-image="' + esc(slot) + '"' : "") + ' src="' + esc(main) + '" alt="' + esc(pair.imageAlt || "") + '">';
                        if (hover) {
                            html += '<img class="about-media-hover" src="' + esc(hover) + '" alt="' + esc(pair.hoverAlt || "") + '" aria-hidden="true">';
                        }
                        return html + "</figure>";
                    })
                    .join("");
            }
        }

        var incorp = document.querySelector(".ksl-incorp");
        if (incorp && doc.incorporation) {
            var inc = doc.incorporation;
            var k = incorp.querySelector(".ksl-incorp-kicker");
            if (k) k.textContent = inc.kicker || "";
            var ih = incorp.querySelector(".ksl-incorp-text h2");
            if (ih) ih.textContent = inc.title || "";
            var ip = incorp.querySelector(".ksl-incorp-text p:not(.ksl-incorp-kicker)");
            if (ip) ip.textContent = inc.body || "";
            var log = incorp.querySelector(".ksl-incorp-log");
            if (log && Array.isArray(inc.dates)) {
                log.innerHTML = inc.dates
                    .map(function (row) {
                        var iso = esc(row.isoDate || "");
                        return (
                            "<li><time datetime=\"" + iso + "\"><b>" + esc(row.dayLabel || "") + "</b>" + esc(row.monthLabel || "") + "</time>" +
                            "<h3>" + esc(row.title || "") + "</h3><p>" + esc(row.summary || "") + "</p></li>"
                        );
                    })
                    .join("");
            }
        }

        var purpose = document.querySelector(".ksl-purpose");
        if (purpose && Array.isArray(doc.purpose) && doc.purpose.length) {
            purpose.innerHTML = doc.purpose
                .map(function (row, index) {
                    var img = safeImage(row.image);
                    var slot = safeSlot(row.imageSlot);
                    return (
                        '<article class="' + (index === 0 ? "is-on" : "") + '">' +
                        (img ? '<img' + (slot ? ' data-ksl-image="' + esc(slot) + '"' : "") + ' src="' + esc(img) + '" alt="' + esc(row.imageAlt || "") + '">' : "") +
                        '<p class="ksl-values-kicker">' + esc(row.label || "") + "</p><p>" + esc(row.text || "") + "</p></article>"
                    );
                })
                .join("");
        }

        var flow = document.querySelector(".ksl-flow");
        if (flow && Array.isArray(doc.flow) && doc.flow.length) {
            flow.innerHTML = doc.flow
                .map(function (row, index) {
                    var icon = FLOW_SVG[row.icon] || FLOW_SVG.build;
                    return (
                        '<li class="' + (index === 0 ? "is-on" : "") + '"><i aria-hidden="true"><svg viewBox="0 0 24 24">' + icon + '</svg></i><div><strong>' +
                        esc(row.title || "") + "</strong><p>" + esc(row.text || "") + "</p></div></li>"
                    );
                })
                .join("");
        }

        var valuesBlock = document.querySelector(".ksl-values-block");
        if (valuesBlock && doc.values) {
            var vh = valuesBlock.querySelector("h2");
            if (vh) vh.textContent = doc.valuesTitle || "Our Core Values";
            var list = valuesBlock.querySelector(".ksl-values-list");
            if (list && Array.isArray(doc.values)) {
                list.innerHTML = doc.values
                    .map(function (row, index) {
                        var theme = VALUE_STYLES[row.theme] || VALUE_STYLES.integrity;
                        var svg = VALUE_SVG[row.theme] || VALUE_SVG.integrity;
                        var style =
                            "--bar:" + theme.bar + ";--number:" + theme.number + ";--fold:" + theme.fold + ";--ink:" + theme.ink + ";--copy:" + theme.copy + ";--icon:" + theme.icon;
                        return (
                            '<li class="' + (index === 0 ? "is-on" : "") + '" data-value="' + index + '" tabindex="0" style="' + style + '">' +
                            '<b aria-hidden="true"><svg viewBox="0 0 24 24">' + svg + "</svg></b><div><h3>" + esc(row.title || "") + "</h3><p>" + esc(row.text || "") + "</p></div></li>"
                        );
                    })
                    .join("");
            }
        }

        var pillars = document.querySelector(".ksl-pillar-block");
        if (pillars && doc.pillars) {
            var p = doc.pillars;
            var ph = pillars.querySelector("h2");
            if (ph) ph.textContent = p.title || "";
            var pl = pillars.querySelector(".ksl-learn-lead");
            if (pl) pl.textContent = p.lead || "";
            var pol = pillars.querySelector(".ksl-pillars");
            if (pol && Array.isArray(p.items)) {
                pol.innerHTML = p.items
                    .map(function (row, index) {
                        var num = String(index + 1).padStart(2, "0");
                        return '<li class="' + (index === 0 ? "is-on" : "") + '"><span>' + num + "</span><h3>" + esc(row.title || "") + "</h3><p>" + esc(row.text || "") + "</p></li>";
                    })
                    .join("");
            }
            var dl = pillars.querySelector(".download-button");
            if (dl && p.planHref) {
                dl.setAttribute("href", p.planHref);
                var label = dl.querySelector(".docs");
                if (label && p.planLabel) label.textContent = p.planLabel;
            }
        }

        var yards = document.querySelector(".ksl-yard-block");
        if (yards && doc.yards) {
            var y = doc.yards;
            var yh = yards.querySelector("h2");
            if (yh) yh.textContent = y.title || "";
            var yl = yards.querySelector(".ksl-learn-lead");
            if (yl) yl.textContent = y.lead || "";
            var roster = yards.querySelector(".ksl-yard-roster");
            if (roster && Array.isArray(y.items)) {
                roster.innerHTML = y.items
                    .map(function (row) {
                        var img = safeImage(row.image);
                        var slot = safeSlot(row.imageSlot);
                        var metrics = (row.metrics || [])
                            .map(function (m) {
                                return "<li><strong>" + esc(m.strong || "") + "</strong> " + esc(m.label || "") + "</li>";
                            })
                            .join("");
                        var specs = (row.specs || [])
                            .map(function (s) {
                                return "<div><dt>" + esc(s.term || "") + "</dt><dd>" + esc(s.detail || "") + "</dd></div>";
                            })
                            .join("");
                        return (
                            '<article class="ksl-yard-row ksl-reveal"><figure>' +
                            (img ? '<img' + (slot ? ' data-ksl-image="' + esc(slot) + '"' : "") + ' src="' + esc(img) + '" alt="' + esc(row.imageAlt || "") + '" loading="lazy">' : "") +
                            '</figure><div class="ksl-yard-copy"><p class="ksl-yard-place">' + esc(row.place || "") + "</p><h3>" + esc(row.title || "") + "</h3><p>" + esc(row.text || "") + "</p>" +
                            (metrics ? '<ul class="ksl-yard-metrics" aria-label="Key capacities">' + metrics + "</ul>" : "") +
                            (specs ? '<dl class="ksl-yard-specs">' + specs + "</dl>" : "") +
                            "</div></article>"
                        );
                    })
                    .join("");
            }
        }
        if (window.KSL_LIVE) {
            window.KSL_LIVE.show("[data-ksl-await='page']");
        }
    }
})();
