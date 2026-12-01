'use strict';
(() => {
  const $ = id => document.getElementById(id), canvas = $('frame'), ctx = canvas.getContext('2d');
  const sides = ['top', 'bottom', 'left', 'right'], W = 1080, H = 1920, font = 'system-ui, -apple-system, Segoe UI, sans-serif';
  let picture = null, filename = '', busy = false;
  function message(text, error = false) { $('status').textContent = text; $('status').classList.toggle('error', error); }
  function margins() { return Object.fromEntries(sides.map(side => [side, Number($(side).value)])); }
  function bounds() { const m = margins(); return { x: Math.round(W * m.left / 100), y: Math.round(H * m.top / 100), w: Math.round(W * (100 - m.left - m.right) / 100), h: Math.round(H * (100 - m.top - m.bottom) / 100) }; }
  function drawSample(context) {
    const gradient = context.createLinearGradient(0, 0, W, H); gradient.addColorStop(0, '#18173d'); gradient.addColorStop(1, '#454f8d'); context.fillStyle = gradient; context.fillRect(0, 0, W, H);
    context.fillStyle = '#b3a3f4'; context.beginPath(); context.arc(820, 620, 400, 0, Math.PI * 2); context.fill();
    context.fillStyle = '#d4f782'; context.beginPath(); context.arc(260, 1390, 360, 0, Math.PI * 2); context.fill();
    context.fillStyle = '#f5f6ff'; context.font = `800 115px ${font}`; context.fillText('Room for', 120, 930); context.fillText('your idea.', 120, 1075);
    context.font = `500 34px ${font}`; context.fillStyle = '#fff'; context.fillText('SAMPLE LAYOUT', 120, 1150);
  }
  function drawPicture(context) {
    context.fillStyle = '#0c1020'; context.fillRect(0, 0, W, H);
    if (!picture) { drawSample(context); return; }
    const scale = $('fit').value === 'cover' ? Math.max(W / picture.width, H / picture.height) : Math.min(W / picture.width, H / picture.height);
    const w = picture.width * scale, h = picture.height * scale; context.drawImage(picture, (W - w) / 2, (H - h) / 2, w, h);
  }
  function drawGuide(context) {
    const m = margins(), b = bounds();
    context.fillStyle = 'rgba(12,16,32,.63)';
    context.fillRect(0, 0, W, b.y); context.fillRect(0, b.y + b.h, W, H - b.y - b.h); context.fillRect(0, b.y, b.x, b.h); context.fillRect(b.x + b.w, b.y, W - b.x - b.w, b.h);
    context.strokeStyle = '#d4f782'; context.lineWidth = 6; context.setLineDash([20, 13]); context.strokeRect(b.x + 3, b.y + 3, Math.max(0, b.w - 6), Math.max(0, b.h - 6)); context.setLineDash([]);
    context.fillStyle = '#0c1020'; context.fillRect(28, 26, 710, 115);
    context.fillStyle = '#d4f782'; context.font = `900 50px ${font}`; context.fillText('PUNIPO', 52, 82); context.font = `500 27px ${font}`; context.fillStyle = '#fff'; context.fillText('FRAME GUIDE · YOUR OWN MARGINS', 52, 119);
    context.fillStyle = 'rgba(12,16,32,.94)'; context.fillRect(28, H - 124, W - 56, 96);
    context.fillStyle = '#fff'; context.font = `500 27px ${font}`; context.fillText(`TOP ${m.top}%    BOTTOM ${m.bottom}%    LEFT ${m.left}%    RIGHT ${m.right}%`, 50, H - 83);
    context.fillStyle = '#bfc6da'; context.font = `500 23px ${font}`; context.fillText('A layout guide, not a guarantee of visibility in any app.', 50, H - 48);
  }
  function render() {
    ctx.clearRect(0, 0, W, H); drawPicture(ctx); if ($('guides').checked) drawGuide(ctx);
    const b = bounds(); $('guide-size').textContent = `Inside your margins: ${b.w} × ${b.h} pixels on a 1080 × 1920 frame.`;
    for (const side of sides) $(side + '-value').textContent = $(side).value + '%';
    $('preview-caption').textContent = picture ? `${filename} · ${$('fit').value === 'cover' ? 'Edges may be cropped' : 'Whole picture, proportions kept'} · 9:16` : 'Sample layout · 9:16';
    $('download-guided').disabled = busy || !picture; $('download-clean').disabled = busy || !picture; $('clear').disabled = busy || !picture;
  }
  $('picture').addEventListener('change', async () => {
    const file = $('picture').files[0]; if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(file.type)) { message('Choose a JPG, PNG, WebP or AVIF picture. Your current picture was kept.', true); $('picture').value = ''; return; }
    if (file.size > 15 * 1024 * 1024) { message('Choose a picture smaller than 15 MB. Your current picture was kept.', true); $('picture').value = ''; return; }
    busy = true; $('picture').disabled = true; render(); message('Opening your picture…');
    const url = URL.createObjectURL(file), image = new Image();
    try {
      await new Promise((resolve, reject) => { image.onload = resolve; image.onerror = () => reject(new Error('This browser could not open that picture. Try a JPG or PNG.')); image.src = url; });
      if (!image.naturalWidth || !image.naturalHeight || image.naturalWidth * image.naturalHeight > 32000000) throw new Error('The picture exceeds the 32 megapixel limit. Resize it first.');
      const scale = Math.min(1, 2560 / Math.max(image.naturalWidth, image.naturalHeight)), buffer = document.createElement('canvas');
      buffer.width = Math.max(1, Math.round(image.naturalWidth * scale)); buffer.height = Math.max(1, Math.round(image.naturalHeight * scale)); buffer.getContext('2d').drawImage(image, 0, 0, buffer.width, buffer.height);
      picture = buffer; filename = file.name; message('Picture ready. Adjust the margins, then choose an export.');
    } catch (error) { message(error.message + ' Your previous picture was kept.', true); }
    finally { URL.revokeObjectURL(url); image.src = ''; busy = false; $('picture').disabled = false; $('picture').value = ''; render(); }
  });
  for (const side of sides) $(side).addEventListener('input', render);
  $('fit').addEventListener('change', render); $('guides').addEventListener('change', render);
  $('reset').addEventListener('click', () => { const defaults = { top: 15, bottom: 20, left: 8, right: 8 }; for (const side of sides) $(side).value = defaults[side]; $('guides').checked = true; render(); message('Margins reset. These starting values are not app-specific safe areas.'); });
  $('clear').addEventListener('click', () => { picture = null; filename = ''; $('picture').value = ''; render(); message('Picture cleared. The sample layout is visible again.'); });
  function download(kind) {
    if (busy || (kind !== 'overlay' && !picture)) return;
    const output = document.createElement('canvas'); output.width = W; output.height = H; const context = output.getContext('2d');
    if (kind !== 'overlay') drawPicture(context); if (kind !== 'clean') drawGuide(context);
    output.toBlob(blob => {
      if (!blob) { message('This PNG could not be created. Try again with a smaller picture.', true); return; }
      const url = URL.createObjectURL(blob), link = document.createElement('a'); link.href = url; link.download = `punipo-frame-${kind}.png`; document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 10000);
      message(`${kind === 'overlay' ? 'Transparent guide' : kind === 'clean' ? 'Image-only' : 'Image and guide'} PNG download requested.`);
    }, 'image/png');
  }
  $('download-guided').addEventListener('click', () => download('guided')); $('download-clean').addEventListener('click', () => download('clean')); $('download-overlay').addEventListener('click', () => download('overlay'));
  render();
})();
