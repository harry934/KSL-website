/* Progressive images: skeleton while loading, fallback on slow/error — no broken-icon flash. */
(function (global) {
    "use strict";

    var FALLBACK = "img/ksl/yard.jpg";
    var TIMEOUT_MS = 12000;
    var armed = typeof WeakSet !== "undefined" ? new WeakSet() : null;
    var pending = Object.create(null);
    var observer =
        typeof IntersectionObserver !== "undefined"
            ? new IntersectionObserver(
                  function (entries) {
                      entries.forEach(function (entry) {
                          if (!entry.isIntersecting) return;
                          loadFrame(entry.target);
                          observer.unobserve(entry.target);
                      });
                  },
                  { rootMargin: "240px 0px", threshold: 0.01 }
              )
            : null;

    function safeUrl(url) {
        if (global.KSL_CONTENT && global.KSL_CONTENT.safeMediaUrl) {
            return global.KSL_CONTENT.safeMediaUrl(url);
        }
        var value = String(url || "").trim();
        return value && value.indexOf("..") === -1 ? value : "";
    }

    function finishFrame(frame, img, ok, url) {
        if (!frame || !img) return;
        frame.classList.remove("is-waiting");
        frame.classList.add(ok ? "is-ready" : "is-fallback");
        var skel = frame.querySelector(".ksl-media-skeleton");
        if (skel) skel.remove();
        var href = frame.getAttribute("data-ksl-media-href");
        if (href) {
            frame.setAttribute("href", ok ? url : FALLBACK);
        }
        img.removeAttribute("data-ksl-media-src");
        img.classList.add("is-ready");
    }

    function preload(url, done) {
        if (!url) {
            done(false);
            return;
        }
        var key = url;
        if (pending[key]) {
            pending[key].push(done);
            return;
        }
        pending[key] = [done];
        var img = new Image();
        var finished = false;
        function settle(ok) {
            if (finished) return;
            finished = true;
            clearTimeout(timer);
            var list = pending[key] || [];
            delete pending[key];
            list.forEach(function (fn) {
                fn(ok);
            });
        }
        var timer = setTimeout(function () {
            settle(false);
        }, TIMEOUT_MS);
        img.decoding = "async";
        img.onload = function () {
            settle(true);
        };
        img.onerror = function () {
            settle(false);
        };
        img.src = url;
    }

    function loadFrame(frame) {
        if (!frame) return;
        if (armed && armed.has(frame)) return;
        if (armed) armed.add(frame);
        var img = frame.querySelector("img[data-ksl-media-src]");
        if (!img) return;
        var url = safeUrl(img.getAttribute("data-ksl-media-src"));
        frame.classList.add("is-waiting");
        if (!url) {
            img.src = FALLBACK;
            finishFrame(frame, img, false, "");
            return;
        }
        preload(url, function (ok) {
            img.src = ok ? url : FALLBACK;
            finishFrame(frame, img, ok, url);
        });
    }

    function observe(scope) {
        var root = scope && scope.querySelectorAll ? scope : document;
        root.querySelectorAll(".ksl-media-frame:not(.is-ready):not(.is-fallback)").forEach(function (frame) {
            if (armed && armed.has(frame)) return;
            if (observer) {
                observer.observe(frame);
            } else {
                loadFrame(frame);
            }
        });
    }

  /** Modal / single img targets (no frame wrapper). */
    function loadInto(img, url, options) {
        options = options || {};
        var frame = img.closest(".ksl-media-frame");
        var target = safeUrl(url);
        if (frame) {
            img.setAttribute("data-ksl-media-src", target || "");
            if (target) {
                frame.classList.add("is-waiting");
                frame.classList.remove("is-ready", "is-fallback");
                if (!frame.querySelector(".ksl-media-skeleton")) {
                    var skel = document.createElement("span");
                    skel.className = "ksl-media-skeleton ksl-skel-block";
                    skel.setAttribute("aria-hidden", "true");
                    frame.insertBefore(skel, img);
                }
            }
            loadFrame(frame);
            return;
        }
        if (!target) {
            img.src = FALLBACK;
            if (options.onSettle) options.onSettle(false);
            return;
        }
        preload(target, function (ok) {
            img.src = ok ? target : FALLBACK;
            if (options.onSettle) options.onSettle(ok);
        });
    }

    global.KSL_MEDIA = {
        observe: observe,
        loadInto: loadInto,
        preload: preload,
        fallback: FALLBACK
    };
})(window);