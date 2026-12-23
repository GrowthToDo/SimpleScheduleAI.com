# Fonts for the sample-pack PDFs

Fixed-weight copies of the site's fonts, made from `@fontsource-variable/inter` and
`@fontsource-variable/fraunces` (latin) with fontTools' instancer: Inter 400, 500, 600 and 700,
Fraunces 600. With these, Chromium embeds only the letters each PDF uses. With the variable
fonts it embedded the whole font in every PDF.

Both fonts are under the SIL Open Font License; the licences are next to the files.

To remake them (the SEO tools' Python has fontTools):

    ~/.claude/library/skills/seo/.venv/bin/python -I -c "from fontTools.ttLib import TTFont; from fontTools.varLib.instancer import instantiateVariableFont as i; i(TTFont('node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2'), {'wght': 400}).save('scripts/sample-pack/fonts/inter-400.ttf')"

and the same for the other weights.
