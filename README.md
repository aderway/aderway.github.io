# Amanda's ceramics portfolio

Live at https://aderway.github.io

## Adding or changing work

The easiest way is Pages CMS:

1. Go to https://app.pagescms.org and sign in with GitHub.
2. Open the `aderway.github.io` repository.
3. Click **Artwork** to add a piece, edit one, or drag pieces into a new order.
   The order there is the order on the site, so put new work at the top.
4. Click **Save**. The site updates by itself within a minute or two.

**About and contact** holds the headline, bio, photo, email and Instagram.

Photos: square or portrait photos look best. Phone photos are fine, but
very large files make the page slower, so a long side of about 1600 pixels is plenty.

## How the site is built

Plain HTML, CSS and JavaScript, with no build step.

- `data/works.json` is the list of pieces (title, details, firing, year, photos)
- `data/site.json` is the name, headline, bio and contact details
- `images/` holds the photos
- `.pages.yml` tells Pages CMS how to show the editing forms

The filter buttons are made from whatever "Firing" values the pieces use.
