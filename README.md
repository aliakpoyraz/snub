# 1 Click Block (X)

[![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue)](manifest.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Platform](https://img.shields.io/badge/Platform-Chrome-yellow)](https://chrome.google.com/webstore)

A lightweight Chrome extension that adds a one-click **Block** button directly to posts on X (Twitter) — no need to open the user's profile first.

<p align="center">
  <img src="screenshot-en.png" alt="1 Click Block screenshot" width="500">
</p>

---

## Features

- Adds a red **Block** button next to every post
- Blocks the post owner in a single click
- No need to visit the user's profile page
- Confirmation prompt before blocking to prevent accidental clicks
- Works natively on both `twitter.com` and `x.com`

## Installation

> Not yet published on the Chrome Web Store — install manually via Developer Mode.

1. Clone or [download](https://github.com/aliakpoyraz/one-click-block-x/archive/refs/heads/main.zip) this repository
2. Open `chrome://extensions/` in Chrome
3. Enable **Developer mode** (top right)
4. Click **Load unpacked**
5. Select the project folder

## Usage

1. Open X (Twitter)
2. A red **Block** button appears next to each post
3. Click it for the user you want to block
4. Confirm the prompt

## Permissions

| Permission | Why it's needed |
|---|---|
| `storage` | Remembers extension state/settings locally |
| `host_permissions` (`twitter.com`, `x.com`) | Injects the block button and calls the block action on these domains only |

No data is collected or sent to any external server.

## Notes

- Requires an active X (Twitter) login
- Blocking can be undone from X's own settings at any time
- Chrome only (Manifest V3)

## Contributing

Issues and pull requests are welcome. For significant changes, please open an issue first to discuss what you'd like to change.

## License

Licensed under the [MIT License](LICENSE).

---

# Türkçe

Gönderilerin yanına tek tıkla **Engelle** butonu ekleyen hafif bir Chrome eklentisi — kullanıcının profiline girmeye gerek kalmadan.

<p align="center">
  <img src="screenshot-tr.png" alt="1 Click Block ekran görüntüsü" width="500">
</p>

---

## Özellikler

- Her gönderinin yanına kırmızı bir **Engelle** butonu ekler
- Gönderi sahibini tek tıkla engeller
- Profil sayfasına gitmeye gerek yoktur
- Yanlışlıkla tıklamayı önlemek için onay mesajı gösterir
- Hem `twitter.com` hem `x.com` üzerinde native çalışır

## Kurulum

> Henüz Chrome Web Mağazası'nda yayında değil — Geliştirici Modu ile manuel kurulum gerekir.

1. Bu repoyu klonlayın veya [indirin](https://github.com/aliakpoyraz/one-click-block-x/archive/refs/heads/main.zip)
2. Chrome'da `chrome://extensions/` adresine gidin
3. **Geliştirici modu**nu açın (sağ üst)
4. **Paketlenmemiş öğe yükle**'ye tıklayın
5. Proje klasörünü seçin

## Kullanım

1. X (Twitter)'a gidin
2. Her gönderinin yanında kırmızı bir **Engelle** butonu göreceksiniz
3. Engellemek istediğiniz kullanıcı için butona tıklayın
4. Onay mesajını kabul edin

## İzinler

| İzin | Neden gerekli |
|---|---|
| `storage` | Eklenti durumunu/ayarlarını yerel olarak saklar |
| `host_permissions` (`twitter.com`, `x.com`) | Engelle butonunu sadece bu domainlerde ekler ve engelleme işlemini tetikler |

Hiçbir veri toplanmaz veya dış sunucuya gönderilmez.

## Notlar

- X (Twitter) hesabına giriş yapılmış olması gerekir
- Engelleme, X'in kendi ayarlarından istendiğinde geri alınabilir
- Sadece Chrome (Manifest V3)

## Katkıda Bulunma

Issue ve pull request'ler memnuniyetle karşılanır. Büyük değişiklikler için önce bir issue açıp tartışmanız önerilir.

## Lisans

[MIT License](LICENSE) ile lisanslanmıştır.
