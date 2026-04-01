# Icônes

Pour packager l'app, placer ici :
- `icon.ico` — Windows (256x256, format ICO multi-résolution)
- `icon.icns` — macOS (format ICNS)
- `icon.png` — Linux (256x256 PNG)

## Générer depuis icon.svg

Utiliser un outil comme https://cloudconvert.com/svg-to-ico ou :

```bash
# Via ImageMagick (si installé)
magick build/icon.svg -resize 256x256 build/icon.png
magick build/icon.png -define icon:auto-resize=256,128,64,48,32,16 build/icon.ico
```
