# Chrome Web Store listing

Everything the developer dashboard asks for, ready to paste. Images are in `store/out/`.

## Store listing

**Name** (from the manifest): Snub: One-Click Block for X
**Category:** Social & Communication
**Language:** English (default), Turkish

### Description (English)

```
Snub adds a small block button next to every post on X. Click it and the author is blocked. No menu, no confirmation dialog, no trip to their profile.

WHAT IT DOES
• One click blocks the author of any post, reply or quote
• Prefer muting? Set the button to mute, or Shift-click to do the other one
• Undo appears for a few seconds after every block, and the popup keeps a history you can reverse anytime
• Works in people lists too: followers, following, likes, reposts and search results
• Posts from the account you just blocked disappear from the page right away
• Optional second click to confirm, and a hover-only mode for a cleaner timeline
• Light and dark popup, English and Turkish

FREE AND OPEN SOURCE
Snub is free and MIT licensed. Read the code, report bugs or contribute:
https://github.com/aliakpoyraz/snub

Website: https://snub.aliakpoyraz.com

PRIVACY
No account, no analytics, no tracking, no servers. When you click the button, Snub sends the same block request X's own menu sends, from your open X tab and with your own session. Settings and history stay in your browser.

Snub is an independent project and is not affiliated with X Corp.

Why "Snub"? To snub someone is to ignore them on purpose. One click, and they are out of your timeline.
```

### Description (Turkish)

```
Snub, X'te her gönderinin yanına küçük bir engelleme düğmesi ekler. Tıkla, yazan hesap engellensin. Menü yok, onay penceresi yok, profile girmek yok.

NE YAPAR
• Gönderi, yanıt ya da alıntının sahibini tek tıkla engeller
• Sessize almayı mı tercih edersin? Düğmeyi sessize almaya ayarla ya da Shift ile tıklayıp diğerini yap
• Her engellemeden sonra birkaç saniye Geri al çıkar; açılır pencerede istediğin an geri alabileceğin bir geçmiş durur
• Kişi listelerinde de çalışır: takipçiler, takip edilenler, beğenenler, yeniden gönderenler, arama sonuçları
• Engellediğin hesabın gönderileri sayfadan hemen kaybolur
• İstersen ikinci tıkla onay, daha sade bir akış için yalnızca üstüne gelince göster
• Açık ve koyu tema, Türkçe ve İngilizce

ÜCRETSİZ VE AÇIK KAYNAK
Snub ücretsizdir ve MIT lisanslıdır. Kodu oku, hata bildir ya da katkı ver:
https://github.com/aliakpoyraz/snub

Web sitesi: https://snub.aliakpoyraz.com/tr/

GİZLİLİK
Hesap yok, analitik yok, takip yok, sunucu yok. Düğmeye bastığında Snub, X'in kendi menüsünün gönderdiği engelleme isteğinin aynısını açık X sekmenden, senin oturumunla gönderir. Ayarlar ve geçmiş tarayıcında kalır.

Snub bağımsız bir projedir, X Corp. ile bir bağı yoktur.
```

### Images

| Field | File |
|---|---|
| Store icon (128×128) | `store/out/store-icon-128.png` |
| Screenshots (1280×800), EN | `store/out/screenshot-1-en.png` … `screenshot-5-en.png` |
| Screenshots (1280×800), TR | `store/out/screenshot-1-tr.png` … `screenshot-5-tr.png` |
| Small promo tile (440×280) | `store/out/promo-small-en.png` (TR: `promo-small-tr.png`) |
| Marquee promo tile (1400×560) | `store/out/promo-marquee-en.png` (TR: `promo-marquee-tr.png`) |

### Links

- Homepage URL: https://snub.aliakpoyraz.com
- Support URL: https://github.com/aliakpoyraz/snub/issues

## Privacy practices

**Single purpose:**
Adds a one-click button to posts and people lists on x.com that blocks or mutes the account, with undo.

**Permission justification, `storage`:**
Saves the user's settings (block or mute, confirmation, hover-only, on/off) and a local history of accounts blocked with the extension, so the user can undo a block from the popup.

**Permission justification, host permissions (`https://x.com/*`, `https://twitter.com/*`):**
Needed to show the block button on X pages and, when the user clicks it, to send the block or mute request to x.com with the user's own signed-in session. The extension runs on no other site.

**Remote code:** No, I am not using remote code. All JavaScript is packaged in the extension.

**Data usage:** None of the data types are collected. (History is stored only on the user's device and never transmitted to the developer or third parties.)

Certify all three:
- I do not sell or transfer user data to third parties, outside of the approved use cases
- I do not use or transfer user data for purposes that are unrelated to my item's single purpose
- I do not use or transfer user data to determine creditworthiness or for lending purposes

**Privacy policy URL:** https://snub.aliakpoyraz.com/privacy/

## Distribution

- Payments: Free
- Visibility: Public
- Regions: All regions
