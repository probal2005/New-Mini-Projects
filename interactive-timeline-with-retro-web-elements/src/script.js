/* =========================================================
   ATLAS · THE WEB DESIGN TIME MACHINE
   vanilla JS — no build step, no dependencies
   ========================================================= */
(function () {
  'use strict';

  /* ---------- icons (Lucide-style inline SVG, no emoji) --- */
  var ICONS = {
    chevronLeft: '<path d="m15 18-6-6 6-6"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    volumeOff: '<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="m22 9-6 6"/><path d="m16 9 6 6"/>',
    volumeOn: '<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/>',
    arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    compass: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a15 15 0 0 0 0 20 15 15 0 0 0 0-20"/><path d="M2 12h20"/>',
    mapPin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
    star: '<polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.8 5.8 21 7 14.1 2 9.3 8.9 8.3"/>',
    rss: '<path d="M4 11a9 9 0 0 1 9 9"/><path d="M4 4a16 16 0 0 1 16 16"/><circle cx="5" cy="19" r="1"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="1"/><path d="m22 7-10 5L2 7"/>',
    menu: '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m5 5 1.5 1.5"/><path d="m17.5 17.5 1.5 1.5"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m5 19 1.5-1.5"/><path d="m17.5 6.5 1.5-1.5"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/>',
    alert: '<path d="m21.7 18-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    construction: '<rect x="2" y="6" width="20" height="8" rx="1"/><path d="M17 14v7"/><path d="M7 14v7"/><path d="M17 3v3"/><path d="M7 3v3"/><path d="m10 14 2.3 3.7"/><path d="m14 6 3.7 2.3"/><path d="M10 6 6.3 8.3"/><path d="m14 14 3.7-2.3"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    pointer: '<path d="m4 4 7.07 17 2.51-7.39L21 11.07z"/>',
    camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/>',
    route: '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
    bookOpen: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>'
  };
  function icon(name, cls) {
    return '<svg class="ico ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }

  /* ---------- content ------------------------------------ */
  var IMG = {
    kuwait: 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7',
    tokyo: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf',
    iceland: 'https://images.unsplash.com/photo-1504829857797-ddff29c27927',
    pakistan: 'https://images.unsplash.com/photo-1589308078059-be1415eab4c3',
    hero: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee',
    story: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e'
  };
  function img(key, w, h, alt, label) {
    var src = IMG[key] + '?auto=format&fit=crop&w=' + w + '&h=' + h + '&q=70';
    return '<img src="' + src + '" width="' + w + '" height="' + h + '" alt="' + alt + '" ' +
      'loading="lazy" decoding="async" style="aspect-ratio:' + w + '/' + h + '" ' +
      'onerror="Atlas.imgFail(this,\'' + (label || alt) + '\')">';
  }

  var DESTS = [
    { name: 'Kuwait City', country: 'Kuwait', key: 'kuwait', code: 'KWI',
      blurb: 'Salt wind off the Gulf, a skyline that reads like a signature, and dinner that starts at midnight.',
      meta: '4 nights · Gulf coast', tint: '#2E6E8E' },
    { name: 'Tokyo', country: 'Japan', key: 'tokyo', code: 'HND',
      blurb: 'Thirteen million people, and a city that still whispers at six in the morning.',
      meta: '6 nights · Kanto', tint: '#8E4A5A' },
    { name: 'Reykjavik', country: 'Iceland', key: 'iceland', code: 'KEF',
      blurb: 'Black sand, green sky, and roads that simply end at the water.',
      meta: '5 nights · Sudurland', tint: '#2F6B63' },
    { name: 'Hunza', country: 'Pakistan', key: 'pakistan', code: 'GIL',
      blurb: 'Apricot valleys under seven thousand metres of snow, and a very old kind of silence.',
      meta: '9 nights · Gilgit-Baltistan', tint: '#6B5A2E' }
  ];
  var NAV = ['Home', 'Destinations', 'Stories', 'About'];
  var HEAD = 'The world is waiting.';
  var LEAD = 'Atlas finds the extraordinary places that never make the front page, and the quiet routes that get you there.';
  var STORY = {
    kicker: 'Field notes',
    title: 'The long way to Hunza',
    text: 'Three weeks on the Karakoram Highway, travelling at the speed of the trucks. What the road teaches you about arriving late.',
    by: 'Noor Haddad', read: '12 min read'
  };
  var JOIN = { title: 'Join the Atlas letter', text: 'One dispatch a month: a place, a route, and exactly how to go now.' };
  var COPY = 'Atlas Travel Company. Made for people who leave.';

  /* ---------- eras --------------------------------------- */
  var ERAS = [
    { id: 'terminal', year: 1981, name: 'Terminal era',
      tok: { bg: '#060807', fg: '#33FF66', accent: '#33FF66', muted: '#1E7A45', surface: '#0B120D', line: '#154C29',
             radius: 0, gap: 16, hero: 40, maxw: 900 } },
    { id: 'docs', year: 1991, name: 'Hypertext era',
      tok: { bg: '#FFFFFF', fg: '#000000', accent: '#0000EE', muted: '#4A4A4A', surface: '#FFFFFF', line: '#999999',
             radius: 0, gap: 10, hero: 34, maxw: 760 } },
    { id: 'portal', year: 1998, name: 'GeoCities era',
      tok: { bg: '#0B1F6B', fg: '#FFFFFF', accent: '#FFE84D', muted: '#8FF6FF', surface: '#16278A', line: '#00E5FF',
             radius: 0, gap: 10, hero: 44, maxw: 820 } },
    { id: 'glossy', year: 2005, name: 'Web 2.0 era',
      tok: { bg: '#E9EEF5', fg: '#1F2A37', accent: '#FF7A18', muted: '#5B6B7F', surface: '#FFFFFF', line: '#B9C6D6',
             radius: 8, gap: 14, hero: 28, maxw: 940 } },
    { id: 'flat', year: 2012, name: 'Flat responsive era',
      tok: { bg: '#ECF0F1', fg: '#2C3E50', accent: '#1ABC9C', muted: '#7F8C8D', surface: '#FFFFFF', line: '#DDE4E6',
             radius: 3, gap: 20, hero: 46, maxw: 1100 } },
    { id: 'minimal', year: 2020, name: 'Minimal product era',
      tok: { bg: '#F7F6F3', fg: '#14171A', accent: '#2563EB', muted: '#6B7280', surface: '#FFFFFF', line: '#E6E3DD',
             radius: 16, gap: 26, hero: 64, maxw: 1120 },
      tokDark: { bg: '#0E1012', fg: '#F2F3F5', accent: '#5B8DEF', muted: '#9AA3AD', surface: '#17191C', line: '#282C31',
             radius: 16, gap: 26, hero: 64, maxw: 1120 } },
    { id: 'spatial', year: 2026, name: 'Spatial era',
      tok: { bg: '#07080A', fg: '#F4F5F7', accent: '#0060A9', muted: '#8A9199', surface: '#14161A', line: '#252930',
             radius: 6, gap: 22, hero: 104, maxw: 1240 } }
  ];
  var MIN_Y = 1981, MAX_Y = 2026;

  /* ---------- renderers ---------------------------------- */
  var R = {};

  /* 1981 — terminal */
  var TERM_CMDS = [
    { k: '[01]', c: 'DESTINATIONS' }, { k: '[02]', c: 'ABOUT' },
    { k: '[03]', c: 'STORIES' }, { k: '[04]', c: 'JOIN' }
  ];
  R.terminal = function () {
    var rule = new Array(65).join('=');
    var dash = new Array(65).join('-');
    var cmds = TERM_CMDS.map(function (c) {
      return '<button class="term-cmd" type="button" data-cmd="' + c.c.toLowerCase() + '"><span class="k">' + c.k + '</span> ' + c.c + '</button>';
    }).join('');
    var ascii = [
      '        .-~~~-.        ',
      '  .- ~ ~-(       )_ _  ',
      ' /                    ~ -.',
      '|      A T L A S          \\',
      ' \\                    .\'',
      '   ~- . _____ . -~'
    ].join('\n');
    return '<div class="wrap"><section class="term" id="term" tabindex="0" aria-label="Atlas terminal, type help for commands">' +
      '<pre class="term-boot">ATLAS TRAVEL SYSTEM  ·  NODE 04  ·  1200 BAUD\nCONNECTED 04:12  ·  1 USER ONLINE  ·  MEMORY OK</pre>' +
      '<p class="term-rule">' + rule + '</p>' +
      '<h1 class="term-h rise" style="--i:0">THE WORLD IS WAITING.</h1>' +
      '<p class="rise" style="--i:1">' + LEAD.toUpperCase() + '</p>' +
      '<pre class="term-ascii rise" style="--i:2">' + ascii + '</pre>' +
      '<p class="term-rule">' + dash + '</p>' +
      '<p>SELECT AN OPTION, OR TYPE A COMMAND:</p>' +
      '<div class="rise" style="--i:3">' + cmds + '</div>' +
      '<p class="term-rule">' + dash + '</p>' +
      '<div class="term-log" id="termLog">READY.</div>' +
      '<div class="term-line"><span class="prompt">atlas:~$</span><span id="termInput"></span><span class="caret"></span></div>' +
      '<p class="term-rule">' + dash + '</p>' +
      '<pre class="term-boot">(C) ' + COPY.toUpperCase() + '</pre>' +
      '</section></div>';
  };

  /* 1991 — hypertext document */
  R.docs = function () {
    var links = NAV.map(function (n) { return '<a href="#atlas-' + n.toLowerCase() + '">' + n + '</a>'; }).join(' | ');
    var list = DESTS.map(function (d) {
      return '<li><a href="#' + d.key + '">' + d.name + ', ' + d.country + '</a> - ' + d.blurb + '</li>';
    }).join('');
    return '<div class="wrap"><article class="doc">' +
      '<p>' + links + '</p><hr>' +
      '<h1 class="rise" style="--i:0">Atlas - Explore the World</h1>' +
      '<p class="rise" style="--i:1"><b>' + HEAD + '</b></p>' +
      '<p>' + LEAD + '</p>' +
      '<p>' + img('hero', 260, 195, 'Aerial view of a mountain range at dawn', 'Atlas') + '</p>' +
      '<hr>' +
      '<h2 id="atlas-destinations">Featured destinations</h2><ul>' + list + '</ul>' +
      '<hr><h2 id="atlas-stories">Story: ' + STORY.title + '</h2>' +
      '<p>' + STORY.text + ' <a href="#story">Read the full text</a>.</p>' +
      '<p>By ' + STORY.by + '. ' + STORY.read + '.</p>' +
      '<hr><h2 id="atlas-about">' + JOIN.title + '</h2>' +
      '<p>' + JOIN.text + ' Send electronic mail to <a href="#join">atlas@atlas.example</a> with the word SUBSCRIBE.</p>' +
      '<hr><address>Last modified: 12 August 1991. (C) ' + COPY + '</address>' +
      '</article></div>';
  };

  /* 1998 — portal */
  R.portal = function () {
    var rows = DESTS.map(function (d, i) {
      return '<div class="portal-dest"><div class="ph">' + img(d.key, 120, 120, d.name + ', ' + d.country, d.name) + '</div>' +
        '<div><b style="color:#FFE84D">' + d.name.toUpperCase() + '</b>' + (i === 0 ? '<span class="newbadge">NEW!</span>' : '') +
        '<br>' + d.blurb + '<br><a href="#' + d.key + '">More info &gt;&gt;</a></div></div>';
    }).join('');
    var nav = NAV.map(function (n) { return '<a class="btn98" href="#' + n.toLowerCase() + '">' + n + '</a>'; }).join(' ');
    return '<div class="wrap"><div class="portal-shell">' +
      '<div class="marquee"><span>*** WELCOME TO ATLAS ***  ' + HEAD.toUpperCase() + '  ***  4 NEW DESTINATIONS ADDED  ***  SIGN THE GUESTBOOK  ***  THIS SITE IS BEST VIEWED WITH A 56K MODEM  ***</span></div>' +
      '<h1 class="portal-title rise" style="--i:0">Atlas</h1>' +
      '<p class="portal-sub">~*~ EXPLORE THE WORLD ~*~</p>' +
      '<div class="hr98"></div>' +
      '<div style="text-align:center">' + nav + '</div>' +
      '<div class="portal-table rise" style="--i:1">' +
      '<div>' +
      '<div class="portal-cell"><h3>Site menu</h3>' +
      '<a href="#dest">Destinations</a><br><a href="#story">Travel stories</a><br><a href="#join">Mailing list</a><br>' +
      '<a href="#guest">Guestbook</a><br><a href="#links">Cool links</a><br><a href="#web">Atlas webring</a>' +
      '</div>' +
      '<div class="portal-cell"><h3>Visitors</h3>' +
      '<button class="counter" id="counter" type="button" aria-label="Visitor counter, click to add a visit"></button>' +
      '<p style="font-size:11px;margin-top:6px">You are visitor number... click it!</p></div>' +
      '<div class="portal-cell"><h3>Awards</h3><p style="font-size:11px">Winner: BEST TRAVEL HOMEPAGE, September 1998, Geo-Web Awards Committee.</p></div>' +
      '</div>' +
      '<div>' +
      '<div class="portal-cell"><h3>Featured destinations</h3>' + rows + '</div>' +
      '<div class="hr98"></div>' +
      '<div class="portal-cell"><h3>Story of the month</h3>' +
      '<b style="color:#FFE84D">' + STORY.title + '</b><br>' + STORY.text +
      '<br><br><a class="btn98" href="#story">Read story</a> <a class="btn98" href="#join">Join list</a></div>' +
      '</div></div>' +
      '<div class="hr98"></div>' +
      '<p class="best-viewed">Best viewed at 800x600 in Netscape Navigator 4.0</p>' +
      '<p class="under-con">' + icon('construction') + ' This page is under construction. Come back soon!</p>' +
      '<p class="best-viewed">(C) 1998 ' + COPY + '</p>' +
      '</div></div>';
  };

  /* 2005 — web 2.0 */
  R.glossy = function () {
    var tabs = NAV.map(function (n, i) {
      return '<button class="g-tab" type="button" aria-current="' + (i === 0 ? 'true' : 'false') + '">' + n + '</button>';
    }).join('');
    var cards = DESTS.map(function (d) {
      return '<div class="g-card"><div class="ph">' + img(d.key, 400, 250, d.name + ', ' + d.country, d.name) + '</div>' +
        '<h3>' + d.name + '</h3><p>' + d.blurb + '</p></div>';
    }).join('');
    var stars = [1, 2, 3, 4, 5].map(function (i) {
      return '<button class="star' + (i <= 4 ? ' on' : '') + '" type="button" data-v="' + i + '" aria-label="Rate ' + i + ' out of 5">' + icon('star') + '</button>';
    }).join('');
    return '<div class="wrap">' +
      '<div class="g-bar rise" style="--i:0"><div class="g-logo">' + icon('compass') + 'Atlas<span style="font:400 11px/1 Verdana;color:#5B6B7F;margin-left:6px">beta</span></div>' +
      '<div class="g-tabs">' + tabs + '</div></div>' +
      '<div class="g-panel rise" style="--i:1"><div class="g-cols">' +
      '<div><div class="g-hero"><h1>' + HEAD + '</h1><p class="lead">' + LEAD + '</p>' +
      '<button class="g-shine" type="button">' + icon('arrowRight') + ' Start exploring</button></div>' +
      '<div class="g-grid">' + cards + '</div></div>' +
      '<aside>' +
      '<div class="module"><h4>Rate this trip</h4><div class="m-body" id="rateBox">' +
      '<div class="stars" id="stars" role="group" aria-label="Star rating">' + stars + '</div>' +
      '<p class="rate-txt" id="rateTxt">4.0 out of 5 - 1,284 votes</p></div></div>' +
      '<div class="module"><h4>Subscribe</h4><div class="m-body"><p style="color:#5B6B7F;font-size:11.5px">' + JOIN.text + '</p>' +
      '<p style="margin-top:8px"><span class="rss">' + icon('rss') + ' RSS 2.0</span></p></div></div>' +
      '<div class="module"><h4>Travel story</h4><div class="m-body"><b style="color:#1F4E86;font-size:12px">' + STORY.title + '</b>' +
      '<p style="color:#5B6B7F;font-size:11.5px;margin-top:4px">' + STORY.text + '</p>' +
      '<p style="font-size:11px;color:#8A99AB;margin-top:6px">' + STORY.by + ' - ' + STORY.read + '</p></div></div>' +
      '</aside></div></div>' +
      '<p style="text-align:center;color:#5B6B7F;font-size:11px;margin-top:16px">(C) 2005 ' + COPY + '</p>' +
      '</div>';
    };

  /* 2012 — flat */
  R.flat = function () {
    var links = NAV.map(function (n) { return '<a href="#' + n.toLowerCase() + '">' + n + '</a>'; }).join('');
    var strip = [
      { i: 'route', b: '4 continents', s: 'Routes we walked ourselves', c: '#1ABC9C' },
      { i: 'camera', b: '2,400 photos', s: 'No stock, no filters', c: '#3498DB' },
      { i: 'clock', b: '48 hours', s: 'Average reply time', c: '#E67E22' },
      { i: 'mapPin', b: '96 places', s: 'Indexed and verified', c: '#9B59B6' }
    ].map(function (s) {
      return '<div style="background:' + s.c + '">' + icon(s.i) + '<b>' + s.b + '</b><small>' + s.s + '</small></div>';
    }).join('');
    var cards = DESTS.map(function (d, i) {
      return '<article class="f-card rise" style="--i:' + (i + 2) + '"><div class="ph">' + img(d.key, 480, 320, d.name + ', ' + d.country, d.name) + '</div>' +
        '<div class="b"><h3>' + d.name + '</h3><p>' + d.blurb + '</p></div></article>';
    }).join('');
    return '<header class="f-nav"><div class="wrap">' +
      '<div class="f-brand">' + icon('compass') + ' Atlas</div>' +
      '<nav class="f-links">' + links + '</nav>' +
      '<button class="f-burger" id="burger" type="button" aria-label="Open menu" aria-expanded="false">' + icon('menu') + '</button>' +
      '</div></header>' +
      '<section class="f-hero"><div class="wrap">' +
      '<h1 class="rise" style="--i:0">' + HEAD + '</h1><p class="rise" style="--i:1">' + LEAD + '</p>' +
      '<button class="f-btn" id="toastBtn" type="button">' + icon('mail') + ' Get the newsletter</button> ' +
      '<button class="f-btn ghost" type="button">Browse destinations</button>' +
      '</div></section>' +
      '<div class="f-strip">' + strip + '</div>' +
      '<section class="f-section"><div class="wrap"><h2>Featured destinations</h2>' +
      '<p class="sub">Four places worth rearranging a year for.</p>' +
      '<div class="f-cards">' + cards + '</div></div></section>' +
      '<section class="f-cta"><div class="wrap"><h2 style="font:600 24px/1.2 var(--font-display)">' + STORY.title + '</h2>' +
      '<p style="max-width:600px;margin:12px auto 0;color:#B7C4CE">' + STORY.text + '</p>' +
      '<button class="f-btn" style="margin-top:20px" type="button">Read the story</button></div></section>' +
      '<footer class="f-foot"><div class="wrap">(C) 2012 ' + COPY + '</div></footer>';
  };

  /* 2020 — minimal product */
  R.minimal = function () {
    var links = NAV.map(function (n) { return '<a href="#' + n.toLowerCase() + '">' + n + '</a>'; }).join('');
    var cards = DESTS.map(function (d, i) {
      return '<article class="m-card rise" style="--i:' + (i + 2) + '"><div class="ph">' + img(d.key, 520, 390, d.name + ', ' + d.country, d.name) + '</div>' +
        '<div class="b"><h3>' + d.name + '</h3><p>' + d.blurb + '</p>' +
        '<p style="font:500 11px/1 var(--font-ui);letter-spacing:.12em;text-transform:uppercase;margin-top:12px;color:var(--muted)">' + d.meta + '</p></div></article>';
    }).join('');
    return '<div class="wrap">' +
      '<header class="m-nav"><div class="m-brand">' + icon('compass') + ' Atlas</div>' +
      '<nav class="m-links">' + links + '</nav>' +
      '<button class="m-toggle" id="themeBtn" type="button" aria-pressed="false">' + icon('moon') + '<span id="themeLbl">Dark</span></button></header>' +
      '<section class="m-hero"><p class="eyebrow rise" style="--i:0">Independent travel guides</p>' +
      '<h1 class="rise" style="--i:1">' + HEAD + '</h1>' +
      '<p class="rise" style="--i:2">' + LEAD + '</p>' +
      '<div class="m-actions rise" style="--i:3"><a class="m-btn" href="#dest">Explore destinations ' + icon('arrowRight') + '</a>' +
      '<a class="m-btn sec" href="#story">Read the story</a></div></section>' +
      '<div class="m-figure ph rise" style="--i:4">' + img('hero', 1400, 600, 'Aerial view of a mountain range at dawn', 'Atlas') + '</div>' +
      '<div class="m-grid" id="dest">' + cards + '</div>' +
      '<section class="m-story"><div class="ph">' + img('story', 700, 525, 'A road curving through green highlands', STORY.title) + '</div>' +
      '<div><p class="eyebrow">' + STORY.kicker + '</p><h2>' + STORY.title + '</h2><p>' + STORY.text + '</p>' +
      '<p style="margin-top:18px;font-size:13.5px;color:var(--muted)">' + STORY.by + ' · ' + STORY.read + '</p></div></section>' +
      '<section class="m-join"><h2>' + JOIN.title + '</h2><p>' + JOIN.text + '</p>' +
      '<div class="m-form"><label class="sr-only" for="mMail">Email address</label>' +
      '<input id="mMail" type="email" placeholder="you@example.com"><button class="m-btn" type="button">Subscribe</button></div></section>' +
      '<footer class="m-foot"><span>© 2020 ' + COPY + '</span><span>Kuwait · Tokyo · Reykjavik · Hunza</span></footer>' +
      '</div>';
  };

  /* 2026 — spatial editorial */
  R.spatial = function () {
    var links = NAV.map(function (n) { return '<a href="#' + n.toLowerCase() + '">' + n + '</a>'; }).join('');
    var tiles = DESTS.map(function (d, i) {
      return '<article class="tile tile-dest rise" style="--i:' + (i + 2) + '">' +
        '<div class="ph">' + img(d.key, 520, 700, d.name + ', ' + d.country, d.name) + '</div>' +
        '<div class="t-body"><span class="code">' + d.code + ' — ' + d.country + '</span>' +
        '<h3>' + d.name + '</h3><p>' + d.blurb + '</p></div></article>';
    }).join('');
    var meta = [
      { l: 'Now boarding', v: 'Winter routes 2026' },
      { l: 'Written by', v: 'People who went' },
      { l: 'Updated', v: 'Eleven days ago' }
    ].map(function (m) { return '<div>' + m.l + '<b>' + m.v + '</b></div>'; }).join('');
    return '<div class="wrap">' +
      '<header class="s-nav"><div class="s-brand">Atlas<small>Explore the world</small></div><nav class="s-links">' + links + '</nav>' +
      '<a class="s-link" href="#join">Join ' + icon('arrowRight') + '</a></header>' +
      '<section class="s-hero rise" id="sHero" style="--i:0">' +
      '<div class="s-hero-media ph" id="heroMedia">' + img('hero', 1600, 800, 'Aerial view of a mountain range at dawn', 'Atlas') + '</div>' +
      '<div class="s-hero-copy"><h1>The world is <em>waiting.</em></h1>' +
      '<p class="lead">' + LEAD + '</p>' +
      '<span class="s-hold">' + icon('pointer') + ' Press and hold the image</span></div></section>' +
      '<div class="s-meta rise" style="--i:1">' + meta + '</div>' +
      '<div class="bento">' + tiles +
      '<div class="tile tile-wide rise" style="--i:6"><div><p class="eyebrow">' + STORY.kicker + '</p>' +
      '<h2 style="margin-top:10px">Four places, and the long way around</h2>' +
      '<p style="margin-top:12px">We do not rank cities. We follow one route at a time until it is worth telling you about, then we publish it whole.</p></div>' +
      '<a class="s-link" href="#dest">All destinations ' + icon('arrowRight') + '</a></div></div>' +
      '<section class="s-story"><div class="ph">' + img('story', 900, 620, 'A road curving through green highlands', STORY.title) + '</div>' +
      '<div class="b"><p class="eyebrow">' + STORY.kicker + ' — ' + STORY.read + '</p><h2>' + STORY.title + '</h2>' +
      '<p>' + STORY.text + '</p><a class="s-link" href="#story">Read the field notes ' + icon('arrowRight') + '</a></div></section>' +
      '<section class="s-join" id="join"><div><h2>' + JOIN.title + '</h2><p>' + JOIN.text + '</p></div>' +
      '<div class="s-form"><label class="sr-only" for="sMail">Email address</label>' +
      '<input id="sMail" type="email" placeholder="you@example.com"><button type="button">Subscribe</button></div></section>' +
      '<footer class="s-foot"><span>© 2026 ' + COPY + '</span><span>KWI · HND · KEF · GIL</span></footer>' +
      '</div>';
  };

  /* ---------- dom refs ----------------------------------- */
  var root = document.documentElement;
  var stage = document.getElementById('stage');
  var range = document.getElementById('tlRange');
  var tlYear = document.getElementById('tlYear');
  var tlEra = document.getElementById('tlEra');
  var tlFill = document.getElementById('tlFill');
  var tlTicks = document.getElementById('tlTicks');
  var tlBubble = document.getElementById('tlBubble');
  var timeline = document.getElementById('timeline');
  var live = document.getElementById('live');
  var hint = document.getElementById('hint');
  var toasts = document.getElementById('toasts');
  var cursor = document.getElementById('cursor');

  var state = {
    year: 2026, eraIdx: 6, dark: false, sound: false, interacted: false,
    swapTimer: null, oldLayer: null, rafPending: false, lastAnnounce: 0
  };

  /* ---------- colour helpers ----------------------------- */
  function hex2rgb(h) {
    var n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mix(a, b, t) {
    var A = hex2rgb(a), B = hex2rgb(b);
    return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * t) + ',' + Math.round(A[1] + (B[1] - A[1]) * t) + ',' +
      Math.round(A[2] + (B[2] - A[2]) * t) + ')';
  }
  function num(a, b, t) { return a + (b - a) * t; }
  function tokensOf(i) {
    var e = ERAS[i];
    return (e.id === 'minimal' && state.dark && e.tokDark) ? e.tokDark : e.tok;
  }

  function eraIndexFor(year) {
    var idx = 0;
    for (var i = 0; i < ERAS.length; i++) if (year >= ERAS[i].year) idx = i;
    return idx;
  }

  /* interpolate a subset of tokens toward the next era so the years
     between milestones are not dead space, without breaking authenticity */
  function applyTokens(year) {
    var i = eraIndexFor(year);
    var a = tokensOf(i), b = a, w = 0;
    if (i < ERAS.length - 1) {
      var span = ERAS[i + 1].year - ERAS[i].year;
      var t = Math.min(1, Math.max(0, (year - ERAS[i].year) / span));
      b = tokensOf(i + 1);
      w = 0.55 * Math.pow(t, 4);
    }
    var s = root.style;
    s.setProperty('--bg', mix(a.bg, b.bg, w));
    s.setProperty('--fg', mix(a.fg, b.fg, w));
    s.setProperty('--accent', mix(a.accent, b.accent, w));
    s.setProperty('--muted', mix(a.muted, b.muted, w));
    s.setProperty('--surface', mix(a.surface, b.surface, w));
    s.setProperty('--line', mix(a.line, b.line, w));
    s.setProperty('--radius', num(a.radius, b.radius, w).toFixed(1) + 'px');
    s.setProperty('--gap', num(a.gap, b.gap, w).toFixed(1) + 'px');
    s.setProperty('--maxw', Math.round(num(a.maxw, b.maxw, w)) + 'px');
    var h = num(a.hero, b.hero, w);
    s.setProperty('--hero', 'min(' + h.toFixed(0) + 'px, calc(9vw + 18px))');
  }

  /* ---------- layer swap --------------------------------- */
  function finishSwap() {
    if (state.swapTimer) { clearTimeout(state.swapTimer); state.swapTimer = null; }
    if (state.oldLayer && state.oldLayer.parentNode) state.oldLayer.parentNode.removeChild(state.oldLayer);
    state.oldLayer = null;
    stage.style.minHeight = '';
  }

  function swapTo(idx) {
    var era = ERAS[idx];
    finishSwap();
    var prev = stage.querySelector('.layer');
    var h = stage.offsetHeight;
    var y = window.scrollY;

    var next = document.createElement('div');
    next.className = 'layer is-in e-' + era.id;
    next.innerHTML = R[era.id]();

    if (prev) { prev.classList.add('is-out'); state.oldLayer = prev; stage.style.minHeight = h + 'px'; }
    stage.appendChild(next);
    root.dataset.era = era.id;

    /* force reflow so the entrance transition runs */
    void next.offsetHeight;
    next.classList.remove('is-in');
    window.scrollTo(0, Math.min(y, Math.max(0, document.body.scrollHeight - window.innerHeight)));

    bindEra(era.id, next);
    updateCursorMode();
    blip(era.id);

    state.swapTimer = setTimeout(finishSwap, 700);
  }

  /* ---------- era-specific behaviour (easter eggs) -------- */
  var termBuffer = '';
  var termHandler = null;
  var cleanups = [];

  function bindEra(id, layer) {
    if (termHandler) { document.removeEventListener('keydown', termHandler); termHandler = null; }
    while (cleanups.length) { cleanups.pop()(); }

    if (id === 'terminal') {
      var log = layer.querySelector('#termLog');
      var inputEl = layer.querySelector('#termInput');
      termBuffer = '';
      var print = function (txt, cls) {
        log.innerHTML = '<span class="' + (cls || 'ok') + '">' + txt + '</span>';
      };
      var run = function (raw) {
        var cmd = raw.trim().toLowerCase();
        if (!cmd) return;
        if (cmd === 'help') {
          print('AVAILABLE: destinations · stories · about · join · ls · whoami · route · clear · sudo travel · 2026\nHIDDEN COMMANDS UNLOCKED. NICE TYPING.');
        } else if (cmd === 'destinations' || cmd === 'ls') {
          print(DESTS.map(function (d, i) {
            return '[' + ('0' + (i + 1)).slice(-2) + '] ' + d.name.toUpperCase() + ', ' + d.country.toUpperCase() + '  ' + d.meta.toUpperCase();
          }).join('\n'));
        } else if (cmd === 'about') {
          print('ATLAS INDEXES EXTRAORDINARY PLACES.\nFOUR PEOPLE. NO ADVERTISING. ONE DISPATCH A MONTH.');
        } else if (cmd === 'stories') {
          print(STORY.title.toUpperCase() + ' — ' + STORY.by.toUpperCase() + ' — ' + STORY.read.toUpperCase() + '\n' + STORY.text.toUpperCase());
        } else if (cmd === 'join') {
          print('MAIL "SUBSCRIBE" TO ATLAS@ATLAS.EXAMPLE. NO POSTAGE REQUIRED IN 1981.');
        } else if (cmd === 'whoami') {
          print('GUEST. TRAVELLING AT 1200 BAUD. LOCATION UNVERIFIED.');
        } else if (cmd === 'route') {
          print('KWI -> HND -> KEF -> GIL. TOTAL 21,400 KM. ETA: A GOOD YEAR.');
        } else if (cmd === 'clear') {
          print('READY.');
        } else if (cmd === 'sudo travel') {
          print('PERMISSION GRANTED. PACK LIGHTLY.');
        } else if (cmd === '2026') {
          print('TIME TRAVEL INITIATED...');
          setTimeout(function () { setYear(2026, true); }, 500);
        } else {
          print('COMMAND NOT FOUND: ' + cmd.toUpperCase() + '. TYPE "HELP".', 'err');
        }
      };
      Array.prototype.forEach.call(layer.querySelectorAll('.term-cmd'), function (b) {
        b.addEventListener('click', function () { run(b.dataset.cmd); });
      });
      termHandler = function (e) {
        if (e.target.closest && e.target.closest('.timeline')) return;
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        if (e.key === 'Backspace') { termBuffer = termBuffer.slice(0, -1); e.preventDefault(); }
        else if (e.key === 'Enter') { run(termBuffer); termBuffer = ''; }
        else if (e.key.length === 1) { termBuffer = (termBuffer + e.key).slice(0, 40); }
        else return;
        inputEl.textContent = termBuffer;
      };
      document.addEventListener('keydown', termHandler);
    }

    if (id === 'portal') {
      var count = 1998 + Math.floor(Math.random() * 400);
      var c = layer.querySelector('#counter');
      var draw = function () {
        c.innerHTML = String(count).padStart(6, '0').split('').map(function (n) { return '<i>' + n + '</i>'; }).join('');
      };
      draw();
      c.addEventListener('click', function () {
        count++; draw();
        c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
        blip('portal');
      });
    }

    if (id === 'glossy') {
      var starsEl = layer.querySelector('#stars');
      var txt = layer.querySelector('#rateTxt');
      starsEl.addEventListener('click', function (e) {
        var btn = e.target.closest('.star');
        if (!btn) return;
        var v = +btn.dataset.v;
        Array.prototype.forEach.call(starsEl.children, function (s, i) { s.classList.toggle('on', i < v); });
        txt.textContent = v.toFixed(1) + ' out of 5 - thanks for voting!';
        blip('glossy');
      });
      Array.prototype.forEach.call(layer.querySelectorAll('.g-tab'), function (tab) {
        tab.addEventListener('click', function () {
          Array.prototype.forEach.call(layer.querySelectorAll('.g-tab'), function (t) { t.setAttribute('aria-current', 'false'); });
          tab.setAttribute('aria-current', 'true');
        });
      });
    }

    if (id === 'flat') {
      var tb = layer.querySelector('#toastBtn');
      tb.addEventListener('click', function () { toast('Subscribed. Check your inbox in a moment.'); });
      var burger = layer.querySelector('#burger');
      var links = layer.querySelector('.f-links');
      burger.addEventListener('click', function () {
        var open = burger.getAttribute('aria-expanded') === 'true';
        burger.setAttribute('aria-expanded', String(!open));
        links.classList.toggle('open', !open);
      });
    }

    if (id === 'minimal') {
      var btn = layer.querySelector('#themeBtn');
      var lbl = layer.querySelector('#themeLbl');
      var sync = function () {
        btn.setAttribute('aria-pressed', String(state.dark));
        btn.innerHTML = (state.dark ? icon('sun') : icon('moon')) + '<span id="themeLbl">' + (state.dark ? 'Light' : 'Dark') + '</span>';
      };
      sync();
      btn.addEventListener('click', function () {
        state.dark = !state.dark;
        applyTokens(state.year);
        sync();
        blip('minimal');
      });
    }

    if (id === 'spatial') {
      var hero = layer.querySelector('#sHero');
      var media = layer.querySelector('#heroMedia');
      var map = document.getElementById('warpMap');
      var warping = false, scale = 0, raf = null;
      var step = function () {
        var target = warping ? 34 : 0;
        scale += (target - scale) * 0.12;
        map.setAttribute('scale', scale.toFixed(2));
        if (Math.abs(target - scale) > 0.2) { raf = requestAnimationFrame(step); }
        else { map.setAttribute('scale', String(target)); raf = null; if (!warping) hero.classList.remove('warping'); }
      };
      var start = function (e) {
        if (e.button === 2) return;
        warping = true; hero.classList.add('warping');
        if (!raf) raf = requestAnimationFrame(step);
      };
      var end = function () { warping = false; if (!raf) raf = requestAnimationFrame(step); };
      media.addEventListener('pointerdown', start);
      window.addEventListener('pointerup', end);
      cleanups.push(function () {
        window.removeEventListener('pointerup', end);
        if (raf) cancelAnimationFrame(raf);
        map.setAttribute('scale', '0');
      });
      media.addEventListener('pointercancel', end);
      media.addEventListener('pointerleave', end);

      /* pointer-reactive bento tiles */
      Array.prototype.forEach.call(layer.querySelectorAll('.tile'), function (tile) {
        tile.addEventListener('pointermove', function (e) {
          var r = tile.getBoundingClientRect();
          var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
          tile.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
          tile.style.setProperty('--my', (y * 100).toFixed(1) + '%');
          tile.style.setProperty('--ry', ((x - 0.5) * 5).toFixed(2) + 'deg');
          tile.style.setProperty('--rx', ((0.5 - y) * 5).toFixed(2) + 'deg');
        });
        tile.addEventListener('pointerleave', function () {
          tile.style.setProperty('--rx', '0deg'); tile.style.setProperty('--ry', '0deg');
        });
      });
    }
  }

  /* ---------- toast -------------------------------------- */
  function toast(msg) {
    var t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = icon('check') + '<span>' + msg + '</span>';
    toasts.appendChild(t);
    setTimeout(function () {
      t.classList.add('out');
      setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 320);
    }, 2600);
  }

  /* ---------- sound (off by default) --------------------- */
  var audioCtx = null;
  var VOICES = {
    terminal: { type: 'square', f: 320, d: 0.08 },
    docs: { type: 'sine', f: 520, d: 0.06 },
    portal: { type: 'sawtooth', f: 260, d: 0.14 },
    glossy: { type: 'sine', f: 740, d: 0.12 },
    flat: { type: 'triangle', f: 620, d: 0.1 },
    minimal: { type: 'sine', f: 880, d: 0.14 },
    spatial: { type: 'sine', f: 180, d: 0.35 }
  };
  function blip(id) {
    if (!state.sound) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      var v = VOICES[id] || VOICES.minimal;
      var o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = v.type; o.frequency.value = v.f;
      g.gain.setValueAtTime(0.0001, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.06, audioCtx.currentTime + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + v.d);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(); o.stop(audioCtx.currentTime + v.d + 0.02);
    } catch (err) { /* audio unavailable — silent by design */ }
  }

  /* ---------- Y2K easter egg ----------------------------- */
  var y2k = document.getElementById('y2k');
  document.getElementById('y2kHead').innerHTML = icon('alert') + ' ATLAS.EXE — Millennium notice';
  var y2kTimer = null;
  function maybeY2K(prev, now) {
    if (!(prev <= 1999 && now >= 2000)) return;
    y2k.classList.add('show');
    clearTimeout(y2kTimer);
    y2kTimer = setTimeout(function () { y2k.classList.remove('show'); }, 2400);
  }

  /* ---------- timeline ----------------------------------- */
  function buildTicks() {
    tlTicks.innerHTML = ERAS.map(function (e) {
      var p = ((e.year - MIN_Y) / (MAX_Y - MIN_Y)) * 100;
      return '<span class="tl-tick" data-y="' + e.year + '" style="left:' + p.toFixed(2) + '%"><i></i><b>' + e.year + '</b></span>';
    }).join('');
  }

  function thumbLeft() {
    var w = range.offsetWidth, th = 16;
    var p = (state.year - MIN_Y) / (MAX_Y - MIN_Y);
    return th / 2 + p * (w - th);
  }

  function paint() {
    var p = (state.year - MIN_Y) / (MAX_Y - MIN_Y);
    tlYear.textContent = state.year;
    tlEra.textContent = ERAS[state.eraIdx].name;
    tlFill.style.width = (p * 100) + '%';
    tlBubble.textContent = state.year;
    tlBubble.style.left = thumbLeft() + 'px';
    Array.prototype.forEach.call(tlTicks.children, function (t, i) {
      t.classList.toggle('active', i === state.eraIdx);
    });
  }

  function announce() {
    var now = Date.now();
    if (now - state.lastAnnounce < 400) return;
    state.lastAnnounce = now;
    live.textContent = state.year + ', ' + ERAS[state.eraIdx].name;
  }

  function setYear(y, fromCode) {
    y = Math.min(MAX_Y, Math.max(MIN_Y, Math.round(y)));
    var prev = state.year;
    if (y === prev) return;
    state.year = y;
    range.value = String(y);
    maybeY2K(prev, y);
    var idx = eraIndexFor(y);
    applyTokens(y);
    paint();
    if (idx !== state.eraIdx) { state.eraIdx = idx; swapTo(idx); }
    announce();
    if (!fromCode) markInteracted();
  }

  function markInteracted() {
    if (state.interacted) return;
    state.interacted = true;
    hint.classList.add('gone');
  }

  /* input: coalesce high-frequency events into one frame */
  var pendingValue = null;
  range.addEventListener('input', function () {
    pendingValue = +range.value;
    markInteracted();
    if (state.rafPending) return;
    state.rafPending = true;
    requestAnimationFrame(function () {
      state.rafPending = false;
      if (pendingValue !== null) { setYear(pendingValue); pendingValue = null; }
    });
  });
  range.addEventListener('change', function () {
    state.lastAnnounce = 0;
    announce();
  });
  range.addEventListener('pointerdown', function () { timeline.classList.add('dragging'); });
  ['pointerup', 'pointercancel', 'blur'].forEach(function (ev) {
    range.addEventListener(ev, function () { timeline.classList.remove('dragging'); });
  });
  range.addEventListener('focus', function () { timeline.classList.add('dragging'); });
  range.addEventListener('keydown', function (e) {
    if (e.key === 'Home') { setYear(MIN_Y); e.preventDefault(); }
    if (e.key === 'End') { setYear(MAX_Y); e.preventDefault(); }
    if (e.key === 'PageUp') { jump(1); e.preventDefault(); }
    if (e.key === 'PageDown') { jump(-1); e.preventDefault(); }
  });

  function jump(dir) {
    var idx = state.eraIdx;
    if (dir < 0) idx = (state.year > ERAS[idx].year) ? idx : idx - 1;
    else idx = idx + 1;
    idx = Math.min(ERAS.length - 1, Math.max(0, idx));
    setYear(ERAS[idx].year);
    markInteracted();
  }

  var btnPrev = document.getElementById('btnPrev');
  var btnNext = document.getElementById('btnNext');
  var btnSound = document.getElementById('btnSound');
  btnPrev.innerHTML = icon('chevronLeft');
  btnNext.innerHTML = icon('chevronRight');
  btnSound.innerHTML = icon('volumeOff');
  btnPrev.addEventListener('click', function () { jump(-1); });
  btnNext.addEventListener('click', function () { jump(1); });
  btnSound.addEventListener('click', function () {
    state.sound = !state.sound;
    btnSound.setAttribute('aria-pressed', String(state.sound));
    btnSound.setAttribute('aria-label', state.sound ? 'Turn era sounds off' : 'Turn era sounds on');
    btnSound.innerHTML = icon(state.sound ? 'volumeOn' : 'volumeOff');
    if (state.sound) blip(ERAS[state.eraIdx].id);
  });

  window.addEventListener('resize', paint);

  /* ---------- custom cursor (desktop, 2026 only) --------- */
  function updateCursorMode() {
    var fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
    root.classList.toggle('has-cursor', fine && ERAS[state.eraIdx].id === 'spatial');
  }
  window.addEventListener('pointermove', function (e) {
    if (!root.classList.contains('has-cursor')) return;
    cursor.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
    var over = e.target.closest && e.target.closest('a,button,.tile,.s-hero-media');
    cursor.classList.toggle('active', !!over);
  }, { passive: true });

  /* ---------- image fallback ----------------------------- */
  window.Atlas = {
    imgFail: function (el, label) {
      var d = document.createElement('div');
      d.className = 'ph-fail';
      d.style.height = '100%';
      d.style.minHeight = '120px';
      d.innerHTML = '<b>' + label + '</b><span>Photograph unavailable</span>';
      if (el.parentNode) el.parentNode.replaceChild(d, el);
    },
    goTo: setYear
  };

  /* ---------- boot --------------------------------------- */
  buildTicks();
  applyTokens(2026);
  state.eraIdx = eraIndexFor(2026);
  paint();
  swapTo(state.eraIdx);
  updateCursorMode();
  live.textContent = '2026, Spatial era';
  setTimeout(function () { if (!state.interacted) hint.classList.remove('gone'); }, 100);
  setTimeout(function () { if (!state.interacted) hint.classList.add('gone'); }, 14000);
})();