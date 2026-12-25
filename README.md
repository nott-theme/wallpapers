# NOTT Wallpapers

Wallpapers for Nótt, Rökkr and Dagr, the three variants of [NOTT theme](https://github.com/nott-theme/nott). Four sets are drawn in code; Lake, Dunes, Ridge and First Light are illustrations.

<!-- screenshot -->

## The sets

| Set | What it shows |
| --- | --- |
| `fjord` | A survey chart of a fjord coast, with a rose survey mark on the summit. |
| `sky` | An astronomer's chart of the sky: the horizon ring, invented constellations, and the path of the moon (the sun on Dagr) with a rose "now" point. |
| `shift` | A doodle of the night shift (the day shift on Dagr), with the NOTT crew member's rose caret eye. |
| `vindr` | The night wind: engraved streamlines curling around two vortices, with one rose thread. |

## The scenes

Four illustrations with the NOTT robot, each at night in `nott/`, at twilight in `rokkr/` and by day in `dagr/`. The scripts do not draw them.

| Scene | What it shows |
| --- | --- |
| `lake` | He sits on a pier with his clipboard and a lantern, the mountains and the moon in the water. |
| `dunes` | He warms himself at a camp fire beside his tent, footprints leading up the sand. |
| `ridge` | He walks a mountain road with his lantern. |
| `first-light` | He sits on a roof over the city, from our film First Light: sunset in Rökkr, the eclipse in Nótt, dawn with the crew in Dagr. |

## Sizes

Every picture comes in two sizes: `desktop` is 3840×2400 and `phone` is 1290×2796. First Light is a full-colour JPEG, and its `phone` is 1440×3120.

These are the grounds the pictures stand on; First Light keeps the colours of the film.

- The `nott` folder holds the Nótt pictures, on Night `#000000`.
- The `rokkr` folder holds the Rökkr pictures, on graphite `#181818`. They are the Nótt drawings, inked in Rökkr's greys.
- The `dagr` folder holds the Dagr pictures, on a day sky `#ACBDE6`.

## Install

Download a picture from the `nott`, `rokkr` or `dagr` folder.

- **Telegram for macOS:** **Settings → Appearance → Chat Wallpaper → Select From File**.
- **macOS desktop:** **System Settings → Wallpaper → Add Photo**.
- **Windows desktop:** **Settings → Personalization → Background → Browse photos**.
- **iPhone:** save the `phone` picture to Photos, then **Settings → Wallpaper → Add New Wallpaper**.

## Manual install

1. Choose the folder that matches your theme: `nott` for NOTT Nótt, `rokkr` for NOTT Rökkr, `dagr` for NOTT Dagr.
2. Pick `desktop` for a computer and `phone` for a phone.
3. Set the picture as the chat background in Telegram, or as your system wallpaper.

Telegram uploads a chat background you choose to your account, as it does with any custom background.

## Contributing

Issues and pull requests are welcome. The colours come from the palette in [nott-theme/nott](https://github.com/nott-theme/nott), so a colour change starts there.

The pictures are drawn by the scripts in `scripts` from `palette.json`, a copy of that palette. Plain Node.js writes SVG, and [rsvg-convert](https://gitlab.gnome.org/GNOME/librsvg) turns it into PNG. A fixed seed gives the same picture on every run. Do not edit the PNGs by hand. Run:

```bash
node scripts/draw.mjs
```

```bash
node scripts/check.mjs
```

`check.mjs` measures each PNG against Telegram's rule for service messages. Over a picture, Telegram writes them in white, on a pill made from the picture's average colour. White must reach 4.5:1 on Nótt and Rökkr and 3:1 on Dagr. That rule is why Dagr sits on a day sky rather than on its light Night `#F3F3F6`.

## License

[MIT](./LICENSE)
