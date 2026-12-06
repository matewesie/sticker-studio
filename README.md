# Sticker Studio

A Canva-style sticker designer that prints straight to cheap "YHK-xxxx" Bluetooth thermal sticker printers (the X6 and others that normally use the WalkPrint app).

**Live:** https://matewesie.github.io/sticker-studio/

## Features
- Design on a PC or phone (Google Chrome). Phone layout has a bottom toolbar and slide-up panels.
- Templates sized to your sticker, text with 9 fonts (curved text, white-on-black, today's date, auto-numbering), 16 frame styles, shapes, emoji with print-friendly outlines, photos with dot shading, QR codes and barcodes.
- Move, resize, rotate with snapping guides, undo/redo, lock, layers, zoom/pinch, print preview.
- Several stickers per design, print one or all, with copies.
- Designs are saved on the device. **Continue on phone** shows a scan code (or share link / file) that copies the design to another device. No server or account needed.
- Works fully offline once opened (installable app with a service worker).

## Files
- `index.html`, `styles.css`, `app.js`: the editor
- `printer.js`: Bluetooth printer driver
- `sw.js`, `manifest.webmanifest`, `icons/`: offline app
- `fonts/` (SIL Open Font License, from Fontsource), `lib/qrcode.js` (MIT, Kazuhiko Arase), `lib/jsbarcode.code128.min.js` (MIT, Johan Lindell)

## Printer protocol
Over Bluetooth LE (ISSC service `49535343-fe7d-4ae5-8fa9-9fafd205e455`), ESC/POS-style commands: darkness `1D 49 F0 nn`, reset `1B 40`, raster `GS v 0`, feed `0A`. The printer only prints the first row of each `GS v 0` command, so the page sends one row per packet with write-with-response. Thanks to [yhk-label-studio](https://github.com/SiarheiLazakovich/yhk-label-studio) for documenting this. The head is 384 dots (48 mm) wide at 8 dots/mm.

When you change any file, bump `VERSION` in `sw.js` so installed copies pick up the update.
