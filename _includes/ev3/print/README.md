# EV3 handouts

The two EV3 pages link to the PDFs under `assets/ev3/`. To update one, copy
this folder outside the website project so Quarto uses only the handout
settings. Run `quarto render imag2024.qmd` or `quarto render klubb.qmd` in
that copy. Print the resulting HTML to PDF with Chromium at 100% on A4
with background graphics enabled and headers and footers off.

Check that there are exactly two pages. Replace `assets/ev3/imag2024.pdf`
or `assets/ev3/robotklubben.pdf` respectively.

## Six-page comic

The stories and captions live in `pages/ev3-robotklubben.qmd`. Each image in
`assets/ev3/klubb/` contains three frames. The page stylesheet lays them out
side by side on paper and stacks them on small screens. The drawings illustrate
the challenge. Build instructions and cable connections are in Brick Studio.

Render the club page as part of the site. In Chromium, print the rendered page
to PDF with the CSS page size (A4 landscape), backgrounds on and headers and
footers off. Check for six pages, one story on each, then update
`assets/ev3/robotklubben-serie.pdf`. The online hints and six-session plans stay
off the printed sheets.

## IMAG2024 start sheets

After copying this folder outside the site, copy the directory
`assets/ev3/rigg` into the copy of `startkort`. Run
`quarto render startkort.qmd` in that directory. Use the same Chromium print
settings as for the two-page handouts and save the result as
`assets/ev3/imag2024-startkort.pdf`. Print page 1 for everyone and one of
pages 2–13 for each team. Each QR code and its adjacent link should open
the same project on the public IMAG2024 page. If a project ID changes,
update both the link and the corresponding SVG in `startkort/qr`.
