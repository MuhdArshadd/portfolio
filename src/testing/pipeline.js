// Synthetic source pages that model the four MYCare collectors.
export const feeds = [
  {
    name: 'Food banks', table: 'foodbanks_new', source: 'Airtable grid sample',
    objective: 'Verify that the pipeline normalizes the state name and stores only one complete food-bank listing.',
    fields: ['name','state','food'], sample: [' Melaka Community Pantry ', ' melaka ', 'Rice & canned food'],
    expected: { name:'Melaka Community Pantry', state:'Melaka', food:'Rice & canned food' },
  },
  {
    name: 'News', table: 'news', source: 'News listing sample',
    objective: 'Check that pendidikan maps to Education and that duplicate or untitled articles are excluded.',
    fields: ['title','category'], sample: [' Weekend classes announced ', ' pendidikan '],
    expected: { title:'Weekend classes announced', category:'Education' },
  },
  {
    name: 'Medical', table: 'clinics_services', source: 'Clinic directory sample',
    objective: 'Check that clinic hours use a consistent time format and only one valid clinic record is stored.',
    fields: ['name','hours','address'], sample: ['Community Clinic ', '0800-1700', ' Melaka Tengah '],
    expected: { name:'Community Clinic', hours:'08:00–17:00', address:'Melaka Tengah' },
  },
  {
    name: 'Courses', table: 'skills_building', source: 'Course catalog sample',
    objective: 'Verify that extra spaces are removed from course details and only one complete listing is stored.',
    fields: ['title','duration','provider'], sample: [' Web Development ', ' 12   weeks ', 'Example Academy '],
    expected: { title:'Web Development', duration:'12 weeks', provider:'Example Academy' },
  },
];

function normalize(row) {
  const clean = {};
  for (const [key, value] of Object.entries(row)) {
    clean[key] = value.trim().replace(/\s+/g, ' ');
  }
  if (clean.state) clean.state = clean.state[0].toUpperCase() + clean.state.slice(1).toLowerCase();
  if (clean.category === 'pendidikan') clean.category = 'Education';
  if (clean.hours) clean.hours = clean.hours.replace(/(\d\d)(\d\d)-(\d\d)(\d\d)/, '$1:$2–$3:$4');
  return clean;
}

export async function processFeed(feed, step, compare) {
  const { fields, sample, expected } = feed;
  const source = [sample, sample.map(value => value.trim()), ['', ...sample.slice(1)]];
  const html = source.map(row => '<article>' + row.map(value => '<span>' + value + '</span>').join('') + '</article>').join('\n');
  const document = new DOMParser().parseFromString(html, 'text/html');
  const rows = [...document.querySelectorAll('article')].map(node =>
    Object.fromEntries(fields.map((field,index) => [field,node.children[index].textContent])));
  await step('Extract · ' + rows.length + ' rows from sample HTML', rows);
  const clean = rows.map(normalize);
  await step('Clean · normalize whitespace and field formats', clean);
  const seen = new Set();
  const decisions = clean.map(row => {
    if (Object.values(row).some(value => !value)) return 'Missing ' + fields[0];
    const key = JSON.stringify(row);
    if (seen.has(key)) return 'Duplicate';
    seen.add(key);
    return 'Accept';
  });
  await step('Validate · ' + decisions.join(' / '), decisions);
  const stored = clean.filter((row,index) => decisions[index] === 'Accept');
  const table = new Map(stored.map((row,index) => [index + 1, row]));
  const output = [...table.values()];
  await step('Insert · ' + table.size + ' row into ' + feed.table + ' (memory)', output);
  return {
    input: html, output,
    checks: [
      compare('Records extracted', 3, rows.length),
      compare('Normalized fields', expected, clean[0]),
      compare('Validation decisions', ['Accept','Duplicate','Missing ' + fields[0]], decisions),
      compare('Stored rows', [expected], output),
    ],
    stages: [rows, clean, decisions, output],
  };
}
