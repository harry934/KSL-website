/* Reads published content from the admin portal. Static data/*.json is only used when no portal is configured. */
(function (global) {
    "use strict";

    function apiBase() {
        return (document.documentElement.getAttribute("data-ksl-content-api") || "").trim().replace(/\/$/, "");
    }

    function fetchJson(apiPath, fallbackPath) {
        var pending = window.KSL_PREFETCH && window.KSL_PREFETCH[apiPath];
        if (pending && typeof pending.then === "function") {
            return pending;
        }
        var base = apiBase();
        if (!base && !fallbackPath) {
            return Promise.resolve(null);
        }
        // When a portal base is set, never silently fall back to stale data/*.json —
        // that hid admin create/edit/delete from the public site.
        if (base) {
            return fetch(base + apiPath, { credentials: "same-origin" }).then(function (res) {
                if (res.status === 304) {
                    return null;
                }
                if (!res.ok) {
                    throw new Error("fetch failed");
                }
                return res.json();
            }).catch(function () {
                return null;
            });
        }
        return fetch(fallbackPath, { cache: "no-store" }).then(function (res) {
            if (!res.ok) {
                return null;
            }
            return res.json();
        }).catch(function () {
            return null;
        });
    }

    function portalHostname() {
        var base = apiBase();
        if (!base) return "";
        try {
            return new URL(base).hostname.toLowerCase();
        } catch (err) {
            return "";
        }
    }

    /** Extension from a stored-file URL lives in the path= query, not the pathname. */
    function storedFileExt(url) {
        try {
            var parsed = new URL(url, typeof location !== "undefined" ? location.href : "http://localhost");
            if (parsed.pathname.indexOf("/api/stored-file") === -1) return "";
            var path = parsed.searchParams.get("path") || "";
            var match = /\.([a-z0-9]+)$/i.exec(path);
            return match ? match[1].toLowerCase() : "";
        } catch (err) {
            return "";
        }
    }

    function isImageMedia(url) {
        if (/\.(jpe?g|png|webp|gif|avif)(\?|#|$)/i.test(url)) return true;
        var ext = storedFileExt(url);
        return ext === "jpg" || ext === "jpeg" || ext === "png" || ext === "webp" || ext === "gif" || ext === "avif";
    }

    function isVideoMedia(url) {
        if (/\.(mp4|webm)(\?|#|$)/i.test(url)) return true;
        var ext = storedFileExt(url);
        return ext === "mp4" || ext === "webm";
    }

    function isStoredFileUrl(parsed) {
        return /\/api\/stored-file$/i.test(parsed.pathname || "");
    }

    /** Same-origin media. Drops any private prefix in front of /api/stored-file. */
    function publicStoredUrl(parsed) {
        var bucket = parsed.searchParams.get("bucket") || "";
        var filePath = parsed.searchParams.get("path") || "";
        if (!filePath || filePath.indexOf("..") !== -1 || filePath.charAt(0) === "/" || filePath.indexOf("\\") !== -1) {
            return "";
        }
        if (bucket === "media-public") {
            return "/storage/media-public/" + filePath.split("/").map(function (part) {
                return encodeURIComponent(part);
            }).join("/");
        }
        return "/api/stored-file" + (parsed.search || "");
    }

    /** Accept relative img/, portal stored-file URLs, https, and http on the current site host. */
    function safeMediaUrl(value) {
        var url = String(value || "").trim();
        if (!url || url.indexOf("..") !== -1) return "";
        if (/^\/?img\/[\w./-]+$/i.test(url)) return "/" + url.replace(/^\//, "");
        try {
            var parsed = new URL(url, typeof location !== "undefined" ? location.href : "http://localhost");
            if (/^\/img\//i.test(parsed.pathname)) {
                return parsed.pathname + (parsed.search || "");
            }
            if (/^\/storage\/media-public\//i.test(parsed.pathname) && parsed.pathname.indexOf("..") === -1) {
                if (parsed.protocol === "https:" || (typeof location !== "undefined" && parsed.host === location.host)) {
                    return parsed.pathname + (parsed.search || "");
                }
            }
            if (isStoredFileUrl(parsed)) {
                var rewritten = publicStoredUrl(parsed);
                if (rewritten) return rewritten;
            }
            if (parsed.protocol === "https:") return parsed.href;
            if (parsed.protocol === "http:") {
                var host = parsed.hostname.toLowerCase();
                var portal = portalHostname();
                var local = typeof location !== "undefined" ? location.hostname.toLowerCase() : "";
                if ((portal && host === portal) || (local && host === local)) return parsed.href;
                if (/^\/img\//i.test(parsed.pathname)) {
                    return parsed.pathname + (parsed.search || "");
                }
            }
        } catch (err) {
            return "";
        }
        return "";
    }

    /** YYYY-MM-DD from a date string, Date, or timestamp (API/Postgres shapes). */
    function calendarDay(value) {
        var text = String(value == null ? "" : value).trim();
        if (!text) return "";
        var match = text.match(/^(\d{4}-\d{2}-\d{2})/);
        return match ? match[1] : "";
    }

    function formatDisplayDate(value, opts) {
        var day = calendarDay(value);
        if (!day) return "";
        try {
            var parsed = new Date(day + "T12:00:00");
            if (isNaN(parsed.getTime())) return "";
            return parsed.toLocaleDateString("en-KE", opts || { year: "numeric", month: "long", day: "numeric" });
        } catch (err) {
            return "";
        }
    }

    function textFallback(value) {
        return String(value == null ? "" : value);
    }

    global.KSL_CONTENT = {
        apiBase: apiBase,
        fetchJson: fetchJson,
        safeMediaUrl: safeMediaUrl,
        isImageMedia: isImageMedia,
        isVideoMedia: isVideoMedia,
        calendarDay: calendarDay,
        formatDisplayDate: formatDisplayDate
    };
})(window);
