'use strict';

const TEXT_LENS_LIMIT = 10000;
const TEXT_LENS_PAGE_SIZE = 400;
const specialCharacters = new Map([
  [0x0000, ['NUL', 'NULL control']], [0x0009, ['TAB', 'CHARACTER TABULATION']],
  [0x000a, ['LF', 'LINE FEED']], [0x000b, ['VT', 'LINE TABULATION']],
  [0x000c, ['FF', 'FORM FEED']], [0x000d, ['CR', 'CARRIAGE RETURN']],
  [0x0020, ['SPACE', 'SPACE']], [0x007f, ['DEL', 'DELETE control']],
  [0x0085, ['NEL', 'NEXT LINE']], [0x00a0, ['NBSP', 'NO-BREAK SPACE']],
  [0x00ad, ['SHY', 'SOFT HYPHEN']], [0x034f, ['CGJ', 'COMBINING GRAPHEME JOINER']],
  [0x061c, ['ALM', 'ARABIC LETTER MARK · direction control']],
  [0x115f, ['FILLER', 'HANGUL CHOSEONG FILLER']], [0x1160, ['FILLER', 'HANGUL JUNGSEONG FILLER']],
  [0x1680, ['SPACE', 'OGHAM SPACE MARK']], [0x180e, ['MVS', 'MONGOLIAN VOWEL SEPARATOR']],
  [0x2000, ['SPACE', 'EN QUAD']], [0x2001, ['SPACE', 'EM QUAD']],
  [0x2002, ['SPACE', 'EN SPACE']], [0x2003, ['SPACE', 'EM SPACE']],
  [0x2004, ['SPACE', 'THREE-PER-EM SPACE']], [0x2005, ['SPACE', 'FOUR-PER-EM SPACE']],
  [0x2006, ['SPACE', 'SIX-PER-EM SPACE']], [0x2007, ['SPACE', 'FIGURE SPACE']],
  [0x2008, ['SPACE', 'PUNCTUATION SPACE']], [0x2009, ['SPACE', 'THIN SPACE']],
  [0x200a, ['SPACE', 'HAIR SPACE']], [0x200b, ['ZWSP', 'ZERO WIDTH SPACE']],
  [0x200c, ['ZWNJ', 'ZERO WIDTH NON-JOINER']], [0x200d, ['ZWJ', 'ZERO WIDTH JOINER']],
  [0x200e, ['LRM', 'LEFT-TO-RIGHT MARK · direction control']],
  [0x200f, ['RLM', 'RIGHT-TO-LEFT MARK · direction control']],
  [0x2028, ['LS', 'LINE SEPARATOR']], [0x2029, ['PS', 'PARAGRAPH SEPARATOR']],
  [0x202a, ['LRE', 'LEFT-TO-RIGHT EMBEDDING · direction control']],
  [0x202b, ['RLE', 'RIGHT-TO-LEFT EMBEDDING · direction control']],
  [0x202c, ['PDF', 'POP DIRECTIONAL FORMATTING · direction control']],
  [0x202d, ['LRO', 'LEFT-TO-RIGHT OVERRIDE · direction control']],
  [0x202e, ['RLO', 'RIGHT-TO-LEFT OVERRIDE · direction control']],
  [0x202f, ['SPACE', 'NARROW NO-BREAK SPACE']], [0x205f, ['SPACE', 'MEDIUM MATHEMATICAL SPACE']],
  [0x2060, ['WJ', 'WORD JOINER']], [0x2061, ['FUNC', 'FUNCTION APPLICATION']],
  [0x2062, ['TIMES', 'INVISIBLE TIMES']], [0x2063, ['SEP', 'INVISIBLE SEPARATOR']],
  [0x2064, ['PLUS', 'INVISIBLE PLUS']],
  [0x2066, ['LRI', 'LEFT-TO-RIGHT ISOLATE · direction control']],
  [0x2067, ['RLI', 'RIGHT-TO-LEFT ISOLATE · direction control']],
  [0x2068, ['FSI', 'FIRST STRONG ISOLATE · direction control']],
  [0x2069, ['PDI', 'POP DIRECTIONAL ISOLATE · direction control']],
  [0x2800, ['BLANK', 'BRAILLE PATTERN BLANK']], [0x3000, ['SPACE', 'IDEOGRAPHIC SPACE']],
  [0x3164, ['FILLER', 'HANGUL FILLER']], [0xfeff, ['BOM', 'ZERO WIDTH NO-BREAK SPACE / byte order mark']],
  [0xffa0, ['FILLER', 'HALFWIDTH HANGUL FILLER']],
  [0xfff9, ['ANCHOR', 'INTERLINEAR ANNOTATION ANCHOR']],
  [0xfffa, ['SEP', 'INTERLINEAR ANNOTATION SEPARATOR']],
  [0xfffb, ['END', 'INTERLINEAR ANNOTATION TERMINATOR']]
]);

function codePointLabel(point) {
  return 'U+' + point.toString(16).toUpperCase().padStart(4, '0');
}

function describeCharacter(character) {
  const point = character.codePointAt(0);
  const named = specialCharacters.get(point);
  if (named) return { glyph: named[0], description: named[1], special: true, mark: false };
  if ((point >= 0xfe00 && point <= 0xfe0f) || (point >= 0xe0100 && point <= 0xe01ef)) {
    const number = point <= 0xfe0f ? point - 0xfe00 + 1 : point - 0xe0100 + 17;
    return { glyph: 'VS' + number, description: 'VARIATION SELECTOR-' + number, special: true, mark: false };
  }
  if (point >= 0xd800 && point <= 0xdfff) return { glyph: 'SURROGATE', description: 'Unpaired UTF-16 surrogate', special: true, mark: false };
  if (/\p{Cc}/u.test(character)) return { glyph: 'CONTROL', description: 'Control character', special: true, mark: false };
  if (/\p{Cf}/u.test(character)) return { glyph: 'FORMAT', description: 'Format character', special: true, mark: false };
  if (/\p{White_Space}/u.test(character)) return { glyph: 'SPACE', description: 'Whitespace character', special: true, mark: false };
  if (/\p{M}/u.test(character)) return { glyph: '◌' + character, description: 'Combining mark · dotted circle added for display', special: true, mark: true };
  if (/\p{Co}/u.test(character)) return { glyph: character, description: 'Private-use character · appearance depends on the font', special: false, mark: false };
  return { glyph: character, description: 'Text character', special: false, mark: false };
}

function analyseText(value) {
  if (typeof value !== 'string') throw new TypeError('Text must be a string.');
  if (value.length > TEXT_LENS_LIMIT) throw new RangeError('This text exceeds the 10,000 UTF-16 unit limit. Your input has not been changed.');
  let offset = 0;
  const rows = Array.from(value, (character, index) => {
    const row = { index: index + 1, offset, character, codePoint: codePointLabel(character.codePointAt(0)), ...describeCharacter(character) };
    offset += character.length;
    return row;
  });
  let graphemes = null;
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    graphemes = Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(value)).length;
  }
  const lineBreaks = (value.match(/\r\n|[\r\n\u0085\u2028\u2029]/g) || []).length;
  return { value, rows, units: value.length, points: rows.length, graphemes, lineBreaks, lines: value ? lineBreaks + 1 : 0, specialCount: rows.filter(row => row.special).length };
}

function buildReport(analysis) {
  const lines = [
    'PUNIPO Text Lens — character inspection',
    'Unicode code points: ' + analysis.points,
    'UTF-16 units: ' + analysis.units,
    'Grapheme clusters: ' + (analysis.graphemes === null ? 'not supported by this browser' : analysis.graphemes),
    'Line breaks: ' + analysis.lineBreaks + ' (CRLF counts once)',
    'Spaces, controls and combining marks: ' + analysis.specialCount,
    'Input was not removed, normalized or rewritten.',
    '',
    'Position\tUTF-16 offset (zero-based)\tCode point\tCharacter\tDescription'
  ];
  for (const row of analysis.rows) {
    // Control/format characters are named, never copied as active controls.
    const display = row.special ? '[' + (row.mark ? row.codePoint : row.glyph) + ']' : row.character;
    lines.push([row.index, row.offset, row.codePoint, display, row.description].join('\t'));
  }
  return lines.join('\n');
}

if (typeof module !== 'undefined' && module.exports) module.exports = { analyseText, describeCharacter, buildReport, codePointLabel, TEXT_LENS_LIMIT };

if (typeof document !== 'undefined') {
  const byId = id => document.getElementById(id);
  const input = byId('text-input');
  const status = byId('status');
  const results = byId('results');
  const rowBody = byId('character-rows');
  const specialOnly = byId('special-only');
  const copyButton = byId('copy-button');
  let current = null;
  let shown = TEXT_LENS_PAGE_SIZE;

  function setStatus(message, error = false) {
    status.textContent = message;
    status.classList.toggle('error', error);
  }

  function hideManualCopy() {
    byId('manual-copy').hidden = true;
    byId('copy-fallback').value = '';
  }

  function renderRows() {
    if (!current) return;
    const matching = specialOnly.checked ? current.rows.filter(row => row.special) : current.rows;
    const visible = matching.slice(0, shown);
    const fragment = document.createDocumentFragment();
    for (const row of visible) {
      const tr = document.createElement('tr');
      const index = document.createElement('td'); index.textContent = row.index;
      const glyphCell = document.createElement('td');
      const glyph = document.createElement('bdi');
      glyph.className = 'glyph' + (row.special && !row.mark ? ' special' : '') + (row.mark ? ' mark' : '');
      glyph.textContent = row.glyph; glyph.dir = 'auto'; glyphCell.append(glyph);
      const codeCell = document.createElement('td'); const code = document.createElement('code'); code.textContent = row.codePoint; codeCell.append(code);
      const description = document.createElement('td');
      const name = document.createElement('div'); name.textContent = row.description;
      const details = document.createElement('div'); details.className = 'details'; details.textContent = 'UTF-16 offset ' + row.offset + ' · ' + row.character.length + (row.character.length === 1 ? ' unit' : ' units');
      description.append(name, details); tr.append(index, glyphCell, codeCell, description); fragment.append(tr);
    }
    rowBody.replaceChildren(fragment);
    byId('empty-table').hidden = matching.length !== 0;
    byId('row-count').textContent = 'Showing ' + visible.length.toLocaleString() + ' of ' + matching.length.toLocaleString() + (specialOnly.checked ? ' matching code points.' : ' code points.') + ' Copy includes the complete inspection.';
    byId('more-button').hidden = visible.length >= matching.length;
  }

  function inspect() {
    hideManualCopy();
    try {
      current = analyseText(input.value);
      shown = TEXT_LENS_PAGE_SIZE;
      results.hidden = false;
      byId('count-points').textContent = current.points.toLocaleString();
      byId('count-units').textContent = current.units.toLocaleString();
      byId('count-graphemes').textContent = current.graphemes === null ? 'Unavailable' : current.graphemes.toLocaleString();
      byId('count-breaks').textContent = current.lineBreaks.toLocaleString();
      byId('summary').textContent = current.specialCount.toLocaleString() + ' spaces, controls or combining marks. ' + current.lines.toLocaleString() + (current.lines === 1 ? ' logical line.' : ' logical lines.');
      copyButton.disabled = current.points === 0;
      setStatus(current.points ? 'Inspection ready. Your original text is unchanged.' : 'The input is empty. Paste text or try the sample.');
      renderRows();
    } catch (error) {
      current = null; results.hidden = true; setStatus(error.message, true);
    }
  }

  input.addEventListener('input', () => {
    current = null; results.hidden = true; hideManualCopy();
    const excess = input.value.length > TEXT_LENS_LIMIT;
    setStatus(excess ? 'This text is over the 10,000 UTF-16 unit limit. Nothing was cut. Inspect a smaller section.' : 'Text changed. Choose Inspect text to update the results.', excess);
  });
  byId('inspect-button').addEventListener('click', inspect);
  byId('sample-button').addEventListener('click', () => {
    input.value = 'PUNIPO  Little tools\nA\tB\nA\u00a0B\nzero\u200bwidth\nCafe\u0301  👩\u200d💻\n\u202eRTL override\u202c';
    inspect();
  });
  byId('clear-button').addEventListener('click', () => {
    input.value = ''; current = null; results.hidden = true; rowBody.replaceChildren(); hideManualCopy();
    setStatus('Cleared. Text is not stored by this tool.'); input.focus();
  });
  specialOnly.addEventListener('change', () => { shown = TEXT_LENS_PAGE_SIZE; renderRows(); });
  byId('more-button').addEventListener('click', () => { shown += TEXT_LENS_PAGE_SIZE; renderRows(); });
  copyButton.addEventListener('click', async () => {
    if (!current) return;
    const report = buildReport(current);
    hideManualCopy();
    let copied = false;
    try {
      if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(report); copied = true; }
    } catch (_) { /* Use a visible, selectable fallback below. */ }
    if (!copied) {
      const fallback = byId('copy-fallback');
      byId('manual-copy').hidden = false; fallback.value = report; fallback.focus(); fallback.select();
      try { copied = typeof document.execCommand === 'function' && document.execCommand('copy'); } catch (_) { copied = false; }
      if (copied) hideManualCopy();
    }
    setStatus(copied ? 'Inspection copied. Check the report before sharing your text.' : 'Automatic copy is unavailable. The report is selected below; press Ctrl+C or use your device’s Copy command.');
  });
}
