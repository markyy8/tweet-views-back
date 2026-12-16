// ==UserScript==
// @name         Tweet Views Back
// @namespace    https://github.com/markyy8/tweet-views-back
// @version      1.0.0
// @description  Puts the view count back on every post in your X (Twitter) timeline.
// @author       markyy8
// @homepageURL  https://github.com/markyy8/tweet-views-back
// @downloadURL  https://raw.githubusercontent.com/markyy8/tweet-views-back/main/userscript/tweet-views-back.user.js
// @updateURL    https://raw.githubusercontent.com/markyy8/tweet-views-back/main/userscript/tweet-views-back.user.js
// @match        https://x.com/*
// @match        https://twitter.com/*
// @match        https://pro.x.com/*
// @run-at       document-start
// @inject-into  page
// @grant        none
// @license      MIT
// ==/UserScript==

// Tweet Views Back — puts the view count back on every post in the X timeline.
// Runs in the page's own context (MAIN world) so it can read the GraphQL
// responses X already downloads. It makes no extra requests.
(() => {
  'use strict';
  if (window.__tweetViewsBack) return;
  window.__tweetViewsBack = true;

  const ATTR = 'data-tvb-views';
  const SELECTOR = '[' + ATTR + ']';
  // X's own views icon (#icon-bar-chart in its sprite).
  const ICON_PATH = 'M6 21H4V11h2zm4.66 0h-2V3h2zm4.67 0h-2v-7h2zM20 21h-2V8h2z';
  const MAX_ENTRIES = 50000;

  /** tweet id -> view count */
  const views = new Map();

  // ---------------------------------------------------------------------------
  // 1. Read view counts from the responses X already receives
  // ---------------------------------------------------------------------------

  function harvest(node, depth) {
    if (!node || typeof node !== 'object' || depth > 80) return;
    if (Array.isArray(node)) {
      for (const item of node) harvest(item, depth + 1);
      return;
    }
    if (typeof node.rest_id === 'string' && node.views && node.views.count != null) {
      const count = Number(node.views.count);
      if (Number.isFinite(count)) {
        views.set(node.rest_id, count);
        if (views.size > MAX_ENTRIES) views.delete(views.keys().next().value);
      }
    }
    for (const key in node) {
      const value = node[key];
      if (value && typeof value === 'object') harvest(value, depth + 1);
    }
  }

  function ingest(data) {
    if (data == null) return;
    try {
      harvest(typeof data === 'string' ? JSON.parse(data) : data, 0);
      scheduleScan();
    } catch (_) {
      /* not JSON, ignore */
    }
  }

  const isGraphql = (url) => typeof url === 'string' && url.includes('/graphql/');

  // fetch
  const originalFetch = window.fetch;
  window.fetch = function (input, init) {
    const promise = originalFetch.apply(this, arguments);
    try {
      const url = typeof input === 'string' ? input : String((input && (input.url || input.href)) || '');
      if (isGraphql(url)) {
        promise
          .then((res) => res.clone().text())
          .then(ingest)
          .catch(() => {});
      }
    } catch (_) {}
    return promise;
  };

  // XMLHttpRequest
  const originalOpen = XMLHttpRequest.prototype.open;
  const originalSend = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (method, url) {
    this.__bvbUrl = String(url);
    return originalOpen.apply(this, arguments);
  };
  XMLHttpRequest.prototype.send = function () {
    if (isGraphql(this.__bvbUrl)) {
      this.addEventListener('load', () => {
        try {
          const type = this.responseType;
          if (type === '' || type === 'text') ingest(this.responseText);
          else if (type === 'json') ingest(this.response);
        } catch (_) {}
      });
    }
    return originalSend.apply(this, arguments);
  };

  // ---------------------------------------------------------------------------
  // 2. Draw the views button in each post's action bar
  // ---------------------------------------------------------------------------

  function format(n) {
    const lang = document.documentElement.lang || navigator.language || 'en';
    try {
      return new Intl.NumberFormat(lang, {
        notation: 'compact',
        maximumFractionDigits: 1,
        roundingMode: 'trunc',
      }).format(n);
    } catch (_) {
      return String(n);
    }
  }

  function fullNumber(n) {
    try {
      return new Intl.NumberFormat(document.documentElement.lang || undefined).format(n);
    } catch (_) {
      return String(n);
    }
  }

  /** Post id for an action bar: X pairs "<prefix>-counts" with the "<prefix>-time" link. */
  function tweetIdOf(group) {
    let link = null;
    if (group.id && group.id.endsWith('-counts')) {
      link = document.getElementById(group.id.slice(0, -'-counts'.length) + '-time');
    }
    if (!link) {
      const article = group.closest('article');
      link = article && article.querySelector('a[id$="-time"][href*="/status/"]');
    }
    const match = link && (link.getAttribute('href') || '').match(/\/status\/(\d+)/);
    return match ? match[1] : null;
  }

  function isFocalTweet(id) {
    const match = location.pathname.match(/\/status\/(\d+)/);
    return !!match && match[1] === id;
  }

  /** X still shows views on this post itself (rollout not reached this user yet). */
  function hasNativeViews(group) {
    if (group.querySelector('[data-engagement-action="views"], [data-engagement-action="analytics"], a[href*="/analytics"]')) {
      return true;
    }
    return Array.from(group.querySelectorAll('button[aria-label]')).some(
      (b) => !b.closest(SELECTOR) && /\bviews?\b/i.test(b.getAttribute('aria-label'))
    );
  }

  function setIcon(svg) {
    svg.setAttribute('fill', 'currentColor');
    svg.removeAttribute('data-icon');
    // X still ships its original views icon in the page's sprite; fall back to the same path.
    svg.innerHTML = document.getElementById('icon-bar-chart')
      ? '<use href="#icon-bar-chart"></use>'
      : '<path d="' + ICON_PATH + '"></path>';
  }

  function buildCell(template, id, count) {
    const cell = template.cloneNode(true);
    cell.removeAttribute('data-engagement-action');
    cell.setAttribute(ATTR, id);
    cell.dataset.bvbCount = String(count);

    // Cloned ids and menu/tooltip hooks would clash with X's own.
    cell.querySelectorAll('*').forEach((el) => {
      ['id', 'aria-haspopup', 'aria-expanded', 'aria-pressed', 'data-slot', 'data-base-ui-tooltip-trigger',
        'data-engagement-action'].forEach((a) => el.removeAttribute(a));
    });

    const button = cell.querySelector('button') || cell;
    const label = fullNumber(count) + ' Views';
    button.setAttribute('aria-label', label);
    button.setAttribute('title', label);

    const svg = cell.querySelector('svg');
    if (svg) setIcon(svg);

    let num = cell.querySelector('.x-animated-count-visual');
    if (!num) {
      // Template had no number shown (0 replies): add the same markup X uses for counts.
      const outer = document.createElement('span');
      outer.className = 'inline-flex overflow-hidden';
      outer.innerHTML =
        '<span class="inline-flex tabular-nums text-subtext2 ps-1"><span class="x-animated-count-visual" dir="ltr"></span></span>';
      (svg ? svg.parentElement : button).appendChild(outer);
      num = outer.querySelector('.x-animated-count-visual');
    }
    num.textContent = format(count);
    return cell;
  }

  function processGroup(group) {
    const like = group.querySelector(':scope > [data-engagement-action="like"]');
    const reply = group.querySelector(':scope > [data-engagement-action="reply"]');
    if (!like || !reply) return;

    const existing = group.querySelector(SELECTOR);
    if (!existing && hasNativeViews(group)) return;

    const id = tweetIdOf(group);
    const count = id && !isFocalTweet(id) ? views.get(id) : undefined;

    if (existing) {
      if (existing.getAttribute(ATTR) === id && existing.dataset.bvbCount === String(count)) return;
      existing.remove();
    }
    if (count == null) return;

    like.after(buildCell(reply, id, count));
  }

  let scheduled = false;
  function scheduleScan() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      document.querySelectorAll('div[role="group"]').forEach((g) => {
        try {
          processGroup(g);
        } catch (_) {}
      });
    });
  }

  new MutationObserver(scheduleScan).observe(document.documentElement, {
    childList: true,
    subtree: true,
  });
})();
