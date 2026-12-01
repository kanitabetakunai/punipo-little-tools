# PUNIPO Little Tools

Six free browser tools for workshops, creative work and sharing small things with other people. Plain HTML, CSS and JavaScript: no build step, account, API key or package installation.

[Try the live collection](https://punipo-little-tools.simplecucumber3.chatgpt.site/) · [About PUNIPO](https://punipo.com/)

## Take a copy and run it

Choose **Code → Download ZIP**, extract the archive, and open `index.html` in a current browser. You can also choose **Use this template** to make your own repository, or clone this one:

```sh
git clone https://github.com/kanitabetakunai/punipo-little-tools.git
cd punipo-little-tools
```

For a local web address, if Python 3 is already installed, run:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Then open <http://127.0.0.1:8000/>. Stop the server with Ctrl+C. Any ordinary static web server can host these files. No backend or database is required.

Clipboard and fullscreen support varies by browser; the tools provide a visible copy fallback where needed. A timer link made from a local file or localhost address only works where that address is available. Use the live demo or your own publicly hosted copy when sharing a link with others.

## Choose a tool

| File | Use | First steps |
| --- | --- | --- |
| `timer.html` | Stream, workshop and break countdown | Choose minutes, add a short message, then Start. Pause, reset, go fullscreen or create a display link. |
| `tournament.html` | Round-robin schedule for 3–12 players or teams | Enter one name per line, create the rounds, then copy or print the schedule. Odd player counts include a bye. |
| `namecards.html` | Printable name cards | Enter names and optional pronunciation hints, choose a layout, then print or export an image. |
| `photos.html` | Photo contact sheet | Choose up to 12 images, arrange the layout and export one numbered PNG sheet. |
| `frame.html` | Vertical 9:16 framing guide | Open an image, adjust margins and export the image, guide or both. Margins are a planning aid, not a guarantee for any social app. |
| `text.html` | Invisible text and Unicode inspector | Paste text or use the sample, inspect code points and copy a readable report. Input is not normalized or rewritten. |
| `activities.html` | Printable creative breaks | Print the two bingo cards, or follow the links to the word search, 16-word creative-coding crossword and group logic board. The linked hosts provide their own online play and print features. |

The tools process images and entered text in the browser. Their code does not upload inputs or include analytics, third-party advertising scripts or external JavaScript libraries. Your web host still handles ordinary web requests. Linked activity hosts have their own terms and privacy practices. Review any names, images or reports before sharing them.

## Source and reuse

This is the original authoring source for the separate **PUNIPO Little Tools** outreach collection, published by PUNIPO's operator, `kanitabetakunai`. It is not the source of the PUNIPO game platform. The collection and original activity text were created with AI assistance (OpenAI Codex) on December 1, 2026. This distribution also connects the completed crossword through the activities page.

The original code and activity text are available under the [MIT license](LICENSE). Keep the copyright and license notice with copies or substantial portions. The original pages retain the PUNIPO credit. The license does not grant trademark rights or rights in user-supplied images, linked services or other third-party material.

This repository contains the 19 selected original site files, this guide, the license and an ignore file. It contains no hosting credentials, Sites project configuration, submission records or hosting-injected scripts. `LICENSE.txt` is retained because the original About page links to it.

When adapting the collection, update the title, credits where appropriate, demo links, canonical URL and social preview URLs for your own deployment. The original homepage metadata currently points to the PUNIPO live demo. Keep the MIT notice and do not imply endorsement of your adaptation.

For errors or removal requests, contact **contact@punipo.com**.
