/* Lucci Media: "Find Your Fit" quiz pop-up.
   Add to every page, right before the closing body tag, as a script tag
   whose src is "quiz-popup.js" (with defer).
   It shows once per visitor every 7 days, after 10 seconds or halfway down the page, whichever comes first.
   It never shows on the quiz page itself. */
(function () {
  var QUIZ_URL = "find-your-fit.html";   // the quiz landing page
  var DELAY_MS = 3000;                   // show after this long on the page...
  var SCROLL_SHARE = 0.5;                // ...or once they've scrolled this far
  var SNOOZE_DAYS = 7;                   // don't show again for this many days after it's closed
  var pageKey = (location.pathname || "/").replace(/\/index\.html$/i, "/").replace(/\/+$/, "") || "/";
  var KEY = "lucciQuizPopup:" + pageKey;

  if (location.pathname.indexOf("find-your-fit") >= 0) return;
  try {
    var last = +localStorage.getItem(KEY) || 0;
    if (Date.now() - last < SNOOZE_DAYS * 864e5) return;
  } catch (e) {}

  var shown = false;
  function remember() { try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {} }

  function show() {
    if (shown) return; shown = true;
    window.removeEventListener("scroll", onScroll);
    remember();

    var css = document.createElement("style");
    css.textContent =
      ".lq-pop{position:fixed;inset:0;z-index:9999;display:flex;align-items:flex-end;justify-content:center;background:rgba(35,31,32,.45);padding:16px;animation:lqf .3s ease both}" +
      "@media(min-width:640px){.lq-pop{align-items:center}}" +
      ".lq-box{position:relative;width:100%;max-width:460px;background:#FDFDFC;color:#231F20;border:1px solid rgba(35,31,32,.14);padding:36px 28px 28px;font:400 15px/1.6 Montserrat,'Helvetica Neue',Arial,sans-serif;animation:lqu .35s ease both}" +
      ".lq-lab{font-family:Lekton,'Courier New',monospace;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#545A6D;margin:0}" +
      ".lq-h{font-family:'ShapiroWideRegular','Montserrat',sans-serif;font-weight:400;text-transform:uppercase;font-size:24px;line-height:1.15;margin:10px 0 12px}" +
      ".lq-p{color:#323232;margin:0 0 22px}" +
      ".lq-go{display:flex;align-items:center;justify-content:center;width:100%;min-height:52px;background:#231F20;color:#FDFDFC;text-decoration:none;font:600 13px/1 Montserrat,Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase;border:1px solid #231F20}" +
      ".lq-go:hover{background:#323232}" +
      ".lq-no{display:block;margin:14px auto 0;background:none;border:0;color:#7A808B;font:400 13px Montserrat,Arial,sans-serif;cursor:pointer;text-decoration:underline}" +
      ".lq-x{position:absolute;top:10px;right:12px;background:none;border:0;font-size:22px;line-height:1;color:#7A808B;cursor:pointer;padding:6px}" +
      "@keyframes lqf{from{opacity:0}to{opacity:1}}@keyframes lqu{from{transform:translateY(16px);opacity:0}to{transform:none;opacity:1}}" +
      "@media(prefers-reduced-motion:reduce){.lq-pop,.lq-box{animation:none}}";
    document.head.appendChild(css);

    var wrap = document.createElement("div");
    wrap.className = "lq-pop";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-labelledby", "lq-h");
    wrap.innerHTML =
      '<div class="lq-box">' +
        '<button class="lq-x" aria-label="Close">×</button>' +
        '<p class="lq-lab">[ FIND YOUR FIT ]</p>' +
        '<h2 class="lq-h" id="lq-h">Not sure where to start?</h2>' +
        '<p class="lq-p">Answer 6 quick questions and we\'ll point you to the service that fits your business, with the price up front.</p>' +
        '<a class="lq-go" href="' + QUIZ_URL + '">Take the 1-minute quiz →</a>' +
        '<button class="lq-no">No thanks</button>' +
      '</div>';
    document.body.appendChild(wrap);

    function close() { wrap.remove(); document.removeEventListener("keydown", onKey); }
    function onKey(e) { if (e.key === "Escape") close(); }
    wrap.querySelector(".lq-x").onclick = close;
    wrap.querySelector(".lq-no").onclick = close;
    wrap.addEventListener("click", function (e) { if (e.target === wrap) close(); });
    document.addEventListener("keydown", onKey);
    wrap.querySelector(".lq-go").focus();
    try { if (window.dataLayer) window.dataLayer.push({ event: "lucci_quiz_popup_shown" }); } catch (e) {}
  }

  function onScroll() {
    var max = document.documentElement.scrollHeight - innerHeight;
    if (max > 0 && scrollY / max >= SCROLL_SHARE) show();
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  setTimeout(show, DELAY_MS);
})();
