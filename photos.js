'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const input = $('photos'), canvas = $('sheet'), ctx = canvas.getContext('2d');
  const list = $('file-list'), status = $('status');
  let photos = [], busy = false, selection = 0;
  const font = 'system-ui, -apple-system, Segoe UI, sans-serif';
  function message(text, error = false) { status.textContent = text; status.classList.toggle('error', error); }
  function lock(value) { busy = value; input.disabled = value; $('download').disabled = value || !photos.length; $('clear').disabled = value || !photos.length; }
  function clipped(text, width, size, weight = 500) {
    ctx.font = `${weight} ${size}px ${font}`;
    const chars = Array.from(text);
    if (ctx.measureText(text).width <= width) return text;
    while (chars.length && ctx.measureText(chars.join('') + '…').width > width) chars.pop();
    return chars.join('') + '…';
  }
  function render() {
    const cols = Number($('columns').value), rows = Math.ceil(photos.length / cols), margin = 48, gap = 24;
    const tileW = (1440 - margin * 2 - gap * (cols - 1)) / cols, imageH = Math.round(tileW * .75), labelH = $('filenames').checked ? 80 : 54;
    canvas.width = 1440; canvas.height = Math.max(430, 200 + rows * (imageH + labelH + gap) + 58);
    ctx.fillStyle = '#f6f7fb'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#0c1020'; ctx.fillRect(0, 0, canvas.width, 166);
    ctx.fillStyle = '#d4f782'; ctx.font = `900 40px ${font}`; ctx.fillText('PUNIPO', margin, 60);
    ctx.fillStyle = '#bcb5ed'; ctx.font = `500 24px ${font}`; ctx.fillText('CONTACT SHEET', margin + 204, 59);
    ctx.fillStyle = '#ffffff'; ctx.fillText(clipped($('sheet-title').value.trim() || 'Photo selection', 1344, 38, 650), margin, 123);
    photos.forEach((photo, index) => {
      const x = margin + (index % cols) * (tileW + gap), y = 200 + Math.floor(index / cols) * (imageH + labelH + gap);
      ctx.fillStyle = '#e6e9f1'; ctx.fillRect(x, y, tileW, imageH);
      const scale = Math.min(tileW / photo.image.width, imageH / photo.image.height);
      const w = photo.image.width * scale, h = photo.image.height * scale;
      ctx.drawImage(photo.image, x + (tileW - w) / 2, y + (imageH - h) / 2, w, h);
      ctx.fillStyle = '#263049'; ctx.font = `800 27px ${font}`; ctx.fillText(String(index + 1).padStart(2, '0'), x, y + imageH + 36);
      if ($('filenames').checked) { ctx.fillStyle = '#596379'; ctx.fillText(clipped(photo.name, tileW - 4, 20), x, y + imageH + 66); }
    });
    ctx.fillStyle = '#616b7e'; ctx.font = `500 21px ${font}`; ctx.fillText(`${photos.length} photo${photos.length === 1 ? '' : 's'} · Made with PUNIPO Little Tools`, margin, canvas.height - 26);
    canvas.hidden = !photos.length; $('empty').hidden = !!photos.length;
    $('download').disabled = busy || !photos.length; $('clear').disabled = busy || !photos.length;
  }
  function renderList() {
    list.replaceChildren();
    photos.forEach((photo, index) => {
      const item = document.createElement('li'), image = document.createElement('img'), content = document.createElement('div');
      image.src = photo.image.toDataURL('image/jpeg', .65); image.alt = `Photo ${index + 1}`;
      const label = document.createElement('div'); label.className = 'file-name'; label.textContent = `${index + 1}. ${photo.name}`;
      const actions = document.createElement('div'); actions.className = 'file-actions';
      for (const [name, offset] of [['Move up', -1], ['Move down', 1]]) {
        const button = document.createElement('button'); button.type = 'button'; button.textContent = name; button.disabled = index + offset < 0 || index + offset >= photos.length;
        button.setAttribute('aria-label', `${name}: photo ${index + 1}`);
        button.addEventListener('click', () => { const target = index + offset; [photos[index], photos[target]] = [photos[target], photos[index]]; renderList(); render(); message('Order updated. The numbers now match this order.'); }); actions.append(button);
      }
      content.append(label, actions); item.append(image, content); list.append(item);
    });
  }
  async function readPhoto(file) {
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'].includes(file.type)) throw new Error('unsupported file type');
    if (file.size > 10 * 1024 * 1024) throw new Error('larger than 10 MB');
    const url = URL.createObjectURL(file), image = new Image();
    try {
      await new Promise((resolve, reject) => { image.onload = resolve; image.onerror = () => reject(new Error('could not be opened by this browser')); image.src = url; });
      if (!image.naturalWidth || !image.naturalHeight || image.naturalWidth * image.naturalHeight > 32000000) throw new Error('image exceeds the 32 megapixel limit');
      const scale = Math.min(1, 900 / Math.max(image.naturalWidth, image.naturalHeight)), thumb = document.createElement('canvas');
      thumb.width = Math.max(1, Math.round(image.naturalWidth * scale)); thumb.height = Math.max(1, Math.round(image.naturalHeight * scale));
      thumb.getContext('2d').drawImage(image, 0, 0, thumb.width, thumb.height);
      return { name: file.name, image: thumb };
    } finally { URL.revokeObjectURL(url); image.src = ''; }
  }
  input.addEventListener('change', async () => {
    const files = [...input.files]; if (!files.length) return;
    if (files.length > 12) { message('Choose no more than 12 photos. Your current sheet was kept.', true); input.value = ''; return; }
    if (files.reduce((sum, file) => sum + file.size, 0) > 50 * 1024 * 1024) { message('The selection is larger than 50 MB. Choose fewer or smaller photos. Your current sheet was kept.', true); input.value = ''; return; }
    const token = ++selection, loaded = [], errors = []; lock(true);
    for (let i = 0; i < files.length; i++) {
      message(`Opening photo ${i + 1} of ${files.length}…`);
      try { loaded.push(await readPhoto(files[i])); } catch (error) { errors.push(`${files[i].name}: ${error.message}`); }
    }
    if (token !== selection) return;
    if (loaded.length) { photos = loaded; renderList(); }
    lock(false); render(); input.value = '';
    if (errors.length) message(`${loaded.length ? `${loaded.length} photo(s) ready. ` : 'Your current sheet was kept. '}Skipped ${errors.join('; ')}.`, true);
    else message(`${photos.length} photos ready. Download the sheet, then share the image.`);
  });
  $('sheet-title').addEventListener('input', render); $('columns').addEventListener('change', render); $('filenames').addEventListener('change', render);
  $('clear').addEventListener('click', () => { selection++; photos = []; input.value = ''; renderList(); render(); message('Photos cleared from this page.'); });
  $('download').addEventListener('click', () => {
    if (!photos.length || busy) return;
    canvas.toBlob(blob => { if (!blob) { message('Could not create this PNG. Try a smaller sheet.', true); return; } const url = URL.createObjectURL(blob), link = document.createElement('a'); link.href = url; link.download = 'punipo-contact-sheet.png'; document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 10000); message('PNG download requested. Check your downloads before sharing.'); }, 'image/png');
  });
  render();
})();
