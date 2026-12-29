const $ = id => document.getElementById(id);

// Saved topics
let topics = [];
try { topics = JSON.parse(localStorage.getItem('topics')) || []; } catch {}

function save() {
  try { localStorage.setItem('topics', JSON.stringify(topics)); } catch {}
  render();
}

function daysLeft(date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((new Date(date + 'T00:00') - today) / 86400000);
}

function render() {
  topics.sort((a, b) => a.date.localeCompare(b.date));
  $('list').replaceChildren(...topics.map(t => {
    const li = document.createElement('li');
    li.className = t.done ? 'done' : '';

    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = t.done;
    box.onchange = () => { t.done = box.checked; save(); };

    const d = daysLeft(t.date);
    const when = d < 0 ? 'exam over' : d === 0 ? 'exam today' : `${d} day(s) left`;
    const text = document.createElement('span');
    text.textContent = `${t.subject}: ${t.topic} (${when})`;

    const del = document.createElement('button');
    del.textContent = 'Delete';
    del.onclick = () => { topics = topics.filter(x => x !== t); save(); };

    li.append(box, text, del);
    return li;
  }));

  const done = topics.filter(t => t.done).length;
  $('progress').value = topics.length ? done / topics.length : 0;
  $('summary').textContent = topics.length
    ? `${done} of ${topics.length} topics completed`
    : 'No topics yet. Add your first one above.';
}

$('form').onsubmit = e => {
  e.preventDefault();
  topics.push({
    subject: $('subject').value.trim(),
    topic: $('topic').value.trim(),
    date: $('date').value,
    done: false
  });
  e.target.reset();
  save();
};

// Focus timer: 25 minutes study, 5 minutes break
let studying = true, left = 25 * 60, timer = null, end = 0;

function show() {
  const m = String(Math.floor(left / 60)).padStart(2, '0');
  const s = String(left % 60).padStart(2, '0');
  $('time').textContent = `${m}:${s}`;
  $('mode').textContent = studying ? 'Study' : 'Break';
  $('start').textContent = timer ? 'Pause' : 'Start';
}

function stop() { clearInterval(timer); timer = null; }

function tick() {
  left = Math.max(0, Math.round((end - Date.now()) / 1000));
  if (left === 0) {
    stop();
    studying = !studying;
    left = (studying ? 25 : 5) * 60;
  }
  show();
}

$('start').onclick = () => {
  if (timer) stop();
  else {
    end = Date.now() + left * 1000;
    timer = setInterval(tick, 250);
  }
  show();
};

$('reset').onclick = () => { stop(); studying = true; left = 25 * 60; show(); };

render();
show();
