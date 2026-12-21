import { makeScreen, testSeats, testDates } from './booking';
import { feeds, processFeed } from './pipeline';
import { scenarios, runScenario } from './contract';
import contractCode from './contract.js?raw';

function compare(label, expected, actual) {
  return {
    label,
    state: JSON.stringify(expected) === JSON.stringify(actual) ? 'pass' : 'fail',
    detail: 'Expected ' + JSON.stringify(expected) + ' · received ' + JSON.stringify(actual),
  };
}

function apiCase(scenario) {
  return {
    name: scenario.name,
    objective: scenario.objective,
    seeded: scenario.id === 'regression',
    script: contractCode.slice(contractCode.indexOf('export async function runScenario')),
    async run(step) {
      await step('GET /api/health/readings · simulated request');
      const { checks, body, status } = await runScenario(scenario);
      await step('HTTP ' + status + ' · application/json');
      return {
        checks, status, body,
        input: 'GET /api/health/readings\nAccept: application/json',
        output: body,
        note: scenario.id === 'regression'
          ? 'This deliberately broken fixture returns null. An empty list should be []. The status still passes, but a client expecting a list cannot iterate over null.'
          : scenario.expectedStatus === 500
            ? 'The service failure passes when its status and error message match the controller contract.'
            : 'Fictional response based on the HeartCare Express controller.',
      };
    },
  };
}

function booking(name, objective, clicks, expected) {
  return {
    name, objective, clicks, expected,
    async run(step) {
      const screen = makeScreen();
      await step('Mount local booking controls', screen);
      const evidence = clicks
        ? await testSeats(screen, clicks, expected, step, compare)
        : await testDates(screen, step, compare);
      return { ...evidence, input: clicks ? { clicks, expected } : 'Asia/Kuala_Lumpur' };
    },
  };
}

function reminder(name, objective, today, stock, expected) {
  return {
    name, objective, today, stock, expected,
    async run(step) {
      const expires = '2027-07-15';
      await step('Load batch HC-015 · ' + stock + ' units');
      function reached(months) {
        const date = new Date(expires);
        date.setUTCMonth(date.getUTCMonth() - months);
        return today >= date.toISOString().slice(0, 10);
      }
      const reminders = [];
      await step('Evaluate date ' + today + ' against expiry ' + expires);
      if (stock > 0) {
        if (today > expires) reminders.push('Expired');
        else {
          if (reached(3)) reminders.push('3 months');
          if (reached(6)) reminders.push('6 months');
        }
      }
      await step('Eligible reminders · ' + (reminders.join(' + ') || 'none'));
      return {
        input: { today, expires, stock }, output: { reminders },
        checks: [
          compare('Reminder milestones', expected, reminders),
          compare('Reminder count', expected.length, reminders.length),
        ],
      };
    },
  };
}

export const projects = [
  {
    id: 'heartcare', name: 'HeartCare', type: 'API testing',
    intro: 'Check a simulated response against the health readings API contract.',
    cases: scenarios.map(apiCase),
  },
  {
    id: 'cinema', name: 'Cinema Booking', type: 'UI testing',
    intro: 'Watch JavaScript exercise a local cinema interface. All interactions stay in this tab.',
    cases: [
      booking('Select two seats', 'Verify that selecting A1 and A2 keeps both seats selected and enables Continue.', ['A1', 'A2'], ['A1', 'A2']),
      booking('Deselect the last seat', 'Verify that tapping A1 twice clears the selection and disables Continue.', ['A1', 'A1'], []),
      booking('Reserved seat', 'Confirm that tapping the reserved seat A3 leaves it unselected and Continue disabled.', ['A3'], []),
      booking('Empty selection', 'Check that Continue is disabled when the seat picker first opens with no seats selected.', [], []),
      booking('No past dates', 'Check that at least one booking date is available and every option is today or later in Kuala Lumpur.'),
    ],
  },
  {
    id: 'expiry', name: 'ExpiryTrack', type: 'Automated logic testing',
    intro: 'Test reminder boundaries with fixed dates and stock levels in a local model of ExpiryTrack’s business rules.',
    cases: [
      reminder('Before the first reminder', 'Confirm that the batch triggers no reminders one day before the six-month window opens.', '2027-01-14', 6, []),
      reminder('Six-month boundary', 'Verify that only the six-month reminder applies exactly six months before expiry.', '2027-01-15', 6, ['6 months']),
      reminder('Three-month boundary', 'Verify that the batch qualifies for both reminder windows exactly three months before expiry.', '2027-04-15', 6, ['3 months', '6 months']),
      reminder('Expired batch', 'Check that one day after expiry the batch triggers only the expired-stock alert.', '2027-07-16', 6, ['Expired']),
      reminder('Sold-out batch', 'Verify that zero stock suppresses reminders even when both date thresholds have been reached.', '2027-04-15', 0, []),
    ],
  },
  {
    id: 'mycare', name: 'MYCare', type: 'Data pipeline',
    intro: 'Follow sample HTML through extraction, cleaning and validation into a temporary in-memory table.',
    cases: feeds.map(feed => ({
      name: feed.name, feed, objective: feed.objective,
      run: step => processFeed(feed, step, compare),
    })),
  },
];

export async function execute(project, cases = project.cases, report) {
  const results = [];
  for (const test of cases) {
    const events = [];
    const start = performance.now();
    async function step(text, data, state) {
      events.push({ text, state, elapsed: Math.round(performance.now() - start) });
      if (report) {
        report({ project, test, events: [...events], data });
        // Pace the walkthrough so each action remains visible.
        await new Promise(resolve => setTimeout(resolve, state ? 130 : project.id === 'mycare' ? 720 : 440));
      }
    }
    let evidence;
    try {
      evidence = await test.run(step);
    } catch (error) {
      evidence = { checks: [{ label: 'Test execution', detail: error.message, state: 'fail' }] };
    }
    for (const check of evidence.checks) await step(check.label + (check.detail.length < 90 || check.state === 'fail' ? ' · ' + check.detail : ''), null, check.state);
    const passed = evidence.checks.every(check => check.state !== 'fail');
    results.push({ test, ...evidence, passed, events });
  }
  return { project, results, time: new Date() };
}
