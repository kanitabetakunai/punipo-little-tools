'use strict';

function parseNameCards(raw) {
  const lines = String(raw).split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (!lines.length) throw new Error('Add at least one name to make your cards.');
  if (lines.length > 16) throw new Error('Please use 16 people or fewer per sheet.');
  return lines.map((line, index) => {
    const parts = line.split('|');
    if (parts.length > 2) throw new Error('Line ' + (index + 1) + ': use just one | between a name and its pronunciation.');
    const name = parts[0].trim().replace(/\s+/g, ' ');
    const pronunciation = (parts[1] || '').trim().replace(/\s+/g, ' ');
    if (!name) throw new Error('Line ' + (index + 1) + ': add a name before the |.');
    if (Array.from(name).length > 40) throw new Error('Line ' + (index + 1) + ': shorten the name to 40 characters or fewer.');
    if (Array.from(pronunciation).length > 60) throw new Error('Line ' + (index + 1) + ': shorten the pronunciation to 60 characters or fewer.');
    return { name, pronunciation };
  });
}

function splitCanvasLines(context, text, width) {
  const result = [];
  let line = '';
  for (const character of Array.from(text)) {
    if (line && context.measureText(line + character).width > width) {
      const space = line.lastIndexOf(' ');
      if (space > line.length / 3) {
        result.push(line.slice(0, space));
        line = line.slice(space + 1) + character;
      } else {
        result.push(line);
        line = character;
      }
    } else line += character;
  }
  if (line) result.push(line);
  return result;
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('names');
    const sheets = document.getElementById('namecard-sheets');
    const error = document.getElementById('name-error');
    const status = document.getElementById('name-status');
    const count = document.getElementById('card-count');
    const printButton = document.getElementById('print-cards');
    const saveButton = document.getElementById('save-cards');
    let people = [];

    function element(tag, className, text) {
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (text !== undefined) node.textContent = text;
      return node;
    }

    function render() {
      error.textContent = '';
      status.textContent = '';
      try {
        people = parseNameCards(input.value);
      } catch (problem) {
        error.textContent = problem.message;
        printButton.disabled = saveButton.disabled = true;
        input.setAttribute('aria-invalid', 'true');
        sheets.replaceChildren();
        count.textContent = '';
        people = [];
        return false;
      }
      input.removeAttribute('aria-invalid');
      sheets.replaceChildren();
      let sheet;
      people.forEach((person, index) => {
        if (index % 8 === 0) {
          sheet = element('div', 'nc-sheet');
          sheets.append(sheet);
        }
        const card = element('article', 'nc-card');
        card.append(element('div', 'nc-card-top'));
        const content = element('div', 'nc-content');
        content.append(element('p', 'nc-hello', "HELLO, I'M"));
        const nameLength = Array.from(person.name).length;
        content.append(element('p', 'nc-name' + (nameLength > 16 ? ' nc-long' : '') + (nameLength > 28 ? ' nc-verylong' : ''), person.name));
        if (person.pronunciation) content.append(element('p', 'nc-pronunciation' + (Array.from(person.pronunciation).length > 35 ? ' nc-pronunciation-long' : ''), person.pronunciation));
        card.append(content);
        const brand = element('div', 'nc-brand');
        brand.append(element('strong', '', 'PUNIPO'), element('span', '', 'Nice to meet you.'));
        card.append(brand);
        sheet.append(card);
      });
      printButton.disabled = saveButton.disabled = false;
      count.textContent = people.length + (people.length === 1 ? ' card' : ' cards') + ' · ' + Math.ceil(people.length / 8) + (people.length > 8 ? ' print sheets' : ' print sheet');
      return true;
    }

    async function downloadPng() {
      if (!render()) return;
      saveButton.disabled = true;
      status.textContent = 'Preparing your PNG sheet…';
      try {
        if (document.fonts && document.fonts.ready) await document.fonts.ready;
        const cardWidth = 1000, cardHeight = 650, gap = 40;
        const columns = Math.min(2, people.length);
        const canvas = document.createElement('canvas');
        canvas.width = columns * cardWidth + (columns + 1) * gap;
        canvas.height = Math.ceil(people.length / columns) * cardHeight + (Math.ceil(people.length / columns) + 1) * gap;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('PNG export is unavailable in this browser. Please use Print cards.');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        people.forEach((person, index) => {
          const left = gap + (index % columns) * (cardWidth + gap);
          const top = gap + Math.floor(index / columns) * (cardHeight + gap);
          ctx.fillStyle = '#ffffff'; ctx.fillRect(left, top, cardWidth, cardHeight);
          ctx.strokeStyle = '#a59db9'; ctx.lineWidth = 2; ctx.strokeRect(left, top, cardWidth, cardHeight);
          ctx.fillStyle = '#ac9bff'; ctx.fillRect(left, top, cardWidth, 20);
          ctx.fillStyle = '#605776'; ctx.font = 'bold 28px system-ui, sans-serif'; ctx.textBaseline = 'top';
          ctx.fillText("HELLO, I'M", left + 58, top + 70);
          let fontSize = 104;
          let lines;
          do {
            ctx.font = '800 ' + fontSize + 'px system-ui, sans-serif';
            lines = splitCanvasLines(ctx, person.name, cardWidth - 116);
            if (lines.length <= 2) break;
            fontSize -= 4;
          } while (fontSize > 36);
          ctx.fillStyle = '#16152c';
          const nameTop = top + (person.pronunciation ? 160 : 200);
          lines.forEach((line, lineIndex) => ctx.fillText(line, left + 58, nameTop + lineIndex * fontSize * 1.15));
          if (person.pronunciation) {
            ctx.font = '42px system-ui, sans-serif'; ctx.fillStyle = '#5b536b';
            const spoken = splitCanvasLines(ctx, person.pronunciation, cardWidth - 116);
            spoken.forEach((line, lineIndex) => ctx.fillText(line, left + 58, top + 410 + lineIndex * 49));
          }
          ctx.fillStyle = '#e8e5f0'; ctx.fillRect(left, top + 552, cardWidth, 2);
          ctx.fillStyle = '#3c2b72'; ctx.font = '800 40px system-ui, sans-serif';
          ctx.fillText('PUNIPO', left + 58, top + 582);
          ctx.fillStyle = '#6c637f'; ctx.font = '28px system-ui, sans-serif';
          ctx.textAlign = 'right'; ctx.fillText('Nice to meet you.', left + cardWidth - 58, top + 590); ctx.textAlign = 'left';
        });
        const blob = await new Promise((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error('The PNG could not be saved. Try Print cards.')), 'image/png'));
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a'); link.href = url; link.download = 'PUNIPO-name-cards.png'; link.click();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
        status.textContent = 'Your PNG sheet is ready.';
      } catch (problem) {
        error.textContent = problem.message;
        status.textContent = '';
      } finally { saveButton.disabled = !people.length; }
    }

    document.getElementById('make-cards').addEventListener('click', render);
    printButton.addEventListener('click', () => { if (render()) window.print(); });
    saveButton.addEventListener('click', downloadPng);
    input.addEventListener('input', () => {
      status.textContent = 'Press Make name cards to refresh the preview.';
      error.textContent = '';
      input.removeAttribute('aria-invalid');
    });
    render();
  });
}

if (typeof module !== 'undefined' && module.exports) module.exports = { parseNameCards, splitCanvasLines };
