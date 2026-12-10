import { listSavedReadings, saveCloudReading, deleteCloudReading } from './supabase-client.js';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const artPaths = {
  hana: '<circle cx="80" cy="80" r="55"/><circle cx="80" cy="80" r="38" opacity=".4"/><path d="M80 13v18M80 129v18M13 80h18M129 80h18M33 33l12 12M115 115l12 12M33 127l12-12M115 45l12-12"/><path d="M49 61h62M49 76h26m10 0h26M49 91h62M49 106h26m10 0h26" stroke-width="4"/><circle cx="80" cy="80" r="69" opacity=".2"/>',
  li: '<circle cx="80" cy="80" r="58"/><circle cx="80" cy="80" r="46" opacity=".3"/><path d="M80 34a23 23 0 0 1 0 46 23 23 0 0 0 0 46 46 46 0 0 1 0-92Z" fill="currentColor" stroke="none"/><circle cx="80" cy="57" r="5" fill="var(--guide-tint)" stroke="none"/><circle cx="80" cy="103" r="5" fill="currentColor" stroke="none"/><path d="M80 7v13M80 140v13M7 80h13M140 80h13M28 28l9 9M123 123l9 9M28 132l9-9M123 37l9-9"/>',
  dev: '<circle cx="80" cy="80" r="31"/><circle cx="80" cy="80" r="19" opacity=".4"/><path d="M80 9v28M80 123v28M9 80h28M123 80h28M30 30l20 20M110 110l20 20M30 130l20-20M110 50l20-20M53 15l10 25M97 120l10 25M15 53l25 10M120 97l25 10M15 107l25-10M120 63l25-10M53 145l10-25M97 40l10-25"/><circle cx="80" cy="80" r="58" opacity=".2"/>',
  luna: '<ellipse cx="80" cy="80" rx="66" ry="28" transform="rotate(-35 80 80)" opacity=".6"/><ellipse cx="80" cy="80" rx="47" ry="66" transform="rotate(25 80 80)" opacity=".3"/><path d="M80 27l13 39 40 14-40 14-13 39-13-39-40-14 40-14Z"/><path d="M80 55l6 19 19 6-19 6-6 19-6-19-19-6 19-6Z" fill="currentColor" stroke="none"/><circle cx="129" cy="42" r="5" fill="currentColor" stroke="none"/><circle cx="31" cy="120" r="3" fill="currentColor" stroke="none"/>',
  rowan: '<rect x="35" y="14" width="90" height="132" rx="42"/><rect x="45" y="24" width="70" height="112" rx="34" opacity=".3"/><path d="M88 45a30 30 0 1 0 22 48 30 30 0 0 1-22-48Z" fill="currentColor" stroke="none"/><path d="M99 48v14m-7-7h14M61 108v12m-6-6h12M80 123v9"/><circle cx="66" cy="53" r="2" fill="currentColor" stroke="none"/>'
};

const guides = [
  { id:'hana', name:'Hana', country:'South Korea', city:'Seoul', method:'Saju', title:'The Saju reader', tint:'#e1e7d0', ink:'#536443', line:'The seasons within your story.', voice:'Quietly perceptive. Grounded in balance.', intro:'Hana takes inspiration from Saju, the Korean tradition of reading the interplay of birth year, month, day, and hour. Her questions center on balance: what gives you energy, what asks too much of you, and what season you are moving into.', methodNote:'A complete Saju chart requires birth time and calendar calculations. This preview offers a Saju-inspired perspective, not a calculated Four Pillars chart.' },
  { id:'li', name:'Li', country:'China', city:'Beijing', method:'BaZi', title:'The BaZi scholar', tint:'#eadccf', ink:'#8a654e', line:'Find your own natural rhythm.', voice:'Thoughtful. Strategic. Patient with timing.', intro:'Li is inspired by BaZi, the Chinese Four Pillars tradition. He looks at the relationship between character, circumstances, and timing, inviting you to work with your tendencies rather than against them.', methodNote:'A complete BaZi reading needs a birth hour, location, and a correctly calculated chart. No exact elements, Day Master, or luck cycles are claimed in this preview.' },
  { id:'dev', name:'Dev', country:'India', city:'Jaipur', method:'Vedic astrology', title:'The Vedic observer', tint:'#eadfb5', ink:'#8d753c', line:'A wider view of your journey.', voice:'Contemplative. Curious about purpose.', intro:'Dev draws inspiration from Jyotisha, often called Vedic astrology. His perspective asks what a recurring experience might be teaching you, and how a small daily practice can make your intentions more tangible.', methodNote:'Birth time, birthplace, and astronomical calculations are needed for a Vedic chart. This is a reflective preview, not a computed chart, ascendant, nakshatra, or dasha reading.' },
  { id:'luna', name:'Luna', country:'United States', city:'New York', method:'Western astrology', title:'The star reader', tint:'#dadff0', ink:'#647493', line:'Make space for every side of you.', voice:'Warm. Direct. A little rebellious.', intro:'Luna is inspired by modern Western astrology. She uses its language as a starting point for exploring identity, connection, and the parts of yourself that are ready to take up more room.', methodNote:'The preview uses only a conventional date-based sun-sign label. Cusp dates can vary by year and time; a complete natal chart needs birth time, place, and an ephemeris.' },
  { id:'rowan', name:'Rowan', country:'United Kingdom', city:'London', method:'Tarot', title:'The tarot storyteller', tint:'#e5d9e7', ink:'#816585', line:'A different question opens a door.', voice:'Imaginative. Honest. Open to possibility.', intro:'Rowan draws on the storytelling tradition of contemporary British tarot practice. Rather than promising what must happen, she uses symbols to ask a more useful question about what you could choose next.', methodNote:'This preview does not perform a live or random tarot draw. Its sample interpretations are authored reflections. Tarot is not unique to one country; this guide represents a contemporary British lens.' }
];

const countryMeta = {
  hana:{flag:'kr',image:'korea',shortCountry:'Korea',fortuneLabel:'Saju fortune'},
  li:{flag:'cn',image:'china',shortCountry:'China',fortuneLabel:'BaZi fortune'},
  dev:{flag:'in',image:'india',shortCountry:'India',fortuneLabel:'Vedic astrology'},
  luna:{flag:'us',image:'usa',shortCountry:'USA',fortuneLabel:'Western astrology'},
  rowan:{flag:'gb',image:'uk',shortCountry:'UK',fortuneLabel:'Tarot cards'}
};
guides.forEach((guide) => Object.assign(guide,countryMeta[guide.id]));

const perspectives = {
  growth: {
    hana:{ quote:'You don’t need to bloom all at once.', short:'Your quieter instincts deserve as much room as your ambition. Progress can look like finding a rhythm you can actually sustain.', detail:'You may recognize the feeling of trying to be in every season at once: planting, growing, and harvesting before you have had time to rest. Try giving one part of your life a little more space instead of asking every part to move faster.', steps:['Notice what leaves you feeling replenished rather than simply productive.','Choose one commitment to nurture for the next seven days.','Leave a little unplanned space in the week.'], question:'What would growth look like if you didn’t have to prove it to anyone?' },
    li:{ quote:'A good next step beats a perfect plan.', short:'Clarity often follows movement. Begin with something small enough to do today and meaningful enough to repeat.', detail:'A pattern becomes easier to understand when you give it something concrete to respond to. Rather than making a complete plan for a future version of yourself, run a small experiment with the life you have now.', steps:['Name the decision that keeps circling back.','Turn it into a reversible experiment.','Review what actually happened, not what you hoped would happen.'], question:'What can you test before you decide?' },
    dev:{ quote:'The lesson may be in what keeps returning.', short:'A recurring thought is worth listening to, but it is not a command. Meet it with curiosity before choosing your response.', detail:'Sometimes the same question appears in several different disguises. Reflection can help separate a familiar fear from a genuine intention. A short practice, done consistently, may give that intention a clearer shape.', steps:['Write down one question you have been avoiding.','Spend five quiet minutes with it before reaching for an answer.','Choose a daily action that reflects the person you want to become.'], question:'Which repeated experience is asking for a different response?' },
    luna:{ quote:'You’re allowed to outgrow your old introduction.', short:'The person people expect is not the only person you can be. Let a new interest or a different way of speaking have a little daylight.', detail:'You do not need to abandon your history to make room for something new. Consider which parts of your identity still feel chosen, and which ones you are carrying because they have become familiar to everyone else.', steps:['Try describing yourself without your job title.','Make room for an interest you do not need to be good at yet.','Tell someone you trust what has changed for you.'], question:'What part of you is ready to become more visible?' },
    rowan:{ quote:'An open door still asks you to walk through it.', short:'Possibility is lovely, but it becomes real through a choice. Pick the next door with curiosity, not a guarantee.', detail:'Think of the next chapter as a page with a few lines already written, rather than a completely blank book. You have enough to begin. You do not need to know the ending to write one honest sentence.', steps:['List three possibilities without ranking them.','Choose the one that creates a useful question.','Take one action that makes it a little less hypothetical.'], question:'What would you try if certainty were not the entry fee?' }
  },
  work: {
    hana:{ quote:'Build a rhythm, not just a reputation.', short:'Doing good work and having energy left to live are compatible goals. Your pace deserves a place in the plan.', detail:'Look for the working conditions that let your strengths appear naturally. A schedule that depends on your best day every day is not a reliable foundation. Make the next improvement about how you work, as much as what you produce.', steps:['Identify your most reliable hour of focused energy.','Protect one small block of that time this week.','Choose a definition of enough before beginning.'], question:'Which part of your work feels sustainable, and which part only looks impressive?' },
    li:{ quote:'Let the experiment do some of the thinking.', short:'A small version of your idea can teach you more than another week of refining it in private.', detail:'You can respect an ambition without committing every resource to it immediately. Test the riskiest assumption first, and let an actual response help shape the next version.', steps:['Find the assumption your plan depends on most.','Design the smallest useful way to test it.','Decide what evidence would change your mind.'], question:'What could you learn before you commit more?' },
    dev:{ quote:'Purpose can be practiced in small things.', short:'Meaning is not always a dramatic career change. Sometimes it is a more intentional way of doing the work already in front of you.', detail:'Look at the moments when you feel useful rather than merely busy. They may offer a more practical clue to purpose than an ideal job description. Follow one of those moments a little further.', steps:['Notice which problems you enjoy helping with.','Ask what your current work makes possible for someone else.','Make one routine task more aligned with that answer.'], question:'When does your work feel like a contribution?' },
    luna:{ quote:'Your voice belongs in the room, too.', short:'You do not need a more impressive version of yourself to offer a useful idea. Start with the insight you already have.', detail:'Confidence can come after participation. Try making your next contribution specific and grounded: a question, an observation, or a clear proposal. You can be visible without pretending to have every answer.', steps:['Write the idea in one plain sentence.','Share it with someone who can respond usefully.','Ask for a concrete next step rather than general approval.'], question:'What have you been waiting for permission to say?' },
    rowan:{ quote:'A detour can still be a direction.', short:'An unexpected option does not have to fit your old plan to be worth exploring. Give it a small, sensible trial.', detail:'A career story often looks more coherent in hindsight than it feels while you are living it. You can explore an unfamiliar path without declaring it your final destination.', steps:['Describe the unexpected option without judging it.','Find someone who knows that path from experience.','Choose one low-commitment way to explore it.'], question:'Which possibility have you dismissed because it did not fit the original story?' }
  },
  love: {
    hana:{ quote:'Connection needs room to breathe.', short:'Closeness grows more comfortably when both people can keep a little of their own rhythm.', detail:'Notice the difference between making space for someone and making yourself smaller. A relationship can hold warmth, independence, and honest boundaries at the same time.', steps:['Name one need without apologizing for having it.','Ask someone close to you what helps them feel at ease.','Make a small ritual of attention that you can both enjoy.'], question:'Where would a little more space create a little more warmth?' },
    li:{ quote:'Read the pattern, not just the moment.', short:'A single message rarely tells the whole story. Look for consistency, curiosity, and how you feel over time.', detail:'When a connection feels uncertain, it can help to look at what is repeated rather than what is most intense. Clear questions and consistent actions give you more to work with than speculation.', steps:['Separate what you know from what you are guessing.','Ask one question that replaces an assumption.','Notice whether words and actions move in the same direction.'], question:'What does this connection show you consistently?' },
    dev:{ quote:'Listen for understanding, not your reply.', short:'A moment of genuine attention can change the tone of a conversation more than finding the perfect thing to say.', detail:'Try meeting the person in front of you without asking them to resolve an old story. You can honor your experiences while making space to learn something new about theirs.', steps:['Ask a question you do not already know the answer to.','Reflect back what you heard before adding your view.','Notice which response comes from the present rather than the past.'], question:'What might become clearer if you stayed curious a little longer?' },
    luna:{ quote:'Being understood starts with being a little more you.', short:'The right words do not have to be polished. Honest ones give a connection something real to meet.', detail:'There can be a difference between being easy to like and being known. Let one small preference, feeling, or hope become visible instead of adjusting it before someone has the chance to hear it.', steps:['Share a preference you usually keep to yourself.','Speak from your experience rather than guessing another person’s motives.','Notice who makes honesty feel welcome.'], question:'What would you say if being honest mattered more than sounding effortless?' },
    rowan:{ quote:'The next chapter is a conversation, not a clue.', short:'You do not have to decode every feeling from a distance. Sometimes the most revealing move is a kind, direct question.', detail:'A connection is not a puzzle with one hidden correct answer. You are allowed to ask how someone feels, express how you feel, and decide what to do with the answer.', steps:['Write the question you actually want to ask.','Remove the parts designed to hide what matters to you.','Choose a calm moment to ask it with kindness.'], question:'Which honest question would save you a week of guessing?' }
  }
};

const consensus = {
  growth:{ title:'Make room for the person you’re becoming.', copy:'The perspectives differ on timing, but share a useful invitation: choose one small, honest action instead of waiting for a complete picture.' },
  work:{ title:'A little movement can create a lot of clarity.', copy:'A sustainable rhythm, a small experiment, and a clearer voice can coexist. You do not have to decide your whole future to take the next useful step.' },
  love:{ title:'Clarity grows where curiosity feels safe.', copy:'The common thread is simple: make room for your own needs, ask rather than assume, and look for a connection that welcomes honesty.' }
};

let currentReading = null;
let currentTopic = 'growth';
let pickedGuide = null;
let returnFocus = null;
let readingTimer;
let toastTimer;
let savedReadings = [];
let readingRevision = 0;
let savedRevision = -1;
let saveInFlight = false;

function readingPerspective(guideId) {
  const fallback = perspectives[currentTopic][guideId];
  const stored = currentReading?.snapshot?.topic === currentTopic ? currentReading.snapshot.perspectives?.[guideId] : null;
  const source = stored || fallback;
  const safe = {};
  for (const key of ['quote', 'short', 'detail', 'question']) safe[key] = escapeHtml(typeof source[key] === 'string' ? source[key] : fallback[key]);
  safe.steps = (Array.isArray(source.steps) ? source.steps.filter(step => typeof step === 'string') : fallback.steps).map(escapeHtml);
  return safe;
}
function updateSaveButton() {
  const saved = savedRevision === readingRevision;
  $('#save-reading').disabled = saveInFlight || saved;
  $('#save-reading').textContent = saveInFlight ? 'Saving…' : saved ? 'Saved ✓' : currentReading?.cloudSaved ? 'Save changes ↗' : 'Save my reading ↗';
}
function markReadingChanged() {
  readingRevision++;
  updateSaveButton();
  $('#save-status').textContent = currentReading?.cloudSaved ? 'You have unsaved changes.' : 'Save your name, birthday and this preview privately. No sign-up needed.';
}
function renderSavedReadings() {
  $('#saved-section').hidden = savedReadings.length === 0;
  const topicNames = {growth:'Personal growth',work:'Work & purpose',love:'Love & connection'};
  $('#saved-list').innerHTML = savedReadings.map(row => '<article class="saved-item"><button type="button" data-open-saved="' + escapeHtml(row.id) + '"><strong>' + escapeHtml(row.name) + '</strong><span>' + topicNames[row.topic] + ' · ' + new Intl.DateTimeFormat('en',{month:'short',day:'numeric'}).format(new Date(row.updated_at)) + '</span><span class="saved-open" aria-hidden="true">↗</span></button><button type="button" class="delete-saved" data-delete-saved="' + escapeHtml(row.id) + '" aria-label="Delete saved reading for ' + escapeHtml(row.name) + '">×</button></article>').join('');
}
async function refreshSavedReadings() {
  savedReadings = await listSavedReadings();
  renderSavedReadings();
}
function showSavedReadingsError() {
  $('#saved-section').hidden = false;
  $('#saved-list').innerHTML = '<p class="saved-error">Your saved readings could not load. <button type="button" data-retry-saved>Try again</button></p>';
}
function showCurrentReading() {
  $('#reading-name').textContent = currentReading.name;
  $('#reading-date').textContent = new Intl.DateTimeFormat('en',{day:'numeric',month:'long',year:'numeric'}).format(new Date(currentReading.birthday + 'T12:00:00'));
  renderReadingCards();
  $('#reading').hidden = false;
  $('#reading-loading').hidden = true;
  $('#reading-content').hidden = false;
  $('#gather-button').disabled = false;
  $('#gather-button').firstElementChild.textContent = 'See my fortunes';
  updateSaveButton();
  $('#reading-title').setAttribute('tabindex','-1');
  $('#reading-title').focus({preventScroll:true});
}
async function saveCurrentReading() {
  if (!currentReading || saveInFlight || savedRevision === readingRevision) return;
  const reading = currentReading;
  const revision = readingRevision;
  const snapshot = reading.snapshot?.topic === currentTopic ? reading.snapshot : {version:1,mode:'preview',topic:currentTopic,perspectives:perspectives[currentTopic]};
  const payload = {id:reading.id,name:reading.name,birthday:reading.birthday,topic:currentTopic,picked_guide:pickedGuide,snapshot};
  saveInFlight = true;
  updateSaveButton();
  try {
    await saveCloudReading(payload, Boolean(reading.cloudSaved));
    reading.cloudSaved = true;
    if (currentReading === reading) {
      savedRevision = revision;
      $('#save-status').textContent = readingRevision === revision ? 'Saved privately. Open it again from Your saved readings on this browser.' : 'Saved. Your latest changes still need saving.';
    }
    showToast('Your reading is saved.');
    await refreshSavedReadings().catch(showSavedReadingsError);
  } catch {
    if (currentReading === reading) $('#save-status').textContent = 'Couldn’t save your reading. Please try again.';
    showToast('Couldn’t save. Please try again.');
  } finally {
    saveInFlight = false;
    updateSaveButton();
  }
}
function restoreSavedReading(row) {
  clearTimeout(readingTimer);
  currentReading = {id:row.id,name:row.name,birthday:row.birthday,snapshot:row.snapshot,cloudSaved:true};
  currentTopic = row.topic;
  pickedGuide = row.picked_guide;
  readingRevision++;
  savedRevision = readingRevision;
  $('#person-name').value = row.name;
  $('#birth-date').value = row.birthday;
  $$('[data-topic]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.topic === currentTopic)));
  $('#save-status').textContent = 'Saved privately. Only this browser can open this reading.';
  showCurrentReading();
  scrollToElement($('#reading'));
}

function art(guide, extraClass = '') {
  return '<svg class="' + extraClass + '" viewBox="0 0 160 160" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">' + artPaths[guide.id] + '</svg>';
}
function guideStyle(guide) { return '--guide-tint:' + guide.tint + ';--guide-ink:' + guide.ink; }
function showToast(message) {
  clearTimeout(toastTimer);
  $('#toast').textContent = message;
  $('#toast').hidden = false;
  toastTimer = setTimeout(() => { $('#toast').hidden = true; }, 2600);
}
function scrollToElement(element) {
  element.scrollIntoView({behavior:reducedMotion.matches ? 'instant' : 'smooth',block:'start'});
}
function conventionalSunSign(birthday) {
  const [, month, day] = birthday.split('-').map(Number);
  const bounds = [[1,20,'Aquarius'],[2,19,'Pisces'],[3,21,'Aries'],[4,20,'Taurus'],[5,21,'Gemini'],[6,21,'Cancer'],[7,23,'Leo'],[8,23,'Virgo'],[9,23,'Libra'],[10,23,'Scorpio'],[11,22,'Sagittarius'],[12,22,'Capricorn']];
  const current = bounds[month - 1];
  return day >= current[1] ? current[2] : bounds[(month + 10) % 12][2];
}
function countryFlag(guide, className = 'country-flag') {
  return '<img class="' + className + '" src="/assets/flags/' + guide.flag + '.svg" alt="Flag of ' + guide.country + '" width="96" height="72" />';
}
function fortunePhoto(guide, lazy = false) {
  return '<img class="fortune-photo" src="/assets/fortune/' + guide.image + '.jpg" alt="' + guide.method + ' fortune-reading still life" width="800" height="600" ' + (lazy ? 'loading="lazy" ' : 'fetchpriority="high" ') + 'decoding="async" />';
}
function renderCountryDeck() {
  $('#country-deck').innerHTML = guides.map((guide,index) =>
    '<button class="country-tile" type="button" data-guide="' + guide.id + '" style="' + guideStyle(guide) + '" aria-label="Explore ' + guide.country + ' — ' + guide.method + '">' +
    '<span class="country-picture">' + fortunePhoto(guide) + countryFlag(guide) + '<span class="country-tile-number">0' + (index + 1) + '</span></span>' +
    '<span class="country-info"><span class="country-name-row">' + guide.country + '<span aria-hidden="true">↗</span></span><span class="country-method">' + guide.fortuneLabel + '</span></span></button>'
  ).join('');
}
function renderGuides() {
  $('#guide-grid').innerHTML = guides.map((guide, index) =>
    '<button class="guide-card" type="button" data-guide="' + guide.id + '" style="' + guideStyle(guide) + '" aria-label="Meet the ' + guide.method + ' guide from ' + guide.country + '">' +
    '<span class="guide-art guide-art-photo">' + fortunePhoto(guide,true) + countryFlag(guide) + '<span class="art-number">0' + (index + 1) + '</span></span>' +
    '<span class="guide-meta"><strong>' + guide.country + '</strong><span>' + guide.name + '</span></span><span class="guide-title">' + guide.method + '</span><span class="guide-line">' + guide.line + '</span><span class="guide-link">Explore this country <span aria-hidden="true">↗</span></span></button>'
  ).join('');
}
function renderReadingCards() {
  $('#reading-cards').innerHTML = guides.map((guide) => {
    const view = readingPerspective(guide.id);
    const picked = pickedGuide === guide.id;
    return '<article class="reading-card' + (picked ? ' is-picked' : '') + '" style="' + guideStyle(guide) + '">' +
      '<div class="reading-card-top">' + countryFlag(guide,'reading-country-flag') + '<button class="pick-button" type="button" data-pick="' + guide.id + '" aria-label="' + (picked ? 'Unpick ' : 'Pick ') + guide.country + '’s perspective" aria-pressed="' + picked + '">' + (picked ? '★' : '☆') + '</button></div>' +
      '<div class="reading-card-body"><span class="reader-country">' + guide.name + '’S TAKE</span><h3>' + guide.country + '</h3><span class="reader-method">' + guide.method + (picked ? ' · Your pick' : '') + '</span><blockquote>“' + view.quote + '”</blockquote><p>' + view.short + '</p><button class="perspective-button" type="button" data-perspective="' + guide.id + '">Read full fortune <span aria-hidden="true">↗</span></button></div></article>';
  }).join('');
  $('#consensus-title').textContent = consensus[currentTopic].title;
  $('#consensus-copy').textContent = consensus[currentTopic].copy;
  const turns = currentTopic === 'work'
    ? [{id:'li',line:'A small experiment will tell us more than waiting for the ideal moment.'},{id:'hana',line:'I agree with starting small. I would protect the rhythm that makes starting again possible.'},{id:'luna',line:'And I would make sure the experiment includes saying what you actually want.'}]
    : currentTopic === 'love'
      ? [{id:'rowan',line:'I would begin with the question you keep rehearsing but never ask.'},{id:'li',line:'Yes, and I would listen to the answer alongside the pattern of their actions.'},{id:'dev',line:'Perhaps the first question is whether we are listening to understand, or to be reassured.'}]
      : [{id:'hana',line:'I see an invitation to slow down enough to find a more sustainable rhythm.'},{id:'li',line:'I would add a small experiment. Clarity may arrive after the first step.'},{id:'rowan',line:'Maybe the two fit together: a gentler pace, with one brave little move.'}];
  $('#conversation').innerHTML = turns.map((turn) => {
    const guide = guides.find((item) => item.id === turn.id);
    return '<div class="conversation-turn" style="' + guideStyle(guide) + '"><span class="turn-initial" aria-hidden="true">' + guide.name[0] + '</span><p><strong>' + guide.name + ' · ' + guide.method + '</strong>' + turn.line + '</p></div>';
  }).join('');
}

function openDialog(guideId, reading = false) {
  const guide = guides.find((item) => item.id === guideId);
  if (!guide) return;
  returnFocus = document.activeElement;
  const view = readingPerspective(guideId);
  const name = currentReading ? escapeHtml(currentReading.name) : '';
  const intro = reading
    ? '<div class="eyebrow dark-eyebrow">PREVIEW PERSPECTIVE · ' + currentTopic.toUpperCase() + '</div><h2 id="dialog-title">' + guide.shortCountry + '’s fortune.</h2><p class="dialog-subtitle">' + guide.method + ' · ' + guide.country + ' · For ' + name + '</p><blockquote class="dialog-quote">“' + view.quote + '”</blockquote><p>' + view.detail + '</p>' + (guide.id === 'luna' ? '<p class="dialog-method-note">A conventional date-only label for this birthday is <strong>' + conventionalSunSign(currentReading.birthday) + '</strong>. This is a simple calendar label, not a verified natal chart or a source of the sample text.</p>' : '') + '<h3>A small way to begin</h3><ul>' + view.steps.map((step) => '<li>' + step + '</li>').join('') + '</ul><h3>A question to keep</h3><p>' + view.question + '</p><p class="dialog-method-note">' + guide.methodNote + '</p><button class="dialog-action" type="button" data-save="' + guide.id + '">This perspective resonates <span aria-hidden="true">☆</span></button>'
    : '<div class="eyebrow dark-eyebrow">' + guide.city.toUpperCase() + ' · ' + guide.country.toUpperCase() + '</div><h2 id="dialog-title">' + guide.country + '.</h2><p class="dialog-subtitle">' + guide.title + ' · A fictional cultural guide</p><blockquote class="dialog-quote">' + guide.line + '</blockquote><p>' + guide.intro + '</p><h3>A voice you’ll recognize</h3><p>' + guide.voice + '</p><p class="dialog-method-note">' + guide.methodNote + '</p><button class="dialog-action" type="button" data-start>Meet my whole council <span aria-hidden="true">↗</span></button>';
  $('#dialog-content').innerHTML = '<div class="dialog-banner dialog-country-banner" style="' + guideStyle(guide) + '">' + fortunePhoto(guide) + countryFlag(guide) + '</div><div class="dialog-body">' + intro + '</div>';
  $('#perspective-dialog').showModal();
  document.body.style.overflow = 'hidden';
}
function closeDialog() {
  $('#perspective-dialog').close();
}
function gatherReading(event) {
  event?.preventDefault();
  if (!$('#birth-form').reportValidity()) return;
  const name = $('#person-name').value.trim();
  if (!name) { $('#person-name').setCustomValidity('Please tell us what to call you.'); $('#person-name').reportValidity(); return; }
  const birthday = $('#birth-date').value;
  const birth = new Date(birthday + 'T12:00:00');
  if (Number.isNaN(birth.valueOf()) || birth > new Date()) { $('#birth-date').setCustomValidity('Please choose a birthday that is not in the future.'); $('#birth-date').reportValidity(); return; }
  clearTimeout(readingTimer);
  currentReading = {id:crypto.randomUUID(),name,birthday};
  pickedGuide = null;
  markReadingChanged();
  $('#reading').hidden = false;
  $('#reading-content').hidden = true;
  $('#reading-loading').hidden = false;
  $('#gather-button').disabled = true;
  $('#gather-button').firstElementChild.textContent = 'Preparing your preview…';
  scrollToElement($('#reading'));
  readingTimer = setTimeout(() => {
    showCurrentReading();
  }, reducedMotion.matches ? 80 : 1000);
}

renderCountryDeck();
renderGuides();
const today = new Date();
$('#birth-date').max = [today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');
$('#birth-form').addEventListener('submit',gatherReading);
$('#save-reading').addEventListener('click',saveCurrentReading);
refreshSavedReadings().catch(showSavedReadingsError);
$('#person-name').addEventListener('input',() => $('#person-name').setCustomValidity(''));
$('#birth-date').addEventListener('input',() => $('#birth-date').setCustomValidity(''));
$('#sample-button').addEventListener('click',() => { $('#person-name').value = 'Alex'; $('#birth-date').value = '1996-10-12'; $('#person-name').setCustomValidity(''); $('#birth-date').setCustomValidity(''); gatherReading(); });
$('#edit-reading').addEventListener('click',() => { scrollToElement($('#birth-form')); $('#person-name').focus({preventScroll:true}); });
$('#dialog-close').addEventListener('click',closeDialog);
$('#perspective-dialog').addEventListener('close',() => { document.body.style.overflow = ''; if (returnFocus?.isConnected) returnFocus.focus({preventScroll:true}); });
$('#perspective-dialog').addEventListener('click',(event) => {
  if (event.target !== $('#perspective-dialog')) return;
  const bounds = event.target.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeDialog();
});
document.addEventListener('click',(event) => {
  const savedButton = event.target.closest('[data-open-saved]');
  if (savedButton) {
    const row = savedReadings.find(item => item.id === savedButton.dataset.openSaved);
    if (row) restoreSavedReading(row);
    return;
  }
  const deleteButton = event.target.closest('[data-delete-saved]');
  if (deleteButton) {
    const id = deleteButton.dataset.deleteSaved;
    deleteButton.disabled = true;
    deleteCloudReading(id).then(() => {
      savedReadings = savedReadings.filter(row => row.id !== id);
      renderSavedReadings();
      if (currentReading?.id === id) { currentReading.cloudSaved = false; markReadingChanged(); }
      showToast('Saved reading deleted.');
    }).catch(() => { deleteButton.disabled = false; showToast('Couldn’t delete. Please try again.'); });
    return;
  }
  if (event.target.closest('[data-retry-saved]')) { refreshSavedReadings().catch(showSavedReadingsError); return; }
  const guideButton = event.target.closest('[data-guide]');
  if (guideButton) { openDialog(guideButton.dataset.guide); return; }
  const perspectiveButton = event.target.closest('[data-perspective]');
  if (perspectiveButton && currentReading) { openDialog(perspectiveButton.dataset.perspective,true); return; }
  const pickButton = event.target.closest('[data-pick]');
  if (pickButton) {
    const guideId = pickButton.dataset.pick;
    pickedGuide = pickedGuide === guideId ? null : guideId;
    markReadingChanged();
    renderReadingCards();
    const nextButton = $('[data-pick="' + guideId + '"]');
    nextButton?.focus({preventScroll:true});
    showToast(pickedGuide ? 'Perspective picked. Save your reading to keep it.' : 'You can follow a different perspective.');
    return;
  }
  const topicButton = event.target.closest('[data-topic]');
  if (topicButton) {
    if (currentTopic === topicButton.dataset.topic) return;
    currentTopic = topicButton.dataset.topic;
    markReadingChanged();
    $$('[data-topic]').forEach((button) => button.setAttribute('aria-pressed',String(button === topicButton)));
    if (currentReading) renderReadingCards();
    return;
  }
  const startButton = event.target.closest('[data-start]');
  if (startButton) { closeDialog(); requestAnimationFrame(() => { scrollToElement($('#birth-form')); $('#person-name').focus({preventScroll:true}); }); return; }
  const saveButton = event.target.closest('[data-save]');
  if (saveButton) {
    pickedGuide = saveButton.dataset.save;
    markReadingChanged();
    renderReadingCards();
    closeDialog();
    showToast('Perspective picked. Keep what speaks to you.');
    $('[data-pick="' + pickedGuide + '"]')?.focus({preventScroll:true});
  }
});

const stage = $('.hero-glow');
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reducedMotion.matches) {
  // Independently implemented from the observed monopo 0.1 interpolation pattern.
  // See docs/reference-evidence.md; none of the third-party bundle is shipped.
  let pointerFrame = 0;
  const pointer = {x:0,y:0,targetX:0,targetY:0};
  const hero = $('.hero');
  const field = $('.hero-glow');
  const followPointer = () => {
    pointer.x += (pointer.targetX - pointer.x) * 0.1;
    pointer.y += (pointer.targetY - pointer.y) * 0.1;
    stage.style.setProperty('--pointer-x',pointer.x.toFixed(2) + 'px');
    stage.style.setProperty('--pointer-y',pointer.y.toFixed(2) + 'px');
    field.style.setProperty('--field-x',(-pointer.x * 2).toFixed(2) + 'px');
    field.style.setProperty('--field-y',(-pointer.y * 2).toFixed(2) + 'px');
    if (Math.abs(pointer.targetX - pointer.x) + Math.abs(pointer.targetY - pointer.y) > 0.02) {
      pointerFrame = requestAnimationFrame(followPointer);
    } else {
      pointerFrame = 0;
    }
  };
  $('.hero').addEventListener('pointermove',(event) => {
    const rect = hero.getBoundingClientRect();
    pointer.targetX = ((event.clientX - rect.left) / rect.width - .5) * 10;
    pointer.targetY = ((event.clientY - rect.top) / rect.height - .5) * 8;
    if (!pointerFrame) pointerFrame = requestAnimationFrame(followPointer);
  });
  $('.hero').addEventListener('pointerleave',() => {
    pointer.targetX = 0;
    pointer.targetY = 0;
    if (!pointerFrame) pointerFrame = requestAnimationFrame(followPointer);
  });
}
