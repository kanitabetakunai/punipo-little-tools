function timerRemaining(timer, now) {
  return timer.running ? Math.max(0, timer.deadline - now) : timer.remaining;
}
function timerText(milliseconds) {
  const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
  const minutes = Math.floor(seconds / 60);
  return minutes >= 60
    ? [Math.floor(minutes / 60), minutes % 60, seconds % 60].map(n => String(n).padStart(2, '0')).join(':')
    : [minutes, seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
}
function timerDisplayParams(hash) {
  return new URLSearchParams(hash.replace(/^#/, ''));
}
function timerDisplayLink(baseUrl, totalMilliseconds, message) {
  const link = new URL(baseUrl);
  link.search = '';
  link.hash = new URLSearchParams({
    view: '1', minutes: String(totalMilliseconds / 60000), message, autostart: '1'
  }).toString();
  return link.href;
}
if (typeof document !== 'undefined') {
  const $ = id => document.getElementById(id);
  const timer = { total: 300000, remaining: 300000, deadline: 0, running: false };
  let finished = false;
  function feedback(message, error = false) {
    $('feedback').textContent = message;
    $('feedback').classList.toggle('error', error);
  }
  function display() {
    const left = timerRemaining(timer, Date.now());
    if (timer.running && left === 0) {
      timer.running = false; timer.remaining = 0; finished = true;
      $('state').textContent = "Time's up. Welcome back.";
    }
    $('clock').textContent = timerText(left);
    $('clock').setAttribute('aria-label', `${Math.ceil(left / 1000)} seconds remaining`);
    $('progress').style.width = `${Math.max(0, Math.min(100, left / timer.total * 100))}%`;
    $('display').classList.toggle('done', finished);
    $('start').disabled = timer.running;
    $('start').textContent = finished ? 'Start again' : timer.remaining !== timer.total ? 'Resume' : 'Start';
    $('pause').disabled = !timer.running;
    document.title = `${timerText(left)} · PUNIPO timer`;
  }
  function setDuration(value) {
    const minutes = Number(value);
    if (!String(value).trim() || !Number.isFinite(minutes) || minutes < 0.1 || minutes > 180) {
      feedback('Choose a duration from 0.1 to 180 minutes.', true); return false;
    }
    timer.total = Math.round(minutes * 60000); timer.remaining = timer.total; timer.running = false; finished = false;
    $('minutes').value = String(minutes);
    document.querySelectorAll('.preset').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.minutes) === minutes)));
    $('state').textContent = 'Ready when you are'; feedback(''); display(); return true;
  }
  function start() {
    if (timer.running) return;
    if (timer.remaining <= 0) timer.remaining = timer.total;
    finished = false; timer.deadline = Date.now() + timer.remaining; timer.running = true;
    $('state').textContent = 'A little time, well spent'; feedback(''); display();
  }
  $('start').addEventListener('click', start);
  $('pause').addEventListener('click', () => {
    if (!timer.running) return;
    timer.remaining = timerRemaining(timer, Date.now()); timer.running = false;
    if (timer.remaining === 0) { finished = true; $('state').textContent = "Time's up. Welcome back."; }
    else $('state').textContent = 'Paused';
    display();
  });
  $('reset').addEventListener('click', () => {
    timer.running = false; timer.remaining = timer.total; finished = false;
    $('state').textContent = 'Ready when you are'; feedback(''); display();
  });
  $('apply').addEventListener('click', () => setDuration($('minutes').value));
  $('minutes').addEventListener('keydown', event => { if (event.key === 'Enter') setDuration($('minutes').value); });
  document.querySelectorAll('.preset').forEach(button => button.addEventListener('click', () => setDuration(button.dataset.minutes)));
  $('message').addEventListener('input', () => { $('screen-message').textContent = $('message').value; });
  $('fullscreen').addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if ($('display').requestFullscreen) await $('display').requestFullscreen();
      else feedback('Full screen is unavailable here. Use the display link in its own window.', true);
    } catch { feedback('Full screen is unavailable here. Use the display link in its own window.', true); }
  });
  $('copy-link').addEventListener('click', async () => {
    const link = timerDisplayLink(location.href, timer.total, $('message').value);
    $('display-link').value = link; $('link-box').hidden = false;
    try { await navigator.clipboard.writeText(link); feedback('Display link copied. Open it to start a fresh countdown.'); }
    catch { $('display-link').focus(); $('display-link').select(); feedback('Your display link is ready below. Select it to copy.'); }
  });
  function applyDisplaySettings() {
    const params = timerDisplayParams(location.hash);
    if (params.has('minutes')) setDuration(params.get('minutes'));
    if (params.has('message')) { $('message').value = params.get('message').slice(0, 60); $('screen-message').textContent = $('message').value; }
    document.body.classList.toggle('display-only', params.get('view') === '1');
    if (params.get('autostart') === '1') start();
    display();
  }
  window.addEventListener('hashchange', applyDisplaySettings);
  applyDisplaySettings();
  document.addEventListener('visibilitychange', display);
  setInterval(display, 200); display();
}
