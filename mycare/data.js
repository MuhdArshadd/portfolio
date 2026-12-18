
export const profile = {
  name: 'Alex Demo', id: '000000-00-0000', age: '23', email: 'alex@example.com',
  phone: '010-000 0000', address: 'Melaka', position: 'Student', gender: 'Prefer not to say',
};

export const stories = [
  { id: 'study', category: 'Education', title: 'Community learning hub opens weekend classes', date: '18 January 2025', text: 'A sample community learning hub will host weekend sessions on digital literacy and study skills. Participants can explore introductory lessons in a small group.', image: 'onlineCourses.png' },
  { id: 'aid', category: 'Financial', title: 'New workshop explains how to plan a monthly budget', date: '16 January 2025', text: 'This fictional workshop introduces a simple budgeting template and shows how to track recurring expenses.', image: 'business icon.png' },
  { id: 'wellness', category: 'Healthcare', title: 'Community centre plans a wellness awareness day', date: '13 January 2025', text: 'The sample event gives residents an opportunity to learn about local support services and ask general questions.', image: 'medical.png' },
];

export const banks = [
  { id: 'melaka', title: 'Melaka Community Pantry', region: 'Melaka', status: 'Available', address: 'Bandar Hilir, Melaka', food: 'Dry groceries and canned food', distance: '2.4 km' },
  { id: 'johor', title: 'Johor Neighbourhood Foodbank', region: 'Johor', status: 'Available', address: 'Johor Bahru, Johor', food: 'Rice and pantry essentials', distance: '3.8 km' },
  { id: 'ayer', title: 'Ayer Keroh Food Shelf', region: 'Melaka', status: 'Unavailable', address: 'Ayer Keroh, Melaka', food: 'Packaged groceries', distance: '5.1 km' },
];

export const clinics = [
  { id: 'gov', title: 'Melaka Community Health Centre', type: 'Government', address: 'Melaka Tengah, Melaka', hours: 'Monday–Friday, 8:00 AM–5:00 PM', status: 'Open', services: 'General outpatient services and community appointments.', distance: '3.2 km' },
  { id: 'ngo', title: 'Community Outreach Clinic', type: 'NGO', address: 'Ayer Keroh, Melaka', hours: 'Saturday, 9:00 AM–1:00 PM', status: 'Closed', services: 'Community outreach and referral information.', distance: '5.6 km' },
];

export const tracks = {
  online: [
    ['Business', 'business icon.png', 'Business Foundations', 'Coursera'],
    ['Computer Science', 'computer_science.png', 'Introduction to Computer Science', 'Harvard Online'],
    ['Information Technology', 'information_technology.png', 'IT Support Fundamentals', 'Coursera'],
    ['Personal Development', 'personal_development.png', 'Learning How to Learn', 'Coursera'],
  ],
  physical: [
    ['SKIL', 'skil.png', 'Practical Workshop Skills', 'FMSDC'],
    ['Technology', 'technology.png', 'Introduction to Industrial Automation', 'FMSDC'],
    ['SPEED', 'speed.png', 'Career Readiness Workshop', 'FMSDC'],
  ],
};

export const courses = Object.entries(tracks).flatMap(([mode, categories]) =>
  categories.map(([category, image, title, provider], index) => ({
    id: mode + index, mode, category, image, title, provider,
    level: index % 2 ? 'Introductory' : 'Beginner',
    duration: mode === 'online' ? ['4 weeks', '12 weeks', '6 weeks', '4 weeks'][index] : ['2 days', '3 days', '1 day'][index],
    url: { Coursera: 'https://www.coursera.org/', 'Harvard Online': 'https://pll.harvard.edu/', FMSDC: 'https://www.fmsdc.org.my/' }[provider],
  })),
);

export const seeds = [
  { id: 'weekend', title: 'Any tips for learning something new this weekend?', text: 'I’m looking for a short online course to try. What would you recommend for a beginner?', author: 'Aina Demo', date: '18 January 2025', likes: 4, dislikes: 0, comments: [{ author: 'Ravi Demo', text: 'Try the Skill Building section and start with a beginner course.' }] },
  { id: 'pantry', title: 'Sharing a foodbank search tip', text: 'Use the state filter under Nearby Foodbanks. It makes it easier to find the listings for your area.', author: 'Ravi Demo', date: '16 January 2025', likes: 6, dislikes: 0, comments: [] },
];

export const workflows = {
  news: {
    label: 'News', source: 'Astro Awani', method: 'Selenium loads category results. BeautifulSoup reads the article and its image metadata.',
    raw: { headline: '  Community learning hub opens weekend classes  ', topic: ' pendidikan ', image: 'article image metadata' },
    clean: { title: stories[0].title, category: 'Education', image: 'Resolved image reference' },
    table: 'news', screen: 'News', route: 'story:study', record: stories[0].title, image: 'onlineCourses.png',
  },
  food: {
    label: 'Foodbanks', source: 'Airtable public grids', method: 'Selenium reads the state grids. The export is cleaned and can be enriched with geocoding.',
    raw: { name: ' Melaka Community Pantry ', state: ' melaka ', donated: ' Dry groceries and canned food  ' },
    clean: { name: banks[0].title, state: 'Melaka', food: banks[0].food, geocoding: 'Sample coordinates resolved' },
    table: 'foodbanks_new', screen: 'Nearby Foodbanks', route: 'bank:melaka', record: banks[0].title, image: 'foodbank.png',
  },
  medical: {
    label: 'Medical', source: 'JKN Melaka and Refugee Malaysia', method: 'Requests, Selenium and BeautifulSoup gather clinic details. Maps services enrich location and hours.',
    raw: { name: ' Melaka Community Health Centre ', hours: 'Mon–Fri 0800–1700', address: ' Melaka Tengah ' },
    clean: { name: clinics[0].title, category: 'Government', hours: clinics[0].hours, address: clinics[0].address },
    table: 'clinics_services', screen: 'Medical Service', route: 'clinic:gov', record: clinics[0].title, image: 'medical.png',
  },
  skills: {
    label: 'Courses', source: 'Harvard Online, Coursera and FMSDC', method: 'Separate collectors parse course listings. The physical course collector also cleans its CSV before import.',
    raw: { title: ' Introduction to Computer Science ', length: ' 12 weeks ', platform: 'Harvard Online' },
    clean: { title: courses[1].title, duration: courses[1].duration, platform: courses[1].provider, mode: 'Online' },
    table: 'skills_building', screen: 'Skill Building', route: 'course:online1', record: courses[1].title, image: 'computer_science.png',
  },
};
