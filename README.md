# Genogram Maker

A genogram and pedigree (family tree) drawing tool for clinicians. One offline file, English and Thai, for phone and computer.
Nothing is uploaded: the drawing stays in the browser tab until you save a file.
"Recover unsaved work" (off by default) also keeps a copy of unsaved work in the browser's storage on that device.

It is a drawing aid for healthcare professionals. Check the pedigree against the history before using it.

- Symbols follow the NSGC standard ([Bennett 2022](https://doi.org/10.1002/jgc4.1621), [corrected 2025](https://doi.org/10.1002/jgc4.2020)).
- Relationship lines and households are genogram marks.
- The family-history criteria (FHS-7, Amsterdam II, AHA/ACC 2018 early heart disease) and their sources are in `src/model.js`.
- Family templates, copying a symbol style, showing part of a family and the inheritance pattern check are in `src/tools.js`. The pattern check uses one-gene rules, with the papers they were checked against listed there, and is a teaching aid.
- The made-up clinical families (thalassaemia, Huntington disease, Lynch syndrome, mitochondrial diabetes) and the practice questions, with their sources, are in `src/cases.js`. Practice shows a family without the disease name or carriers, and asks for the pattern or for a met criterion.
- The version number, the update log and the month the sources were last checked are at the top of `src/app.jsx` (`LOG`, `CHECKED`). The Help tab, or the menu on a phone, shows them.
- The donation QR picture is `src/donate-qr.jpg`; the build puts it into the page.
- The chance for a couple’s next child (one gene, exact, also for related partners) and the family timeline are in `src/next.js`, with the assumptions and the source listed there. The chance is a teaching aid and does not replace genetic counselling. Their windows, sending to another app and the guided tour are in `src/next.jsx`.
- On a phone inside another website (for example a whole-page embed in Google Sites) the toolbar stands at the top and the app fits the part of the frame that is on the screen (`watchFrame` in `src/app.jsx`).
- Thalassaemia couple risk, the family life cycle, the family APGAR and the ecomap, with their sources, are in `src/family.js`. The questionnaire wording of the family APGAR is not included.

## Files

- `index.html`: the built app. Do not edit it; edit the source.
- `src/`: the source.
- `build.js`: builds the app. `test.js`: runs the tests in headless Edge or Chrome.

## Build and test

Requires Node.js. The build installs its own tools on first run.

```bash
node build.js --test
```

## Origin

Moved from the [Adult Bronchodilator Device Guide](https://github.com/sirmarkthemighty-ctrl/Adult-Bronchodilator-Guide-App) repository, whose Bedside UI style it uses.

## Licence

Copyright (c) 2026 Warodom Phaenthong, M.D. Licensed under
[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/): share and adapt for non-commercial use,
with credit, under the same licence. See `LICENSE` and `NOTICE` (which also lists the third-party software
included in the built file).
