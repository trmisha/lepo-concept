# Lepo Event Studio — sajt

Statični sajt od jedne stranice (HTML, CSS i malo JavaScripta, bez frameworka i bez build koraka),
prenet iz Claude Design artifakta „View full gallery page“.

```
index.html            cela stranica: hero, brojke, About, Services, Gallery, Stories, Contact
assets/css/style.css  sav izgled; boje su na vrhu fajla (--wine, --blush, --rose, --cream)
assets/css/fonts.css  fontovi (Cormorant Garamond, Montserrat, Open Sans), hostovani lokalno
assets/js/main.js     zaglavlje koje postaje puno pri skrolu, mobilni meni, slajder utisaka
assets/img/           logo (svetli i tamni), fotografije (webp), Instagram ikonica
assets/img/gallery/   11 fotografija galerije (Galerija A – mozaik)
assets/img/full/      fotografije za stranicu „View full gallery“: NN.webp (velika) + NN-sm.webp (sličica)
gallery/index.html    stranica pune galerije (mreža + lightbox)
en/index.html         engleska verzija početne strane
en/gallery/index.html engleska verzija pune galerije
assets/fonts/         woff2 fajlovi (latinica, latin-ext, ćirilica)
```

## Jezici

Srpski (latinica) je glavni jezik: `index.html` i `gallery/index.html`.
Engleska verzija je u `en/` i ima isti raspored. Prekidač SR | EN (`.lang`) je u meniju i vodi na istu stranicu na drugom jeziku.
Svaku izmenu sadržaja, menija ili footer-a uradite u obe verzije. Ako dodajete fotografiju u punu galeriju,
dodajte isti `<li>` i u `en/gallery/index.html`, s tim što putanje tamo počinju sa `../../assets/`.
Tekstovi koje piše JavaScript (Meni/Zatvori, poruka o kopiranom email-u) su na vrhu `assets/js/main.js`.

## Izmene sadržaja

- Tekstovi, usluge, kontakt: direktno u `index.html`.
- Utisci parova: JSON lista u `<script id="quotes">` pri dnu sekcije Stories u `index.html`.
- Galerija: fotografije su u `assets/img/gallery/`. Zamena = novi fajl pod istim imenom.
- Puna galerija (`gallery/index.html`): svaka fotografija je jedan `<li>` u `.photo-grid`;
  redosled na stranici = redosled `<li>`. Za novu fotografiju dodaj `NN.webp` (duža strana ≤1800px)
  i `NN-sm.webp` (≤900px) u `assets/img/full/` i kopiraj jedan `<li>` (popuni width/height, data-w/data-h i alt).
  Header i footer te stranice su kopija onih iz `index.html` — izmene unesi na oba mesta.
  Raspored (koja slika zauzima koliko polja) je u `style.css`, klase `.m-*`, posebno za
  desktop (mreža 4 × 4) i telefon (mreža 2 × 9).
- Fotografije: zameni fajl u `assets/img/` istim imenom (hero: `hero-wide.webp` za desktop,
  `hero-mobile.webp` za telefon; About: `about-wide.webp` / `about.webp`).

## Keš (važno posle izmene CSS-a ili JS-a)

Linkovi ka `style.css`, `fonts.css` i `main.js` u sve četiri HTML stranice (`index.html`, `gallery/`, `en/`, `en/gallery/`) imaju `?v=…` na kraju. Posle
izmene nekog od tih fajlova promeni tu vrednost (bilo šta novo), inače posetioci mogu i dalje
videti staru verziju iz keša.

## Objavljivanje

Bilo koji statični hosting. Za GitHub Pages: Settings → Pages → Deploy from a branch → `main`, `/ (root)`.
Domen je `lepoeventstudio.com` (fajl `CNAME`). Ako se domen promeni, promeni i `CNAME`
i apsolutne adrese u `<head>` od `index.html` (canonical, og:url, og:image).

## Lokalno

```bash
python3 -m http.server 8000
```
pa otvori http://localhost:8000
