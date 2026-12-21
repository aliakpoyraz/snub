<p align="center">
  <a href="https://snub.aliakpoyraz.com"><img src="docs/banner.png" alt="Snub: one-click block for X" width="100%"></a>
</p>

<p align="center">
  <a href="https://snub.aliakpoyraz.com"><b>snub.aliakpoyraz.com</b></a>
  &nbsp;·&nbsp; <a href="#install">Install</a>
  &nbsp;·&nbsp; <a href="CHANGELOG.md">Changelog</a>
  &nbsp;·&nbsp; <a href="#türkçe">Türkçe</a>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-f4212e" alt="License: MIT"></a>
  <img src="https://img.shields.io/badge/price-free-17141f" alt="Price: free">
  <img src="https://img.shields.io/badge/data%20collected-none-17141f" alt="Data collected: none">
  <a href="manifest.json"><img src="https://img.shields.io/badge/manifest-v3-17141f" alt="Manifest V3"></a>
</p>

A red button next to every post on X. Click it and the author is blocked. No menu, no confirmation dialog, no trip to their profile. Changed your mind? Undo.

Free, open source, MIT licensed. No account, no analytics, no servers.

<p align="center">
  <img src="docs/demo.gif" alt="Clicking the red button blocks the author, the post leaves the timeline, Undo brings it back, and Shift-click mutes" width="640">
</p>

> Formerly **1 Click Block (X)**. Snub is a full rewrite under a new name.

## Features

- **One click to block** the author of any post, reply or quote, and of the post you opened on its own page
- **Block or mute**: pick what the button does, Shift-click does the other one
- **Undo** for a few seconds after every block, plus a history in the popup you can reverse anytime
- **People lists** too: followers, following, likes, reposts and search results
- **Posts disappear** from the page as soon as you block their author
- **Second-click confirmation** if you want to be careful, and a **hover-only** mode for a cleaner timeline
- Light and dark popup, **English and Turkish**

<p align="center">
  <img src="docs/screenshot-2-en.png" alt="The Undo toast and the popup history" width="720">
</p>

## Install

**Chrome Web Store:** [Add Snub to Chrome](https://chromewebstore.google.com/detail/snub-one-click-block-for/lfpafncpmkijpgkbomjbchgflmajgjco), free.

**From source:**

1. [Download](https://github.com/aliakpoyraz/snub/archive/refs/heads/main.zip) this repository and unzip it
2. Open `chrome://extensions` and turn on **Developer mode**
3. Click **Load unpacked** and pick the project folder

## How it works

When you click the button, Snub sends the same block (or mute) request that X's own "Block" menu item sends, from your open X tab and with your signed-in session. If that request fails, it clicks through X's own menu for you. It never talks to any other server.

## Permissions

| Permission | Why |
|---|---|
| `storage` | Saves your settings and a local history of who you blocked, so you can undo it later |
| `x.com`, `twitter.com` | Shows the button on X and sends the block request to X when you click it |

## Privacy

Snub collects nothing. Settings sync through your Chrome profile; the block history stays on your computer. Full policy: [snub.aliakpoyraz.com/privacy](https://snub.aliakpoyraz.com/privacy/) (also in [PRIVACY.md](PRIVACY.md)).

## Development

```sh
source scripts/env.sh     # paths to playwright-core and a Chromium build
node test/e2e.mjs         # loads the extension against a stand-in X page with a fake API
node site/build.mjs       # builds snub.aliakpoyraz.com into site/public
sh scripts/build.sh       # writes dist/snub-<version>.zip for the Chrome Web Store
```

Set `LANG_CODE=tr` or `SCHEME=light` to run the test in another language or theme.

## Contributing

Issues and pull requests are welcome. X changes its markup from time to time; if the button stops showing up somewhere, [open a bug report](https://github.com/aliakpoyraz/snub/issues/new/choose) with the page you were on and a screenshot.

## License

[MIT](LICENSE). The bundled Archivo font is licensed under the [SIL Open Font License](fonts/OFL.txt).

Snub is an independent project and is not affiliated with X Corp.

*Why "Snub"? To snub someone is to ignore them on purpose. One click, and they are out of your timeline.*

---

# Türkçe

X'te her gönderinin yanına kırmızı bir düğme ekler. Tıkla, yazan hesap engellensin. Menü yok, onay penceresi yok, profile girmek yok. Fikrini mi değiştirdin? Geri al.

Ücretsiz, açık kaynak, MIT lisanslı. Hesap yok, analitik yok, sunucu yok. Web sitesi: [snub.aliakpoyraz.com/tr](https://snub.aliakpoyraz.com/tr/)

<p align="center">
  <img src="docs/screenshot-1-tr.png" alt="Snub, X'te her gönderinin yanına engelleme düğmesi ekler" width="720">
</p>

## Özellikler

- Gönderi, yanıt ya da alıntının sahibini, açtığın gönderinin sahibini de **tek tıkla engelle**
- **Engelle ya da sessize al**: düğmenin ne yapacağını seç, Shift ile tıklayınca diğerini yapar
- Her engellemeden sonra birkaç saniye **Geri al**; açılır pencerede istediğin an geri alabileceğin bir geçmiş
- **Kişi listelerinde** de çalışır: takipçiler, takip edilenler, beğenenler, yeniden gönderenler, arama sonuçları
- Engellediğin hesabın gönderileri **sayfadan hemen kaybolur**
- Temkinli olmak istersen **ikinci tıkla onay**, daha sade bir akış için **yalnızca üstüne gelince göster**
- Açık ve koyu tema, **Türkçe ve İngilizce**

## Kurulum

**Chrome Web Mağazası:** [Snub'ı Chrome'a ekle](https://chromewebstore.google.com/detail/snub-one-click-block-for/lfpafncpmkijpgkbomjbchgflmajgjco), ücretsiz.

**Kaynaktan:**

1. Repoyu [indir](https://github.com/aliakpoyraz/snub/archive/refs/heads/main.zip) ve zip'i aç
2. `chrome://extensions` adresini aç, **Geliştirici modu**nu aç
3. **Paketlenmemiş öğe yükle**'ye tıklayıp proje klasörünü seç

## Nasıl çalışır

Düğmeye bastığında Snub, X'in kendi "Engelle" menüsünün gönderdiği isteğin aynısını açık X sekmenden, senin oturumunla gönderir. Bu istek başarısız olursa X'in menüsünü senin yerine tıklar. Başka hiçbir sunucuyla konuşmaz.

## İzinler

| İzin | Neden |
|---|---|
| `storage` | Ayarlarını ve kimi engellediğinin yerel geçmişini saklar, sonradan geri alabilmen için |
| `x.com`, `twitter.com` | Düğmeyi X'te gösterir ve tıkladığında engelleme isteğini X'e gönderir |

## Gizlilik

Snub hiçbir veri toplamaz. Ayarlar Chrome profilinle eşitlenir, engelleme geçmişi bilgisayarında kalır. Ayrıntılar: [snub.aliakpoyraz.com/tr/privacy](https://snub.aliakpoyraz.com/tr/privacy/)

## Lisans

[MIT](LICENSE). Pakette gelen Archivo yazı tipi [SIL Open Font License](fonts/OFL.txt) ile lisanslıdır.

Snub bağımsız bir projedir, X Corp. ile bir bağı yoktur.
