# Sticker Studio

A small sticker designer (text boxes, frames, pictures, shapes) that prints straight to cheap "YHK-xxxx" Bluetooth thermal sticker printers (the ones that normally use the WalkPrint app).

Open the page in Google Chrome on Android, Windows or Mac, pair the printer in Bluetooth settings, then press **Connect printer**.

Printer protocol (from community reverse engineering): classic Bluetooth serial, ESC/POS-style commands (`ESC @`, `GS v 0` raster, 384 dots wide).
