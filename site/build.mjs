// Builds the static site for snub.aliakpoyraz.com into site/public.
// Run from the repo root: node site/build.mjs
import { mkdirSync, rmSync, writeFileSync, copyFileSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const out = resolve(here, 'public');
const SITE = 'https://snub.aliakpoyraz.com';
const REPO = 'https://github.com/aliakpoyraz/snub';
// Chrome Web Store listing; when empty, the button leads to #install.
const STORE_URL =
  'https://chromewebstore.google.com/detail/snub-one-click-block-for/lfpafncpmkijpgkbomjbchgflmajgjco';
const version = JSON.parse(readFileSync(resolve(root, 'manifest.json'), 'utf8')).version;

const ICON =
  '<svg class="snub-btn__icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M6.4 6.4l11.2 11.2"/></svg>';
const GLYPH = (bg, fg) =>
  `<svg viewBox="16 16 96 96" aria-hidden="true"><rect x="16" y="16" width="96" height="96" rx="24" fill="${bg}"/><circle cx="64" cy="64" r="26" fill="none" stroke="${fg}" stroke-width="12"/><path d="M45.6 45.6 82.4 82.4" stroke="${bg}" stroke-width="20" stroke-linecap="round"/><path d="M45.6 45.6 82.4 82.4" stroke="${fg}" stroke-width="12" stroke-linecap="round"/></svg>`;
const lockup = (onRed) => `<span class="lockup">${onRed ? GLYPH('#fff', '#e11b29') : GLYPH('#f4212e', '#fff')}snub</span>`;

const T = {
  en: {
    lang: 'en',
    path: '/',
    other: { code: 'tr', path: '/tr/', label: 'Türkçe' },
    title: 'Snub: One-click block for X (Twitter)',
    desc: 'A red button next to every post on X. One click blocks the author, Shift-click mutes. Undo in a tap. Free, open source, MIT licensed, no data collected.',
    h1: 'Block anyone on X in one click.',
    lead: 'Snub puts a red button next to every post. Click it and the author is blocked. No menu, no confirmation dialog, no trip to their profile.',
    cta: STORE_URL ? 'Add to Chrome' : 'Get Snub',
    ctaNote: STORE_URL ? 'Free on the Chrome Web Store' : 'Coming soon to the Chrome Web Store',
    source: 'View the source',
    facts: ['Free', 'MIT licensed', 'No data collected'],
    try: 'Try it here. Nobody gets blocked for real.',
    tryShift: 'Shift-click mutes instead.',
    home: 'Home',
    demo: {
      count: '{n} snubbed',
      label: 'Block @{h}',
      doneLabel: 'Blocked @{h}',
      mutedLabel: 'Muted @{h}',
      blocked: 'Blocked @{h}',
      muted: 'Muted @{h}',
    },
    undo: 'Undo',
    emptyTitle: 'Your timeline is quiet now.',
    reset: 'Bring them back',
    posts: [
      ['Airdrop Bot 9000', 'airdrop_bot_9000', '2m', 'Claim your free airdrop now!!! Only 100 spots left, link in bio.'],
      ['Mira Kaya', 'mira_k_demo', '18m', 'Finally shipped the new onboarding flow. Two weeks of tiny fixes, one big sigh of relief.'],
      ['Reply Guy', 'reply_guy_3000', '1h', 'Actually, if you think about it, you are wrong. Source: me.'],
      ['Engagement Farm', 'engagement_farm_7', '3h', 'Like if you agree. Repost if you really agree. Follow for more.'],
    ],
    featuresTitle: 'What it does',
    features: [
      ['One click, any post', 'The button sits next to the time on every post, reply and quote, and next to the name on the post you opened.'],
      ['Block or mute', 'Pick what the button does. Shift-click does the other one.'],
      ['Undo', 'Every block shows Undo for a few seconds. The popup keeps a list you can reverse anytime.'],
      ['People lists too', 'Followers, following, likes, reposts and search results get the button as well.'],
      ['Gone from the page', 'Posts from the account you just blocked disappear right away. No reload.'],
      ['Careful mode', 'Ask for a second click before blocking, or show the button only when you hover a post.'],
    ],
    undoTitle: 'Changed your mind?',
    undoBody: 'Every block lands in the popup with a name, a picture and a time. One click on Unblock and they are back. The list stays on your computer.',
    popupAlt: 'The Snub popup with a list of blocked accounts and an Unblock button on each',
    privacyTitle: 'Nothing leaves your browser but the block.',
    privacy: [
      'No account, no analytics, no servers of ours.',
      'The only request Snub makes goes to x.com, from your open tab and with your own session. It is the same request X’s own Block menu sends.',
      'Your settings sync through your Chrome profile. Your history stays on this computer.',
    ],
    privacyLink: 'Read the privacy policy',
    ossTitle: 'Free and open source.',
    ossBody: 'MIT licensed. Read every line, report a bug, or send a fix.',
    ossRepo: 'Source code on GitHub',
    ossIssue: 'Report a bug',
    installTitle: 'Install',
    installStore: STORE_URL
      ? `<a href="${STORE_URL}">Add Snub from the Chrome Web Store</a>. It is free.`
      : 'Snub is on its way to the Chrome Web Store. Until it is there, installing from source takes a minute:',
    installSteps: [
      `<a href="${REPO}/archive/refs/heads/main.zip">Download the code</a> and unzip it.`,
      'Open <code>chrome://extensions</code> and turn on <b>Developer mode</b>.',
      'Click <b>Load unpacked</b> and pick the unzipped folder.',
    ],
    footNote: 'Snub is an independent project and is not affiliated with X Corp.',
    footBy: 'Made by',
    privacyPage: {
      title: 'Privacy policy · Snub',
      h1: 'Privacy policy',
      updated: 'Last updated: December 20, 2026',
      back: 'Back to Snub',
      body: `
<p><b>Snub does not collect, sell or share any data.</b> There is no account, no analytics, no tracking and no server run by the developer.</p>
<h2>What the extension stores</h2>
<ul>
  <li><b>Settings</b> (block or mute, confirmation, hover-only, people lists, on/off), stored with <code>chrome.storage.sync</code> so Chrome can sync them across your own signed-in browsers.</li>
  <li><b>Block history</b>: the handle, display name, profile picture address and time of the accounts you block or mute with Snub, up to the last 200. Stored with <code>chrome.storage.local</code>, on your computer only, so you can undo a block from the popup. You can clear it anytime from Settings, and it is removed when you uninstall the extension.</li>
</ul>
<h2>Network requests</h2>
<p>When you click the button, Snub sends one request to <code>x.com</code> (or <code>twitter.com</code>) to block, mute, unblock or unmute that account. The request comes from your open X tab and uses your existing X session, the same way X’s own Block button does. Snub reads X’s <code>ct0</code> cookie in that tab only to attach it to this request, as X requires. Nothing is sent anywhere else.</p>
<p>The popup may load profile pictures from <code>pbs.twimg.com</code>, X’s image server.</p>
<h2>This website</h2>
<p>snub.aliakpoyraz.com uses no cookies, no analytics and no third-party scripts. The demo on the home page runs entirely in your browser.</p>
<h2>Contact</h2>
<p>Questions or concerns: <a href="${REPO}/issues">open an issue on GitHub</a>.</p>`,
    },
  },
  tr: {
    lang: 'tr',
    path: '/tr/',
    other: { code: 'en', path: '/', label: 'English' },
    title: "Snub: X'te tek tıkla engelle",
    desc: "X'te her gönderinin yanına kırmızı bir düğme. Tek tık yazanı engeller, Shift ile tık sessize alır. Tek dokunuşla geri al. Ücretsiz, açık kaynak, MIT lisanslı, veri toplamaz.",
    h1: "X'te herkesi tek tıkla engelle.",
    lead: 'Snub her gönderinin yanına kırmızı bir düğme koyar. Tıkla, yazan hesap engellensin. Menü yok, onay penceresi yok, profile girmek yok.',
    cta: STORE_URL ? "Chrome'a ekle" : "Snub'ı edin",
    ctaNote: STORE_URL ? "Chrome Web Mağazası'nda ücretsiz" : "Yakında Chrome Web Mağazası'nda",
    source: 'Kaynak koda bak',
    facts: ['Ücretsiz', 'MIT lisanslı', 'Veri toplamaz'],
    try: 'Burada dene. Gerçekte kimse engellenmez.',
    tryShift: 'Shift ile tıklarsan sessize alır.',
    home: 'Anasayfa',
    demo: {
      count: '{n} hesap gitti',
      label: '@{h} hesabını engelle',
      doneLabel: '@{h} engellendi',
      mutedLabel: '@{h} sessize alındı',
      blocked: '@{h} engellendi',
      muted: '@{h} sessize alındı',
    },
    undo: 'Geri al',
    emptyTitle: 'Akışın sessizleşti.',
    reset: 'Geri getir',
    posts: [
      ['Airdrop Bot 9000', 'airdrop_bot_9000', '2dk', 'Ücretsiz airdrop için son 100 kişi!!! Link profilde.'],
      ['Mira Kaya', 'mira_k_demo', '18dk', 'Yeni kayıt akışını sonunda yayına aldık. İki hafta küçük düzeltme, bir büyük oh be.'],
      ['Reply Guy', 'reply_guy_3000', '1s', 'Aslında düşünürsen yanılıyorsun. Kaynak: ben.'],
      ['Engagement Farm', 'engagement_farm_7', '3s', 'Katılıyorsan beğen. Çok katılıyorsan yeniden gönder. Daha fazlası için takip et.'],
    ],
    featuresTitle: 'Ne yapar',
    features: [
      ['Her gönderide tek tık', 'Düğme her gönderi, yanıt ve alıntıda zamanın yanında, açtığın gönderide de ismin yanında durur.'],
      ['Engelle ya da sessize al', 'Düğmenin ne yapacağını sen seç. Shift ile tıklarsan diğerini yapar.'],
      ['Geri al', 'Her engellemeden sonra birkaç saniye Geri al çıkar. Açılır pencerede istediğin an geri alabileceğin bir liste durur.'],
      ['Kişi listelerinde de', 'Takipçiler, takip edilenler, beğenenler, yeniden gönderenler ve arama sonuçlarında da düğme çıkar.'],
      ['Sayfadan anında kalkar', 'Engellediğin hesabın gönderileri hemen kaybolur. Sayfayı yenilemen gerekmez.'],
      ['Temkinli mod', 'Engellemeden önce ikinci tık iste ya da düğmeyi yalnızca gönderinin üstüne gelince göster.'],
    ],
    undoTitle: 'Fikrini mi değiştirdin?',
    undoBody: "Her engelleme açılır pencereye adı, fotoğrafı ve zamanıyla düşer. Engeli kaldır'a bir tık, hesap geri gelir. Liste bilgisayarında kalır.",
    popupAlt: 'Engellenen hesapların listesi ve her birinin yanında Engeli kaldır düğmesiyle Snub açılır penceresi',
    privacyTitle: 'Tarayıcından engelleme dışında hiçbir şey çıkmaz.',
    privacy: [
      'Hesap yok, analitik yok, bize ait sunucu yok.',
      "Snub'ın yaptığı tek istek x.com'a gider, açık sekmenden ve senin oturumunla. X'in kendi Engelle menüsünün gönderdiği isteğin aynısıdır.",
      'Ayarların Chrome profilinle eşitlenir. Geçmişin bu bilgisayarda kalır.',
    ],
    privacyLink: 'Gizlilik politikasını oku',
    ossTitle: 'Ücretsiz ve açık kaynak.',
    ossBody: 'MIT lisanslı. Her satırı oku, hata bildir ya da düzeltme gönder.',
    ossRepo: "GitHub'da kaynak kod",
    ossIssue: 'Sorun bildir',
    installTitle: 'Kurulum',
    installStore: STORE_URL
      ? `<a href="${STORE_URL}">Snub'ı Chrome Web Mağazası'ndan ekle</a>. Ücretsiz.`
      : "Snub Chrome Web Mağazası'na yolda. Orada olana kadar kaynaktan kurmak bir dakika sürer:",
    installSteps: [
      `<a href="${REPO}/archive/refs/heads/main.zip">Kodu indir</a> ve zip'i aç.`,
      '<code>chrome://extensions</code> adresini aç, <b>Geliştirici modu</b>nu aç.',
      "<b>Paketlenmemiş öğe yükle</b>'ye tıkla ve açtığın klasörü seç.",
    ],
    footNote: 'Snub bağımsız bir projedir, X Corp. ile bir bağı yoktur.',
    footBy: 'Yapan',
    privacyPage: {
      title: 'Gizlilik politikası · Snub',
      h1: 'Gizlilik politikası',
      updated: 'Son güncelleme: 20 Aralık 2026',
      back: "Snub'a dön",
      body: `
<p><b>Snub hiçbir veri toplamaz, satmaz, paylaşmaz.</b> Hesap, analitik, takip ya da geliştiriciye ait bir sunucu yoktur.</p>
<h2>Eklentinin sakladıkları</h2>
<ul>
  <li><b>Ayarlar</b> (engelle ya da sessize al, onay, yalnızca üstüne gelince, kişi listeleri, açık/kapalı) <code>chrome.storage.sync</code> ile saklanır; Chrome bunları kendi oturum açtığın tarayıcılar arasında eşitleyebilir.</li>
  <li><b>Engelleme geçmişi</b>: Snub ile engellediğin ya da sessize aldığın hesapların kullanıcı adı, görünen adı, profil fotoğrafı adresi ve zamanı, son 200 kayda kadar. <code>chrome.storage.local</code> ile yalnızca bilgisayarında tutulur, böylece açılır pencereden geri alabilirsin. Ayarlar'dan istediğin an temizleyebilirsin; eklentiyi kaldırınca silinir.</li>
</ul>
<h2>Ağ istekleri</h2>
<p>Düğmeye bastığında Snub, o hesabı engellemek, sessize almak ya da bunları geri almak için <code>x.com</code>'a (ya da <code>twitter.com</code>'a) tek bir istek gönderir. İstek açık X sekmenden çıkar ve mevcut X oturumunu kullanır, tıpkı X'in kendi Engelle düğmesi gibi. Snub, X'in zorunlu tuttuğu <code>ct0</code> çerezini yalnızca bu isteğe eklemek için o sekmede okur. Başka hiçbir yere veri gitmez.</p>
<p>Açılır pencere profil fotoğraflarını X'in görsel sunucusu <code>pbs.twimg.com</code>'dan yükleyebilir.</p>
<h2>Bu web sitesi</h2>
<p>snub.aliakpoyraz.com çerez, analitik ya da üçüncü taraf betik kullanmaz. Ana sayfadaki deneme tamamen tarayıcında çalışır.</p>
<h2>İletişim</h2>
<p>Soruların ya da endişelerin için <a href="${REPO}/issues">GitHub'da bir konu aç</a>.</p>`,
    },
  },
};

const head = (L, { title, desc, path, og }) => `<!doctype html>
<html lang="${L.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${SITE}${path}">
<link rel="alternate" hreflang="en" href="${SITE}${path.replace(/^\/tr\//, '/')}">
<link rel="alternate" hreflang="tr" href="${SITE}${path.startsWith('/tr/') ? path : '/tr' + path}">
<link rel="alternate" hreflang="x-default" href="${SITE}${path.replace(/^\/tr\//, '/')}">
<meta name="theme-color" content="#e11b29">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Snub">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:image" content="${SITE}/assets/og-${og}.png">
<meta property="og:image:width" content="1280">
<meta property="og:image:height" content="640">
<meta property="og:locale" content="${L.lang === 'tr' ? 'tr_TR' : 'en_US'}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/assets/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/archivo-expanded-800-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css?v=${version}">
<link rel="stylesheet" href="/assets/snub.css?v=${version}">`;

const topbar = (L, { onRed }) => `<header class="top">
  <a class="top__home" href="${L.path}" aria-label="Snub">${lockup(onRed)}</a>
  <nav class="top__nav">
    <a href="${REPO}">GitHub</a>
    <a href="${L.other.path}" hreflang="${L.other.code}" lang="${L.other.code}">${L.other.label}</a>
  </nav>
</header>`;

const footer = (L) => `<footer class="foot">
  <div class="wrap foot__row">
    <span class="foot__mark">${lockup(false)}</span>
    <p class="foot__note">${L.footNote}</p>
    <nav class="foot__nav">
      <a href="${L.lang === 'tr' ? '/tr/privacy/' : '/privacy/'}">${L.privacyPage.h1}</a>
      <a href="${REPO}">GitHub</a>
      <span>${L.footBy} <a href="https://aliakpoyraz.com">Ali Akpoyraz</a></span>
    </nav>
  </div>
</footer>`;

const post = ([name, handle, time, text], i, L) => `<li class="post" data-handle="${handle}">
  <div class="post__in"><div class="post__row">
    <div class="av av--${i + 1}" aria-hidden="true">${name[0]}</div>
    <div class="post__body">
      <div class="post__head"><b>${name}</b><span class="m">@${handle} · <a href="#" tabindex="-1" aria-hidden="true">${time}</a></span><button type="button" class="snub-btn snub-btn--post" aria-label="${L.demo.label.replace('{h}', handle)}">${ICON}</button><span class="caret" aria-hidden="true">···</span></div>
      <p>${text}</p>
    </div>
  </div></div>
</li>`;

const pngSize = (rel) => {
  const b = readFileSync(resolve(root, rel));
  return [b.readUInt32BE(16) / 2, b.readUInt32BE(20) / 2];
};

const home = (L) => {
  const [popW, popH] = pngSize(`site/src/img/popup-${L.lang}-light.png`);
  const jsonld = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Snub',
    alternateName: L.title,
    description: L.desc,
    url: `${SITE}${L.path}`,
    applicationCategory: 'BrowserApplication',
    operatingSystem: 'Chrome',
    softwareVersion: version,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    license: 'https://opensource.org/licenses/MIT',
    codeRepository: REPO,
    image: `${SITE}/assets/og-${L.lang}.png`,
    author: { '@type': 'Person', name: 'Ali Akpoyraz', url: 'https://aliakpoyraz.com' },
  };
  const ctaHref = STORE_URL || '#install';
  return `${head(L, { title: L.title, desc: L.desc, path: L.path, og: L.lang })}
<script type="application/ld+json">${JSON.stringify(jsonld)}</script>
</head>
<body>
<section class="hero">
  ${topbar(L, { onRed: true })}
  <div class="wrap hero__grid">
    <div class="hero__copy">
      <h1>${L.h1}</h1>
      <p class="hero__lead">${L.lead}</p>
      <div class="hero__actions">
        <a class="cta" href="${ctaHref}">${L.cta}</a>
        <a class="ghost" href="${REPO}">${L.source}</a>
      </div>
      <p class="hero__note">${L.ctaNote}</p>
      <ul class="hero__facts">${L.facts.map((f) => `<li>${f}</li>`).join('')}</ul>
    </div>
    <div class="hero__demo">
      <p class="hint">${L.try} <span>${L.tryShift}</span></p>
      <div class="x" data-demo='${JSON.stringify(L.demo)}'>
        <div class="x__bar"><span>${L.home}</span><span class="x__count" data-count hidden></span></div>
        <ul class="x__list">${L.posts.map((p, i) => post(p, i, L)).join('')}</ul>
        <div class="x__empty" data-empty hidden><p>${L.emptyTitle}</p><button type="button" class="ghost ghost--ink" data-reset>${L.reset}</button></div>
        <div class="snub-toast" role="status" aria-live="polite" data-tone="ok"><span class="snub-toast__mark" aria-hidden="true"></span><span class="snub-toast__text"></span><button type="button" class="snub-toast__undo">${L.undo}</button></div>
      </div>
    </div>
  </div>
</section>

<main>
  <section class="band wrap">
    <h2 class="band__title">${L.featuresTitle}</h2>
    <dl class="features">${L.features.map(([t, d]) => `<div class="feature"><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>
  </section>

  <section class="band wrap split">
    <div class="split__copy">
      <h2 class="band__title">${L.undoTitle}</h2>
      <p class="band__body">${L.undoBody}</p>
    </div>
    <picture class="split__shot">
      <source srcset="/assets/popup-${L.lang}-dark.png" media="(prefers-color-scheme: dark)">
      <img src="/assets/popup-${L.lang}-light.png" alt="${L.popupAlt}" width="${popW}" height="${popH}" loading="lazy">
    </picture>
  </section>

  <section class="band wrap statement">
    <h2 class="statement__title">${L.privacyTitle}</h2>
    <ul class="statement__list">${L.privacy.map((p) => `<li>${p}</li>`).join('')}</ul>
    <a class="link" href="${L.lang === 'tr' ? '/tr/privacy/' : '/privacy/'}">${L.privacyLink}</a>
  </section>

  <section class="band wrap split split--even">
    <div>
      <h2 class="band__title">${L.ossTitle}</h2>
      <p class="band__body">${L.ossBody}</p>
      <p class="band__links"><a class="link" href="${REPO}">${L.ossRepo}</a><a class="link" href="${REPO}/issues/new/choose">${L.ossIssue}</a></p>
    </div>
    <div id="install">
      <h2 class="band__title">${L.installTitle}</h2>
      <p class="band__body">${L.installStore}</p>
      ${STORE_URL ? '' : `<ol class="steps">${L.installSteps.map((s) => `<li><span>${s}</span></li>`).join('')}</ol>`}
    </div>
  </section>
</main>
${footer(L)}
<script src="/assets/demo.js?v=${version}" defer></script>
</body>
</html>
`;
};

const privacy = (L) => {
  const P = L.privacyPage;
  const path = L.lang === 'tr' ? '/tr/privacy/' : '/privacy/';
  return `${head(L, { title: P.title, desc: L.desc, path, og: L.lang })}
</head>
<body class="page">
${topbar({ ...L, other: { ...L.other, path: L.lang === 'tr' ? '/privacy/' : '/tr/privacy/' } }, { onRed: false })}
<main class="wrap prose">
  <p class="prose__back"><a class="link" href="${L.path}">${P.back}</a></p>
  <h1>${P.h1}</h1>
  <p class="prose__meta">${P.updated}</p>
  ${P.body}
</main>
${footer(L)}
</body>
</html>
`;
};

rmSync(out, { recursive: true, force: true });
const write = (rel, text) => {
  const file = resolve(out, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
};
const copy = (from, rel) => {
  const file = resolve(out, rel);
  mkdirSync(dirname(file), { recursive: true });
  copyFileSync(resolve(root, from), file);
};

write('index.html', home(T.en));
write('tr/index.html', home(T.tr));
write('privacy/index.html', privacy(T.en));
write('tr/privacy/index.html', privacy(T.tr));

copy('site/src/site.css', 'assets/site.css');
copy('src/content.css', 'assets/snub.css');
copy('site/src/demo.js', 'assets/demo.js');
copy('site/src/favicon.svg', 'assets/favicon.svg');
copy('icons/icon32.png', 'assets/favicon-32.png');
copy('site/src/apple-touch-icon.png', 'assets/apple-touch-icon.png');
copy('fonts/archivo-expanded-800-latin.woff2', 'assets/fonts/archivo-expanded-800-latin.woff2');
copy('fonts/archivo-expanded-800-latin-ext.woff2', 'assets/fonts/archivo-expanded-800-latin-ext.woff2');
copy('docs/social-preview.png', 'assets/og-en.png');
copy('site/src/og-tr.png', 'assets/og-tr.png');
for (const lang of ['en', 'tr']) {
  for (const scheme of ['light', 'dark']) {
    copy(`site/src/img/popup-${lang}-${scheme}.png`, `assets/popup-${lang}-${scheme}.png`);
  }
}

write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
const urls = ['/', '/tr/', '/privacy/', '/tr/privacy/'];
write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${SITE}${u}</loc></url>`)
    .join('\n')}\n</urlset>\n`,
);
write(
  'llms.txt',
  `# Snub\n\n> Snub is a free, open-source (MIT) Chrome extension that adds a red one-click block button next to every post on X (Twitter). Shift-click mutes. Every block can be undone. It collects no data.\n\n- [Home](${SITE}/): what it does, a live demo, how to install\n- [Privacy policy](${SITE}/privacy/)\n- [Source code](${REPO})\n- [Türkçe](${SITE}/tr/)\n`,
);
write('404.html', privacy({ ...T.en, privacyPage: { ...T.en.privacyPage, title: 'Not found · Snub', h1: 'Nothing here', updated: '', body: `<p>This page does not exist. <a href="/">Go to the Snub home page</a>.</p>` } }));
console.log(`site/public written (${version})`);
