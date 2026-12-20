# Privacy policy

*Snub: One-Click Block for X. Last updated: December 20, 2026. Also at https://snub.aliakpoyraz.com/privacy/*

**Snub does not collect, sell or share any data.** There is no account, no analytics, no tracking and no server run by the developer.

## What the extension stores

- **Settings** (block or mute, confirmation, hover-only, people lists, on/off). Stored with `chrome.storage.sync`, so Chrome can sync them across your own signed-in browsers.
- **Block history**: the handle, display name, profile picture URL and time of the accounts you block or mute with Snub, up to the last 200. Stored with `chrome.storage.local`, on your computer only, so you can undo a block from the popup. You can clear it anytime from Settings, and it is removed when you uninstall the extension.

## Network requests

When you click the button, Snub sends one request to `x.com` (or `twitter.com`) to block, mute, unblock or unmute that account. The request comes from your open X tab and uses your existing X session, the same way X's own "Block" button does. Snub reads X's `ct0` cookie in that tab only to attach it to this request, as X requires. Nothing is sent anywhere else.

The popup may load profile pictures from `pbs.twimg.com`, X's image server.

## This website

snub.aliakpoyraz.com uses no cookies, no analytics and no third-party scripts. The demo on its home page runs entirely in your browser.

## Contact

Questions or concerns: open an issue at https://github.com/aliakpoyraz/snub/issues

---

# Gizlilik politikası

**Snub hiçbir veri toplamaz, satmaz, paylaşmaz.** Hesap, analitik, takip ya da geliştiriciye ait bir sunucu yoktur.

- **Ayarlar** `chrome.storage.sync` ile saklanır; Chrome bunları kendi oturum açtığın tarayıcılar arasında eşitleyebilir.
- **Engelleme geçmişi** (son 200 kaydın kullanıcı adı, görünen adı, profil fotoğrafı adresi ve zamanı) `chrome.storage.local` ile yalnızca bilgisayarında tutulur, böylece popup'tan geri alabilirsin. Ayarlar'dan istediğin an temizleyebilirsin; eklentiyi kaldırınca silinir.
- Düğmeye bastığında Snub, açık X sekmenden ve mevcut X oturumunla `x.com`'a tek bir istek gönderir (engelle, sessize al ya da geri al). Bu istek için X'in zorunlu tuttuğu `ct0` çerezini yalnızca o sekmede okur. Başka hiçbir yere veri gitmez.

- snub.aliakpoyraz.com çerez, analitik ya da üçüncü taraf betik kullanmaz.

Web sürümü: https://snub.aliakpoyraz.com/tr/privacy/ · İletişim: https://github.com/aliakpoyraz/snub/issues
