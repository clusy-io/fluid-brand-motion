Draws Fluid's logo, the lockup, stacked lockup, mark or wordmark, from its terminal cells in one ink.

The consumer provides `kind`, `size` and the ink as `color` (or an inherited `color`). The steps and the drop are opacities of that ink, so the logo works on any ground.

- Use `kind="lockup"` by default; `stacked` for square spaces; `mark` where the name is already present; `flat` below 24px; `word` only beside a mark.
- Pick the ink by the ground: `var(--mark)` on `surface` in either theme, `var(--indigo)` on `paper`, `var(--lilac)` on `night`, `var(--on-indigo)` on `indigo`.
- Do not put `var(--indigo)` on `night`, wrap the logo in a filled box of another colour, or scale it unevenly.
- Leave clear space of at least a third of `size` around a lockup, and keep `size` at 12 or more for lockups and 16 or more for marks.
- For pixel-crisp edges at 1x, use a `size` that is a multiple of 35 for lockup, stacked and word (5 rows of 7px cells), and a multiple of 28 for mark and flat (4 rows).
- Outside React, use the SVG files under Assets → Logos.
