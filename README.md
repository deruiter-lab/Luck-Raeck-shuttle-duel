# app.luck-raeck.nl: teaserpagina

Tijdelijke pagina voor de Shuttle-school van badmintonvereniging Luck Raeck. GitHub Pages zet deze map online op https://app.luck-raeck.nl/ (zie `CNAME`), vanaf de tak `gh-pages`. Zet een wijziging dus op `main` én op `gh-pages`.

**Als de app klaar is:** haal hier eerst het domein weg (bestand `CNAME`) en stel het daarna in bij de repository van de app. De DNS van de club hoeft dan niet te veranderen.

De app bewaart voortgang per webadres. Wat kinderen op het oude github.io-adres hebben gespaard, gaat niet vanzelf mee naar het nieuwe adres.

`lucky.js` opnieuw maken:

    npm install --no-save three@0.187.0 esbuild
    npx esbuild bron/teaser.js --bundle --minify --format=iife --target=safari15 --charset=utf8 --outfile=lucky.js

`promo.mp4` is de staande promovideo met "Binnenkort op" in het eindbeeld (`film.js` opent hem). De gewone versie heeft "Speel mee op" en staat bij de projectbestanden.
