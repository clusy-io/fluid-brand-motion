# Social

**For a new social upload, use the [current social kit](../../social-kit/).**

These are the design system's copies of the earlier banner looks. To upload to LinkedIn or X, use `../../social-kit/`, reorganised on 5 December 2026 into `linkedin/`, `x/` and `other/` with one layout throughout.

Banners in four looks, `indigo`, `paper`, `night` and `terminal`, at each platform's exact size. Use one look for all of a profile's pieces.

- `linkedin-banner-<look>.png`: 1584 × 396, a LinkedIn personal profile background.
- `linkedin-cover-<look>.png`: 1128 × 191, a LinkedIn company page cover.
- `x-header-<look>.png`: 1500 × 500, an X header.
- `link-card-<look>.png`: 1200 × 630, the Open Graph image a shared link shows (set it as an absolute URL).
- `screen-<look>.png`: 1920 × 1080, a slide, talk or video title card.

The words sit right of centre or centred, in the middle band, clear of the profile photo at the bottom left and of the phone crop at the top and bottom of X headers. The tagline is "The AI Workload Platform". The terminal look's command, `fluid run train.py --chip A100`, is the one the site shows.

## The website look (new, 5 December 2026)

Two more looks for the same five places, drawn like the website: a white ground, the logo, and no words (the `-text` files add one small line). The LinkedIn company page cover in these two looks is 1512 × 256 (`linkedin-cover-waterfall.png`, `linkedin-cover-pool.png` and their `-text` versions); the other four sizes are as above.

- `<name>-waterfall.png`: the website's waterfall of cells down the right side.
- `<name>-pool.png`: the pool from the foot of the website, the logo centred above it.
- `<name>-waterfall-text.png`, `<name>-pool-text.png`: the same two with one small line by the logo, the website's headline "The Runtime for AI Workloads".

On the three headers the logo starts a third of the way in from the left, clear of the profile picture.

## LinkedIn (new, 5 December 2026)

LinkedIn's banners have their own layout: the waterfall on the left, the FLUID wordmark alone on the right, and "The Runtime for AI Workloads" under it in black. Each comes at the exact size, twice and four times it, with every cell on whole pixels at each.

- `linkedin-cover-1512x256.png`, `linkedin-cover-3024x512.png`, `linkedin-cover-6048x1024.png`: the company page cover. Upload the 3024 × 512 one first.
- `linkedin-banner-1584x396.png`, `linkedin-banner-3168x792.png`, `linkedin-banner-6336x1584.png`: a personal profile's background.

For LinkedIn these replace `linkedin-cover-<look>.png`, `linkedin-banner-<look>.png` and the `-waterfall` and `-pool` versions of the two; those stay for other uses. LinkedIn's square logo is `../Icons/linkedin-logo-white-2048.png`.
