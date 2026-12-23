# /get-found images

Everything here is loaded by name (webp, jpg, png or svg).

| File | What it is |
|---|---|
| site-prestige-monitor, site-coast-laptop, site-warm-phone | The sample websites in the hero, sized for each screen |
| site-classic-full | A whole sample website. Moves behind the play button |
| agent-johan, agent-zanele, home-brick, reviewer | Small photos in the Google examples |
| chat-juani, chat-sakhile | Real WhatsApp messages from clients, cropped from assets/juani.png and assets/sakhile-01.png |
| google-logo.svg | Google wordmark |
| google-logo-bold.svg | The same, thicker, to match the heavy headings |

The site images are rendered, not drawn by hand. To change a photo, replace the
file with the same name in scripts/website-designs/photos/ and run:

    node scripts/website-designs/render.mjs

The people on the sample websites are AI generated. Only the chat pictures are from real clients.

The laptop, monitor and phone frames are in assets/devices/ (Apple's device
frames, via github.com/jamesjingyi/mockup-device-frames).
