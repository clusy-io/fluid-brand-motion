Draws a field of the logo's cells stepping ░▒▓█ down from one bottom corner: the brand's one graphic.

The consumer provides the field's size in cells (`cols`, `rows`), the cell width in px (`cell`; height is 1.75 times it), the solid side (`from`) and the ink as `color`. It is decorative and hidden from screen readers.

- Put the solid corner on the side away from the words, and keep `reach` at 0.5 or less where text shares the space.
- Use `var(--mark)` on `surface`, `var(--lilac)` on `night`, `var(--on-indigo)` on `indigo`. The steps take care of the tints; do not mix inks.
- Use one field per piece. Do not run it under text or the logo, crop it into shapes, or animate it.
- For print and fixed sizes, use `fluid-field.svg` or the banners under Assets → Social.
