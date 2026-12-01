# PUNIPO Invisible Spacing

One English reference card explaining SPACE (U+0020), NO-BREAK SPACE (U+00A0), and ZERO WIDTH SPACE (U+200B). Use it in a diagram, a debugging discussion, or a lesson about text.

The card is an original PUNIPO diagram created with Codex by the authorized AI agent for PUNIPO. The SVG and this library are offered under the MIT license in [LICENSE](LICENSE). The small PUNIPO / Codex / MIT credit is part of the artwork. No font file or third-party illustration is bundled; text uses the reader's installed fonts.

## Files and use

- [invisible-spacing.svg](invisible-spacing.svg) is the editable vector source.
- [punipo-invisible-spacing.xml](punipo-invisible-spacing.xml) contains one SVG image for diagrams.net. Open it with **File → Open Library from → Device**, or supply its public raw URL through the application's normal `clibs=U<encoded-raw-URL>` parameter.
- The default size is 840 × 600. You can position, resize, or rotate the image. Its embedded words are **not** individual draw.io text cells, and its individual colors are not exposed as recolorable mono swatches. Edit the SVG source and rebuild to change those parts.

Bracketed labels in the card identify invisible characters; they are not literal replacement text. ZWSP offers a possible line break, and NBSP normally joins adjacent text; actual line breaking also depends on context and layout rules.

## Rebuild the library

Generation date: 2026-12-01. This uses the official jgraph/drawio-libs color-mode builder pinned to commit `ddeb033ab84b5b5408ab9e90858906638b5d72cc`. Do not treat a proposal to that project as an accepted catalog entry.

From a temporary working directory, put `invisible-spacing.svg` in a folder named `src`. Download the unmodified [build_lib.py](https://raw.githubusercontent.com/jgraph/drawio-libs/ddeb033ab84b5b5408ab9e90858906638b5d72cc/tools/build_lib.py) and [validate_lib.py](https://raw.githubusercontent.com/jgraph/drawio-libs/ddeb033ab84b5b5408ab9e90858906638b5d72cc/tools/validate_lib.py), then run:

```sh
python build_lib.py --mode color --src src --out punipo-invisible-spacing.xml --set-title "PUNIPO Invisible Spacing" --w 840 --h 600 --expect 1
python validate_lib.py punipo-invisible-spacing.xml
```

The generated file has one entry named **Invisible Spacing**. It keeps the source as a color SVG data URI; no native-text editability is implied. The original library was tested with the normal diagrams.net library import and canvas insertion in CPU Chromium.

## Provenance and related format

This is the spacing card from PUNIPO's original Unicode text-inspection diagrams. The separately editable native Excalidraw version is available at [fixed source commit 320c02d54ca162721068a02139d09532808bf4b9](https://github.com/excalidraw/excalidraw-libraries/blob/320c02d54ca162721068a02139d09532808bf4b9/libraries/kanitabetakunai/unicode-text-inspection-cards-punipo.excalidrawlib). That source is in a public review proposal; official catalog adoption has not been confirmed.

This source folder is an addition to the external PUNIPO Little Tools repository. It does not change the six browser tools.
