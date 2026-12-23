# /get-found images

Everything here is loaded by name (webp, jpg, png or svg).

| File | What it is |
|---|---|
| site-ID.webp | Full page of a sample design (coast, prestige, bold, classic, warm) |
| site-ID-top.webp | Top of the same design, used in the hero |
| site-ID-phone.webp | The same design on a phone |
| agent-johan, agent-zanele, home-brick | Small photos in the Google and WhatsApp examples |
| google-logo.svg | Google wordmark |

The site images are rendered, not drawn by hand. To change a photo, replace the
file with the same name in scripts/website-designs/photos/ and run:

    node scripts/website-designs/render.mjs

The people in the photos are AI generated. No real agent or client is shown.
