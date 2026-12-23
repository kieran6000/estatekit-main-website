# /get-found images

Everything here is loaded by name (webp, jpg, png or svg).

| File | What it is |
|---|---|
| site-ID-laptop, site-ID-monitor | A sample design (coast, prestige, bold, classic, warm) in a browser, sized for each screen |
| site-ID-phone.webp | The same design on a phone |
| agent-johan, agent-zanele, home-brick | Small photos in the Google and WhatsApp examples |
| google-logo.svg | Google wordmark |

The site images are rendered, not drawn by hand. To change a photo, replace the
file with the same name in scripts/website-designs/photos/ and run:

    node scripts/website-designs/render.mjs

The people in the photos are AI generated. No real agent or client is shown.

The laptop, monitor and phone frames are in assets/devices/ (Apple's device
frames, via github.com/jamesjingyi/mockup-device-frames).
