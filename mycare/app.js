
import { profile, stories, banks, clinics, tracks, courses, seeds } from './data.js';
import { setupPipeline } from './pipeline.js';

const byId = id => document.getElementById(id);
const view = byId('app-view');
const artwork = import.meta.glob(
  ['./assets/*.png', '!./assets/background.png', '!./assets/launcher_icon.png'],
  { eager: true, query: '?inline', import: 'default' },
);
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
const icon = name => '<svg class="icon" aria-hidden="true"><use href="#' + name + '"></use></svg>';
const image = file => '<img src="' + artwork['./assets/' + file] + '" alt="">';
const btn = (label, action, value = '', cls = 'primary') =>
  '<button type="button" class="' + cls + '" data-action="' + action + '" data-value="' + escape(value) + '">' + label + '</button>';
const goButton = (label, target, cls) => btn(label, 'go', target, cls);
const iconButton = (name, label, action, value = '') =>
  '<button class="icon-button" type="button" aria-label="' + label + '" data-action="' + action + '" data-value="' + escape(value) + '">' + icon(name) + '</button>';
const nav = [['home', 'Home', 'Home'], ['news', 'News', 'Public'], ['support', 'Support Service', 'Support'], ['forum', 'Forum', 'Chat']];
const auth = ['login', 'signup', 'reset', 'verify'];
const headings = {
  food: 'Nearby Foodbanks', bank: 'Foodbank Details', medical: 'Medical Service',
  clinics: 'Medical Service', clinic: 'Clinic Details', skills: 'Skill Building',
  tracks: 'Categories', courses: 'Courses', course: 'Course Details', chat: 'MYCare AI Chatbot',
  story: 'News Details', post: 'Forum', add: 'Create a New Forum Post', profile: 'My Profile',
};
const fresh = () => ({
  user: { ...profile }, posts: structuredClone(seeds), favorite: new Set(), votes: {},
  news: '', query: '', region: 'All', status: 'All', chat: [],
  password: 'demo1234', pendingPassword: '', remember: false,
});
let state = fresh();
let stack = ['home'];
let menu = false;
let toastTimeout;
let filePreview = '';
let postLinks = [];

function navigate(target, replace = false) {
  menu = false;
  filePreview = '';
  if (replace) stack = [target];
  else if (stack.at(-1) !== target) stack.push(target);
  render(true);
}
function back() {
  filePreview = '';
  if (menu) menu = false;
  else if (stack.length > 1) stack.pop();
  else stack = ['home'];
  render(true);
}
function toast(message) {
  clearTimeout(toastTimeout);
  byId('toast').textContent = message;
  byId('toast').hidden = false;
  toastTimeout = setTimeout(() => { byId('toast').hidden = true; }, 3000);
}

function home() {
  const shortcuts = [
    ['Skill', 'Lightbulb', 'skills'], ['News', 'Article', 'news'],
    ['Support Service', 'SupportAgent', 'support'], ['Forum', 'Forum', 'forum'],
  ];
  return '<div class="content home">' +
    '<section class="welcome"><span class="avatar">' + avatar() + '</span><div><h1>Hello, ' + escape(state.user.name) + '!</h1><p>We’re excited to see you back! 🚀</p></div></section>' +
    '<h2>Skills Courses Highlights</h2><div class="carousel" tabindex="0" aria-label="Skills Courses Highlights">' +
    courses.slice(0, 4).map(course => goButton('<span class="course-picture">' + image(course.image) + '</span><span class="highlight-info"><strong>' +
      course.title + '</strong><span>' + course.provider + '</span><small>' + course.duration + ' · ' + course.level + '</small></span>', 'course:' + course.id, 'highlight')).join('') +
    '</div><h2 class="section-label">Navigate through our sections:</h2><div class="shortcuts">' +
    shortcuts.map(([title, symbol, route]) => goButton('<span>' + icon(symbol) + '</span>' + title, route, 'shortcut')).join('') +
    '</div><h2>News Highlight</h2><div class="carousel">' + stories.map(story =>
      goButton('<span class="story-thumb">' + image(story.image) + '</span><strong>' + story.title + '</strong>', 'story:' + story.id, 'story-small')).join('') +
    '</div><h2>Need Assistance?</h2><p>Chat with our friendly chatbot to get assistance and support!</p>' +
    goButton(image('icon_chatbot.png') + 'Go to Chatbot', 'chat', 'chat-cta') + '</div>';
}

function avatar() {
  return state.user.photo ? '<img src="' + escape(state.user.photo) + '" alt="Profile photo">' : image('myCareWhite.png');
}
function categoryCard(title, asset, route, color, description = '') {
  return goButton(image(asset) + '<strong>' + title + '</strong>' +
    (description ? '<span>' + description + '</span>' : '') + '<span class="explore">Explore</span>', route, 'category-card ' + color);
}
function support() {
  return '<div class="content"><h1>Support Services</h1><div class="list">' +
    categoryCard('Foodbank', 'foodbank.png', 'food', 'pale-blue', 'Find foodbanks near you') +
    categoryCard('Medical Service', 'medical.png', 'medical', 'pale-green', 'Explore nearby medical services') +
    categoryCard('Skill Building', 'skill.png', 'skills', 'pale-orange', 'Discover online and physical courses') + '</div></div>';
}
function newsCards() {
  const entries = stories.filter(story => (!state.news || story.category === state.news) &&
    (story.title + ' ' + story.text).toLowerCase().includes(state.query.toLowerCase().trim()));
  return entries.map(story => '<article class="card article"><div class="article-picture">' + image(story.image) +
    '</div><div class="card-body"><h2>' + story.title + '</h2><small>' + story.date + '</small><p>' + story.text +
    '</p>' + goButton('View More', 'story:' + story.id, 'link-button') + '</div></article>').join('') ||
    '<p class="empty">No news matches your search.</p>';
}
function news() {
  return '<div class="content"><h1>News</h1><label class="search">' + icon('Search') +
    '<input id="news-search" type="search" aria-label="Search news" placeholder="Search" value="' + escape(state.query) +
    '"></label><div class="chips">' + ['Education', 'Healthcare', 'Financial'].map(category =>
      '<button class="chip ' + category.toLowerCase() + '" data-action="news-filter" data-value="' + category +
      '" aria-pressed="' + (state.news === category) + '">' + category + '</button>').join('') +
    '</div><div id="news-results" class="list">' + newsCards() + '</div></div>';
}
function info(label, value) {
  return '<div class="info-row"><dt>' + label + '</dt><dd>' + escape(value) + '</dd></div>';
}
function locationLink(address) {
  return '<a class="primary" href="https://www.google.com/maps/search/?api=1&amp;query=' + encodeURIComponent(address) +
    '" target="_blank" rel="noopener">' + icon('LocationOn') + 'Open in Google Maps</a>';
}
function food() {
  const entries = banks.filter(bank => (state.region === 'All' || bank.region === state.region) &&
    (state.status === 'All' || bank.status === state.status));
  return '<div class="content"><p>Tap the red mark to view nearby foodbanks.</p>' +
    '<div class="sample-map" aria-label="Illustrative map with sample locations"><span>Sample map</span>' +
    entries.map(bank => '<button class="pin pin-' + bank.id + '" aria-label="' + bank.title + '" data-action="go" data-value="bank:' + bank.id + '">' + icon('LocationOn') + '</button>').join('') +
    '</div><label class="select-field">Select State:<select id="region">' + ['All', 'Johor', 'Melaka'].map(region =>
      '<option' + (region === state.region ? ' selected' : '') + '>' + region + '</option>').join('') + '</select></label>' +
    '<div class="chips">' + ['All', 'Available', 'Unavailable'].map(status => '<button class="chip" data-action="food-filter" data-value="' +
      status + '" aria-pressed="' + (state.status === status) + '">' + status + '</button>').join('') + '</div><div class="list">' +
    (entries.map(bank => listCard(bank.title, [bank.status, bank.distance], 'foodbank.png', 'bank:' + bank.id)).join('') ||
      '<p class="empty">No nearby foodbanks found.</p>') + '</div></div>';
}
function listCard(title, details, asset, target) {
  return goButton(image(asset) + '<span><strong>' + escape(title) + '</strong>' +
    details.map(value => '<small>' + escape(value) + '</small>').join('') + '</span>' + icon('ArrowForward'), target, 'card list-card');
}
function bankDetail(bank) {
  return '<div class="content"><div class="detail-picture">' + image('foodbank.png') + '</div><h1>' +
    bank.title + '</h1><dl class="card detail-data">' + info('Foodbank Location Name', bank.title) + info('Address', bank.address) +
    info('Type of Food Donated', bank.food) + info('Foodbank Status', bank.status) + info('Distance', bank.distance) +
    '</dl>' + locationLink(bank.address) + '</div>';
}
function medical() {
  return '<div class="content list">' + categoryCard('NGO', 'ngo_icon.png', 'clinics:NGO', 'pale-blue') +
    categoryCard('Government', 'government_icon.png', 'clinics:Government', 'pale-green') + '</div>';
}
function clinicList(type) {
  return '<div class="content"><h1>' + escape(type) + '</h1><h2>Services</h2><div class="list">' +
    clinics.filter(clinic => clinic.type === type).map(clinic =>
      listCard(clinic.title, [clinic.status, clinic.address, clinic.distance], 'medical.png', 'clinic:' + clinic.id)).join('') + '</div></div>';
}
function clinicDetail(clinic) {
  return '<div class="content"><div class="detail-picture">' + image('medical.png') + '</div><h1>' + clinic.title +
    '</h1><dl class="card detail-data">' + info('Contact', 'Demo listing') + info('Address', clinic.address) +
    info('Operation Hours', clinic.hours) + info('Service Description', clinic.services) + info('Distance', clinic.distance) +
    '</dl>' + locationLink(clinic.address) + '</div>';
}
function skills() {
  return '<div class="content list">' + categoryCard('Online Courses', 'onlineCourses.png', 'tracks:online', 'pale-blue') +
    categoryCard('Physical Courses', 'physicalCourses.png', 'tracks:physical', 'pale-green') + '</div>';
}
function courseCategories(mode) {
  return '<div class="content list">' + tracks[mode].map(([category, asset], index) =>
    categoryCard(category, asset, 'courses:' + mode + index, index % 2 ? 'pale-green' : 'pale-blue')).join('') + '</div>';
}
function courseList(course) {
  return '<div class="content"><h1>' + course.category + '</h1><h2>List of courses available</h2>' +
    listCard(course.title, ['Level: ' + course.level, 'Duration: ' + course.duration], course.image, 'course:' + course.id) + '</div>';
}
function courseDetail(course) {
  const saved = state.favorite.has(course.id);
  return '<div class="content"><div class="detail-picture">' + image(course.image) + '</div><h1>' + course.title + '</h1>' +
    '<div class="chips"><span class="chip">' + course.level + '</span><span class="chip">' + course.duration + '</span></div>' +
    '<dl class="card detail-data">' + info('Platform', course.provider) + info('Educator', course.provider) +
    info('Delivery Mode', course.mode === 'online' ? 'Online' : 'Physical') + info('Requirement', 'No prior experience required for this sample listing.') +
    '</dl><div class="actions"><a class="primary" href="' + course.url + '" target="_blank" rel="noopener">Enroll Now ' + icon('OpenInNew') +
    '</a><button class="outline" aria-pressed="' + saved + '" data-action="favorite" data-value="' + course.id + '">' + icon('Favorite') +
    (saved ? 'Saved' : 'Save') + '</button></div></div>';
}

function reactions(post, interactive = false) {
  const items = [[post.comments.length, 'Chat', 'Comments', ''], [post.likes + (state.votes[post.id] === 'up' ? 1 : 0), 'ThumbUp', 'Like', 'up'],
    [post.dislikes + (state.votes[post.id] === 'down' ? 1 : 0), 'ThumbDown', 'Dislike', 'down']];
  return '<div class="reactions">' + items.map(([count, glyph, label, vote]) => interactive && vote
    ? '<button data-action="vote" data-value="' + vote + '" aria-label="' + label + '" aria-pressed="' + (state.votes[post.id] === vote) + '">' + icon(glyph) + count + '</button>'
    : '<span aria-label="' + label + ' ' + count + '">' + icon(glyph) + count + '</span>').join('') + '</div>';
}
function forum() {
  return '<div class="content"><h1>Forum</h1><div class="list">' + state.posts.map(post =>
    '<article class="card forum-card">' + goButton('<strong>' + escape(post.title) + '</strong><small>Posted by ' +
      escape(post.author) + '</small><span>' + escape(post.text) + '</span>', 'post:' + post.id, 'post-link') +
    (post.photo ? '<img class="user-photo" src="' + escape(post.photo) + '" alt="Post attachment">' : '') +
    reactions(post) + '</article>').join('') + '</div></div>';
}
function postDetail(post) {
  return '<div class="content"><article class="card card-body"><h1>' + escape(post.title) + '</h1><small>Posted by ' +
    escape(post.author) + ' · ' + post.date + '</small><p class="user-copy">' + escape(post.text) + '</p>' +
    (post.photo ? '<img class="user-photo" src="' + escape(post.photo) + '" alt="Post attachment">' : '') +
    reactions(post, true) + (post.mine ? btn(icon('Delete') + 'Delete Post', 'delete', post.id, 'outline') : '') +
    '</article><h2>Comments</h2>' + (post.comments.map(comment => '<article class="comment"><strong>' + escape(comment.author) +
      '</strong><p class="user-copy">' + escape(comment.text) + '</p></article>').join('') || '<p>No Comment</p>') +
    '<form data-form="comment" class="composer"><input required maxlength="400" name="comment" aria-label="Write a comment" placeholder="Write a comment..."><button class="primary" aria-label="Send comment">' +
    icon('Send') + '</button></form></div>';
}
function field(label, name, value = '', type = 'text') {
  return '<label class="field">' + label + '<input name="' + name + '" type="' + type + '" value="' + escape(value) +
    '" maxlength="120" required autocomplete="off"></label>';
}
function choices(label, name, value, options) {
  return '<label class="field">' + label + '<select name="' + name + '">' + options.map(item =>
    '<option' + (value === item ? ' selected' : '') + '>' + item + '</option>').join('') + '</select></label>';
}
function profileFields(user) {
  return field('No IC', 'id', user.id) + field('Full Name', 'name', user.name) + field('Age', 'age', user.age, 'number') +
    field('Email', 'email', user.email, 'email') + field('No. Phone', 'phone', user.phone, 'tel') +
    field('Address', 'address', user.address) +
    choices('Position', 'position', user.position, ['Student', 'Employee', 'Self-employed', 'Unemployed', 'Other']) +
    choices('Gender', 'gender', user.gender, ['Prefer not to say', 'Male', 'Female']);
}
function photoField(label) {
  return '<label class="upload">' + icon('CameraAlt') + '<span>' + label + '</span><input type="file" accept="image/png,image/jpeg,image/webp,image/gif" name="photo"></label>' +
    '<img class="user-photo file-preview" alt="Selected photo" hidden>';
}
function addPost() {
  return '<form class="content form" data-form="post">' + photoField('Tap here to select a photo') +
    field('Title', 'title') + '<label class="field">Description<textarea required name="text" rows="6" maxlength="1500"></textarea></label>' +
    '<button class="primary">Submit</button></form>';
}
function profilePage() {
  return '<form class="content form" data-form="profile"><div class="profile-avatar avatar">' + avatar() + '</div>' +
    photoField('Change profile photo') + profileFields(state.user) + '<button class="primary">Save Profile</button></form>';
}
function authScreen(screen) {
  const fields = {
    login: field('No IC', 'id', state.remember ? state.user.id : profile.id) +
      field('Password', 'password', 'demo1234', 'password') +
      '<div class="auth-options"><label><input type="checkbox" name="remember"' +
      (state.remember ? ' checked' : '') + '> Remember Me</label>' +
      goButton('Forgot Password?', 'reset', 'link-button') + '</div>',
    signup: photoField('Upload Profile Picture') + profileFields(profile) + field('Password', 'password', 'demo1234', 'password') +
      field('Confirm Password', 'confirmation', 'demo1234', 'password'),
    reset: field('Email', 'email', profile.email, 'email') + field('New Password', 'password', 'demo1234', 'password'),
    verify: '<p>Use demo code <strong>123456</strong>.</p>' + field('Verification Code', 'code', '123456'),
  };
  const names = { login: 'Welcome back !', signup: 'Sign Up', reset: 'Reset Password', verify: 'Verification Code' };
  const submit = { login: 'Login', signup: 'Sign Up', reset: 'Send Code', verify: 'Confirm' };
  return '<div class="auth"><div class="auth-logo">' + image('myCareWhite.png') +
    '<strong>My Care</strong></div><form class="auth-card form" data-form="' + screen + '"><h1>' + names[screen] +
    '</h1><small>Demo account · Use sample details</small>' + fields[screen] + '<button class="primary">' + submit[screen] +
    '</button>' + (screen === 'login' ? goButton('Sign Up', 'signup', 'link-button') : goButton('Back to Login', 'login', 'link-button')) +
    '</form></div>';
}
function chat() {
  return '<div class="content chat"><div class="chat-intro">' + image('icon_chatbot.png') +
    '<p>Hi! Ask me about foodbanks, medical services, or courses. This demo uses preset replies.</p></div>' +
    '<div class="chips">' + [['Find a foodbank', 'food'], ['Find a clinic', 'clinic'], ['Find a course', 'course']].map(([label, question]) =>
      btn(label, 'prompt', question, 'chip')).join('') + '</div><div class="messages" aria-live="polite">' +
    state.chat.map(message => '<p class="message ' + (message.mine ? 'mine' : '') + '">' + escape(message.text) +
      '</p>' + (message.route ? goButton(message.label, message.route, 'link-button') : '')).join('') +
    '</div><form class="composer" data-form="chat"><input name="question" required maxlength="300" aria-label="Ask something" placeholder="Ask something...">' +
    '<button class="primary" aria-label="Send message">' + icon('Send') + '</button></form></div>';
}
function reply(question) {
  const prompts = [
    [/food|pantry|bank/i, 'Open Support Service and choose Foodbank. Filter by state or select a marker on the sample map.', 'food', 'Open Foodbank'],
    [/clinic|medical|health|doctor/i, 'Open Medical Service and choose NGO or Government to see sample listings and opening hours.', 'medical', 'Open Medical Service'],
    [/skill|course|learn|class/i, 'Skill Building has online and physical courses. Pick a category to see the sample listings.', 'skills', 'Open Skill Building'],
    [/news|aid|finance/i, 'Open News to search or filter the sample updates by category.', 'news', 'Open News'],
  ];
  const [, text, route, label] = prompts.find(([pattern]) => pattern.test(question)) ||
    [null, 'Try asking about a foodbank, clinic, course, or local news. You can also browse Support Services.', 'support', 'Open Support Services'];
  state.chat.push({ mine: true, text: question }, { text, route, label });
  render();
  view.scrollTop = view.scrollHeight;
  view.querySelector('input')?.focus();
}

function render(moveFocus = false) {
  const [screen, id] = stack.at(-1).split(':');
  const simple = nav.some(([route]) => route === screen) || screen === 'profile';
  const isAuth = auth.includes(screen);
  const course = courses.find(item => item.id === id);
  const renderers = {
    home, support, news, food, medical, skills, forum, chat,
    bank: () => bankDetail(banks.find(item => item.id === id)),
    clinics: () => clinicList(id), clinic: () => clinicDetail(clinics.find(item => item.id === id)),
    tracks: () => courseCategories(id), courses: () => courseList(course), course: () => courseDetail(course),
    story: () => {
      const story = stories.find(item => item.id === id);
      return '<article class="content"><div class="article-picture">' + image(story.image) + '</div><h1>' + story.title +
        '</h1><small>By MYCare Sample News · ' + story.date + '</small><p>' + story.text + '</p></article>';
    },
    post: () => postDetail(state.posts.find(item => item.id === id)), add: addPost, profile: profilePage,
  };
  byId('app-bar').hidden = isAuth;
  byId('app-bar').innerHTML = isAuth ? '' : (simple
    ? iconButton('Menu', menu ? 'Close menu' : 'Open menu', 'menu') + '<span>MyCare</span>'
    : iconButton('ArrowBack', 'Back', 'back') + '<span>' + headings[screen] + '</span>');
  byId('app-nav').hidden = !simple || menu;
  byId('app-nav').innerHTML = nav.map(([route, label, glyph]) =>
    '<button data-action="tab" data-value="' + route + '"' + (screen === route ? ' aria-current="page"' : '') + '>' +
      icon(glyph) + '<span>' + label + '</span></button>').join('');
  byId('app-action').innerHTML = menu ? '' : screen === 'forum'
    ? '<button class="fab add-fab" data-action="go" data-value="add" aria-label="Create a New Forum Post">' + icon('Add') + '</button>'
    : ['news', 'support', 'food', 'bank', 'medical', 'clinic', 'clinics', 'skills', 'story'].includes(screen)
      ? '<button class="fab" data-action="go" data-value="chat" aria-label="Open Chatbot">' + image('icon_chatbot.png') + '</button>' : '';
  view.innerHTML = menu
    ? '<div class="drawer"><div class="drawer-user"><span class="avatar">' + avatar() + '</span><strong>' + escape(state.user.name) + '</strong></div>' +
      goButton(icon('Home') + 'Homepage', 'home', 'drawer-link') +
      goButton(icon('Person') + 'My Profile', 'profile', 'drawer-link') +
      btn(icon('Logout') + 'Log Out', 'logout', '', 'drawer-link logout') + '</div>'
    : isAuth ? authScreen(screen) : renderers[screen]();
  view.closest('.screen').classList.toggle('has-nav', simple && !menu);
  if (moveFocus) {
    view.scrollTop = 0;
    view.focus({ preventScroll: true });
  }
}

document.querySelector('.screen').addEventListener('click', event => {
  const control = event.target.closest('[data-action]');
  if (!control) return;
  const { action, value } = control.dataset;
  const [, id] = stack.at(-1).split(':');
  switch (action) {
    case 'tab': navigate(value, true); break;
    case 'go': navigate(value); break;
    case 'back': back(); break;
    case 'menu': menu = !menu; render(true); break;
    case 'logout': navigate('login', true); break;
    case 'news-filter':
      state.news = state.news === value ? '' : value;
      render();
      view.querySelector('[data-value="' + value + '"]').focus();
      break;
    case 'food-filter':
      state.status = value;
      render();
      view.querySelector('[data-value="' + value + '"]').focus();
      break;
    case 'favorite':
      if (state.favorite.has(value)) state.favorite.delete(value);
      else state.favorite.add(value);
      control.setAttribute('aria-pressed', state.favorite.has(value));
      control.innerHTML = icon('Favorite') + (state.favorite.has(value) ? 'Saved' : 'Save');
      break;
    case 'vote':
      if (state.votes[id]) {
        toast('You can only like or dislike once.');
        break;
      }
      state.votes[id] = value;
      render();
      view.querySelector('[data-value="' + value + '"]').focus();
      break;
    case 'delete':
      if (confirm('Delete this demo post?')) {
        state.posts = state.posts.filter(post => post.id !== value);
        navigate('forum', true);
      }
      break;
    case 'prompt': reply(control.textContent); break;
  }
});
view.addEventListener('input', event => {
  if (event.target.id !== 'news-search') return;
  state.query = event.target.value;
  byId('news-results').innerHTML = newsCards();
});
view.addEventListener('change', event => {
  const input = event.target;
  if (input.id === 'region') {
    state.region = input.value;
    render();
    byId('region').focus();
  }
  if (input.name !== 'photo') return;
  const preview = input.closest('form').querySelector('.file-preview');
  const file = input.files[0];
  filePreview = '';
  preview.hidden = true;
  if (!file) return;
  if (!['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type) || file.size > 5_000_000) {
    input.value = '';
    toast('Choose a PNG, JPEG, WebP, or GIF under 5 MB.');
    return;
  }
  filePreview = URL.createObjectURL(file);
  postLinks.push(filePreview);
  preview.src = filePreview;
  preview.hidden = false;
});
view.addEventListener('submit', event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.target));
  const [, id] = stack.at(-1).split(':');
  const text = typeof data.text === 'string' ? data.text.trim() : '';
  switch (event.target.dataset.form) {
    case 'profile':
    case 'signup': {
      const signup = event.target.dataset.form === 'signup';
      if (signup && data.password !== data.confirmation) return toast('Passwords must match.');
      const values = Object.fromEntries(Object.keys(profile).map(key => [key, data[key].trim()]));
      if (!values.name) return toast('Enter a name.');
      state.user = { ...values, photo: filePreview || state.user.photo };
      filePreview = '';
      if (signup) {
        state.password = data.password;
        state.remember = true;
        navigate('login', true);
      }
      else render();
      toast(signup ? 'Demo signup complete.' : 'Profile updated successfully.');
      break;
    }
    case 'login':
      if (data.id.trim() !== state.user.id || data.password !== state.password) return toast('Check the sample No IC and password.');
      state.remember = Boolean(data.remember);
      navigate('home', true);
      break;
    case 'reset':
      if (data.email.trim().toLowerCase() !== state.user.email.toLowerCase()) return toast('Enter the email from My Profile.');
      state.pendingPassword = data.password;
      navigate('verify');
      toast('Sample verification code ready.');
      break;
    case 'verify':
      if (data.code !== '123456') return toast('Enter demo code 123456.');
      state.password = state.pendingPassword || state.password;
      state.pendingPassword = '';
      navigate('login', true);
      toast('Verification successful.');
      break;
    case 'post': {
      const title = data.title.trim();
      if (!title || !text) return toast('Title and Description cannot be empty.');
      const post = { id: 'local-' + Date.now(), title, text, author: state.user.name, date: 'This session',
        photo: filePreview, comments: [], likes: 0, dislikes: 0, mine: true };
      filePreview = '';
      state.posts.unshift(post);
      navigate('forum', true);
      navigate('post:' + post.id);
      toast('Post submitted successfully!');
      break;
    }
    case 'comment': {
      const comment = data.comment.trim();
      if (!comment) return toast('Comment cannot be empty.');
      state.posts.find(post => post.id === id).comments.push({ author: state.user.name, text: comment });
      render();
      view.scrollTop = view.scrollHeight;
      view.querySelector('[name="comment"]').focus();
      break;
    }
    case 'chat':
      if (data.question.trim()) reply(data.question.trim());
      break;
  }
});

byId('status-icons').innerHTML = icon('SignalCellularAlt') + icon('Wifi') + icon('BatteryFull');
byId('reset').innerHTML = icon('Refresh');
byId('reset').addEventListener('click', () => {
  postLinks.forEach(link => URL.revokeObjectURL(link));
  postLinks = [];
  filePreview = '';
  state = fresh();
  navigate('home', true);
  toast('Demo reset.');
});
setupPipeline({ icon, image, escape, onOpenRecord: route => {
  stack = ['home'];
  navigate(route);
} });
render();
