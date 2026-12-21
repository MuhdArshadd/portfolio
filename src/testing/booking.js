// Local cinema interface. No user account or external booking is involved.
export function makeScreen() {
  const screen = document.createElement('div');
  screen.className = 'screening';
  screen.innerHTML = `
    <div class="film"><b>Orbit</b> Hall 02 · 8:30 PM</div>
    <div class="dates"></div>
    <div class="screen-line">SCREEN</div>
    <div class="seats"></div>
    <div class="ticket"><output>Choose a seat</output><button disabled>Continue</button></div>`;
  const dateBox = screen.querySelector('.dates');
  const date = new Date(new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Kuala_Lumpur' }) + 'T00:00:00Z');
  for (let i = 0; i < 3; i++) {
    const option = document.createElement('button');
    option.dataset.date = date.toISOString().slice(0,10);
    option.textContent = date.toLocaleDateString('en-GB', { day:'numeric', month:'short', timeZone:'UTC' });
    option.addEventListener('click', () => {
      for (const day of dateBox.children) day.setAttribute('aria-pressed', String(day === option));
    });
    dateBox.append(option);
    if (!i) option.click();
    date.setUTCDate(date.getUTCDate() + 1);
  }
  const selected = new Set();
  const next = screen.querySelector('.ticket button');
  const output = screen.querySelector('output');
  next.addEventListener('click', () => { output.textContent = 'Review · ' + [...selected].join(', '); });
  for (const row of ['A','B','C']) {
    for (let number = 1; number <= 6; number++) {
      const name = row + number;
      const seat = document.createElement('button');
      seat.textContent = name;
      seat.dataset.seat = name;
      seat.setAttribute('aria-pressed', 'false');
      seat.disabled = ['A3','B5','C2'].includes(name);
      seat.addEventListener('click', () => {
        if (selected.has(name)) selected.delete(name);
        else selected.add(name);
        seat.setAttribute('aria-pressed', String(selected.has(name)));
        next.disabled = selected.size === 0;
        output.textContent = selected.size ? [...selected].join(', ') : 'Choose a seat';
      });
      screen.querySelector('.seats').append(seat);
    }
  }
  return screen;
}

export async function testSeats(screen, clicks, expected, step, compare) {
  const find = name => screen.querySelector('[data-seat="' + name + '"]');
  await step('Inspect seat picker');
  for (const name of clicks) {
    const seat = find(name);
    seat.classList.add('target');
    await step('Click seat ' + name);
    seat.click();
    seat.classList.remove('target');
    await step(name + (seat.disabled ? ' locked' : seat.ariaPressed === 'true' ? ' selected' : ' cleared'));
  }
  const selected = [...screen.querySelectorAll('[data-seat][aria-pressed="true"]')].map(s => s.dataset.seat);
  const next = screen.querySelector('.ticket button');
  const checks = [
    compare('Selected seats', expected, selected),
    compare('Continue enabled', expected.length > 0, !next.disabled),
    compare('Reserved seat A3 locked', true, find('A3').disabled),
  ];
  return { checks, output: { selected, continueEnabled: !next.disabled } };
}

export async function testDates(screen, step, compare) {
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kuala_Lumpur' }).format(new Date());
  await step('Today in Kuala Lumpur · ' + today);
  const dates = [];
  for (const option of screen.querySelectorAll('[data-date]')) {
    option.click();
    dates.push(option.dataset.date);
    await step('Inspect date ' + option.dataset.date);
  }
  return {
    checks: [
      compare('Booking dates visible', true, dates.length > 0),
      compare('Dates before today', [], dates.filter(date => date < today)),
    ],
    output: { today, dates },
  };
}
