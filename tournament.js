function parseTournamentNames(text) {
  const names = text.split(/\r?\n/).map(name => name.trim()).filter(Boolean);
  if (names.length < 3 || names.length > 12) throw new Error('Enter 3 to 12 players or teams, one per line.');
  if (names.some(name => [...name].length > 40)) throw new Error('Keep each name to 40 characters or fewer.');
  if (new Set(names.map(name => name.normalize('NFC').toLowerCase())).size !== names.length)
    throw new Error('Use a different name for each player. Add an initial or team number if needed.');
  return names;
}
function makeTournamentRounds(names) {
  const ring = names.map((name, id) => ({ name, id }));
  if (ring.length % 2) ring.push(null);
  const rounds = [];
  for (let turn = 0; turn < ring.length - 1; turn++) {
    const matches = [];
    for (let position = 0; position < ring.length / 2; position++) {
      const left = ring[position], right = ring[ring.length - 1 - position];
      matches.push({ a: left || right, b: left && right ? right : null, scoreA: '', scoreB: '', played: false });
    }
    rounds.push(matches);
    ring.splice(1, 0, ring.pop());
  }
  return rounds;
}
function tournamentPlainText(title, names, rounds) {
  return ['PUNIPO MATCH SHEET', title || 'Round-robin match sheet', `${names.length} players · ${rounds.length} rounds · ${names.length * (names.length - 1) / 2} matches`, '',
    ...rounds.flatMap((matches, index) => [`Round ${index + 1}`, ...matches.map(match => {
      if (!match.b) return `Rest: ${match.a.name}`;
      const score = match.scoreA !== '' || match.scoreB !== '' ? ` (${match.scoreA || '?'} – ${match.scoreB || '?'})` : '';
      return `${match.played ? '[played] ' : '[ ] '}${match.a.name} vs ${match.b.name}${score}`;
    }), ''])].join('\n');
}
if (typeof document !== 'undefined') {
  const $ = id => document.getElementById(id);
  let names = [], rounds = [], title = '', dirty = false;
  function feedback(message, error = false) { $('feedback').textContent = message; $('feedback').classList.toggle('error', error); }
  function element(tag, className, text) {
    const node = document.createElement(tag); if (className) node.className = className;
    if (text !== undefined) node.textContent = text; return node;
  }
  function validScores() {
    for (const input of document.querySelectorAll('.scoreline input[type=number]')) {
      if (input.validity.badInput || (input.value !== '' && (!/^\d{1,3}$/.test(input.value) || Number(input.value) > 999))) {
        feedback('Use a whole-number score from 0 to 999, or leave it blank.', true); input.focus(); return false;
      }
    }
    return true;
  }
  function render() {
    $('sheet-title').textContent = title || 'Round-robin match sheet';
    $('sheet-detail').textContent = `${names.length} players · ${rounds.length} rounds · Every pair meets once${names.length % 2 ? ' · One rest round per player' : ''}`;
    $('total-matches').textContent = String(names.length * (names.length - 1) / 2);
    $('rounds').replaceChildren();
    rounds.forEach((matches, roundIndex) => {
      const card = element('section', 'round'); card.append(element('h3', '', `Round ${roundIndex + 1}`));
      matches.forEach(match => {
        const row = element('div', 'match');
        if (!match.b) row.append(element('div', 'bye', `Rest this round: ${match.a.name}`));
        else {
          const players = element('div', 'players');
          players.append(element('span', 'player', match.a.name), element('span', 'versus', 'vs'), element('span', 'player', match.b.name)); row.append(players);
          const scoreline = element('div', 'scoreline');
          ['A', 'B'].forEach((side, sideIndex) => {
            if (sideIndex) scoreline.append(element('span', '', '–'));
            const input = document.createElement('input'); input.type = 'number'; input.min = '0'; input.max = '999'; input.step = '1'; input.inputMode = 'numeric';
            input.setAttribute('aria-label', `${side === 'A' ? match.a.name : match.b.name} score, round ${roundIndex + 1}`);
            input.addEventListener('input', () => { match['score' + side] = input.value; }); scoreline.append(input);
          });
          const label = element('label', 'played'), checkbox = document.createElement('input'); checkbox.type = 'checkbox';
          checkbox.setAttribute('aria-label', `Mark ${match.a.name} vs ${match.b.name}, round ${roundIndex + 1}, as played`);
          checkbox.addEventListener('change', () => { match.played = checkbox.checked; row.classList.toggle('checked', match.played); });
          label.append(checkbox, document.createTextNode('Played')); scoreline.append(label); row.append(scoreline);
        }
        card.append(row);
      }); $('rounds').append(card);
    });
  }
  function generate(initial = false) {
    try {
      const nextNames = parseTournamentNames($('players').value);
      const nextTitle = $('event-name').value.trim();
      if ([...nextTitle].length > 60) throw new Error('Keep the gathering name to 60 characters or fewer.');
      names = nextNames; rounds = makeTournamentRounds(names); title = nextTitle; dirty = false;
      $('copy-box').hidden = true; render();
      feedback(initial ? '' : 'Your match sheet is ready. Scores have been cleared.');
    } catch (error) { feedback(error.message, true); }
  }
  function readyToExport() {
    if (dirty) { feedback('Your names have changed. Make a new match sheet before copying or printing.', true); return false; }
    return validScores();
  }
  $('generate').addEventListener('click', () => generate());
  [$('players'), $('event-name')].forEach(input => input.addEventListener('input', () => {
    dirty = true; feedback('Names edited. Make a new match sheet to apply them.');
  }));
  $('copy').addEventListener('click', async () => {
    if (!readyToExport()) return;
    const text = tournamentPlainText(title, names, rounds); $('copy-text').value = text; $('copy-box').hidden = false;
    try { await navigator.clipboard.writeText(text); feedback('Match sheet copied, including any scores and played marks.'); }
    catch { $('copy-text').focus(); $('copy-text').select(); feedback('Your match sheet is ready below. Select it to copy.'); }
  });
  $('print').addEventListener('click', () => { if (readyToExport()) window.print(); });
  generate(true);
}
