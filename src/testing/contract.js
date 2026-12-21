const read = (status, body) => new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
});

export const scenarios = [
    {
        id: 'readings',
        name: 'Readings available',
        objective: 'Verify that HTTP 200 returns two readings, each with a type, category and last update.',
        expectedStatus: 200,
        expectedCount: 2,
        response: () => read(200, {
            success: true,
            data: [
                { readingType: 'Pulse', category: 'Sample A', lastUpdate: '2026-12-01T09:00:00.000Z' },
                { readingType: 'Temperature', category: 'Sample B', lastUpdate: 'Unknown' },
            ],
        }),
    },
    {
        id: 'empty',
        name: 'No readings',
        objective: 'Verify that a profile with no readings receives an empty array so the app can display an empty state.',
        expectedStatus: 200,
        expectedCount: 0,
        response: () => read(200, { success: true, data: [] }),
    },
    {
        id: 'error',
        name: 'Service error',
        objective: 'Verify that a simulated service failure returns HTTP 500 and the expected error message.',
        expectedStatus: 500,
        response: () => read(500, { error: 'Error fetching health readings' }),
    },
    {
        id: 'regression',
        name: 'Seeded regression',
        objective: 'Catch a broken response that returns null instead of an array, even though the status is HTTP 200.',
        expectedStatus: 200,
        expectedCount: 0,
        response: () => read(200, { success: true, data: null }),
    },
];

const readingFields = ['readingType', 'category', 'lastUpdate'];
const jsonValue = value => JSON.stringify(value) ?? 'missing';

export async function runScenario(scenario) {
    const response = scenario.response();
    const body = await response.json();
    const contentType = response.headers.get('content-type');
    const checks = [];
    function check(label, passed, detail) {
        checks.push({ label, state: passed ? 'pass' : 'fail', detail });
    }
    check('HTTP status', response.status === scenario.expectedStatus, `Expected ${scenario.expectedStatus} · received ${response.status}`);
    check('JSON content type', contentType === 'application/json', `Received ${contentType ?? 'no content type'}`);

    if (scenario.expectedStatus === 500) {
        const expectedMessage = 'Error fetching health readings';
        check('Error message', body.error === expectedMessage, `Received ${jsonValue(body.error)}`);
    } else {
        const isArray = Array.isArray(body.data);
        check('Success flag', body.success === true, `Expected true · received ${jsonValue(body.success)}`);
        check('Reading list', isArray, isArray ? 'data is an array' : `Expected an array · received ${jsonValue(body.data)}`);
        if (isArray) {
            check('Reading count', body.data.length === scenario.expectedCount, `Expected ${scenario.expectedCount} · received ${body.data.length}`);
            if (body.data.length) {
                const valid = body.data.every(row => row && readingFields.every(field => typeof row[field] === 'string'));
                check('Reading fields', valid, 'readingType, category and lastUpdate must be strings');
            }
        } else {
            checks.push({ label: 'Reading count', state: 'skip', detail: 'Requires a reading list' });
        }
    }

    return { scenario, body, status: response.status, checks, passed: checks.every(row => row.state !== 'fail') };
}
