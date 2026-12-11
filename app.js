const $ = id => document.getElementById(id);
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const bank = QUESTIONS.map(r => ({ ch: r[0], sec: r[1], q: r[2], ans: r[3], opts: r.slice(3, 7), why: r[7] }));
let list = [], i = 0, score = 0, locked = false, wrong = [];

const chosenCh = () => +document.querySelector('input[name=ch]:checked').value;
const poolFor = c => bank.filter(b => !c || b.ch === c);
function updatePool() { $('pool').textContent = poolFor(chosenCh()).length + ' questions available'; }
document.querySelectorAll('input[name=ch]').forEach(r => r.onchange = updatePool);
updatePool();

function show(id) { ['start', 'quiz', 'result'].forEach(s => $(s).classList.toggle('hidden', s !== id)); window.scrollTo(0, 0); }

function begin(pool) {
  const n = +$('count').value;
  let p = $('shuffleQ').checked ? shuffle(pool) : [...pool];
  list = n && n < p.length ? p.slice(0, n) : p;
  i = 0; score = 0; wrong = [];
  show('quiz'); render();
}
$('go').onclick = () => begin(poolFor(chosenCh()));
$('again').onclick = () => show('start');
$('retryWrong').onclick = () => { const w = wrong.map(x => x.item); $('count').value = '0'; begin(w); };

function render() {
  locked = false;
  const it = list[i];
  it.shown = shuffle(it.opts);
  $('sec').textContent = 'Ch ' + it.ch + ' · ' + it.sec + ' · Q' + (i + 1) + '/' + list.length;
  $('score').textContent = 'Score: ' + score;
  $('fill').style.width = (i / list.length * 100) + '%';
  $('q').textContent = it.q;
  $('opts').innerHTML = '';
  it.shown.forEach((o, k) => {
    const b = document.createElement('button');
    b.className = 'opt'; b.textContent = (k + 1) + '. ' + o;
    b.onclick = () => answer(o, b);
    $('opts').appendChild(b);
  });
  $('fb').classList.add('hidden'); $('next').classList.add('hidden');
  $('next').textContent = i === list.length - 1 ? 'See results' : 'Next';
}

function answer(o, btn) {
  if (locked) return; locked = true;
  const it = list[i], ok = o === it.ans;
  if (ok) score++; else wrong.push({ item: it, picked: o });
  [...$('opts').children].forEach(b => {
    b.disabled = true;
    if (b.textContent.slice(3) === it.ans) b.classList.add('ok');
  });
  if (!ok) btn.classList.add('bad');
  $('fb').className = ok ? 'ok' : 'bad';
  $('fb').textContent = (ok ? '✅ Correct. ' : '❌ Not quite. ') + it.why;
  $('score').textContent = 'Score: ' + score;
  $('next').classList.remove('hidden');
}

$('next').onclick = () => { if (++i < list.length) render(); else finish(); };

document.addEventListener('keydown', e => {
  if ($('quiz').classList.contains('hidden')) return;
  if (!locked && e.key >= '1' && e.key <= '4') { const b = $('opts').children[+e.key - 1]; if (b) b.click(); }
  else if (locked && e.key === 'Enter') $('next').click();
});

function finish() {
  show('result');
  const pct = Math.round(score / list.length * 100);
  $('big').textContent = score + ' / ' + list.length + ' (' + pct + '%) ' + (pct >= 80 ? '🏆' : pct >= 50 ? '👍' : '📖');
  const by = {};
  list.forEach(it => { by[it.sec] = by[it.sec] || [0, 0]; by[it.sec][1]++; });
  list.forEach(it => { if (!wrong.some(w => w.item === it)) by[it.sec][0]++; });
  $('break').innerHTML = '<h3>By section</h3>' + Object.entries(by).map(([s, v]) =>
    '<div class="brk"><span>' + s + '</span><b>' + v[0] + '/' + v[1] + '</b></div>').join('');
  $('retryWrong').classList.toggle('hidden', !wrong.length);
  $('review').innerHTML = wrong.length ? wrong.map(w =>
    '<div class="rv"><p><b>' + w.item.q + '</b></p><p><b class="bad">Your answer:</b> ' + w.picked +
    '</p><p><b class="ok">Correct:</b> ' + w.item.ans + '</p><p class="muted small">' + w.item.why + '</p></div>').join('')
    : '<p>Perfect – nothing to review! 🎉</p>';
}
