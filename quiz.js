const params = new URLSearchParams(location.search);
const requestedCategory = params.get('cat');
const guided = !params.has('cat');
const progressKey = 'hv5_guidedQuiz';
const repeatRatingCategories = ['state_theory', 'authority', 'constitutional_values', 'justice_system', 'theories_of_justice', 'philosophy'];
const question = document.getElementById('question');
const buttons = document.getElementById('buttons');
const categoryPicker = document.getElementById('quiz-category');
const back = document.getElementById('quiz-back');
const skipCategory = document.getElementById('quiz-skip');
const status = document.getElementById('quiz-status');
const definition = document.getElementById('quiz-definition');
const valueIcon = document.getElementById('quiz-value-icon');
const wip = document.getElementById('quiz-image-wip');
const savedRating = document.getElementById('quiz-saved-rating');
let trees;
let category;
let nodes;
let path = [];
let nationQuiz;

if (guided) HV.setMode('quiz');
const resultsUrl = 'results.html?mode=' + HV.getMode();
const viewResults = document.getElementById('quiz-results');
viewResults.href = resultsUrl;
viewResults.onclick = event => {
  if (nationQuiz && !confirm(HVLocale.t('View the saved results? Your Nation draft is kept in this tab until you return or cancel it.'))) event.preventDefault();
};
back.onclick = goBack;
skipCategory.onclick = () => { nationQuiz?.discard(); advance(); };
categoryPicker.onchange = () => openCategory(categoryPicker.value, [], false);
valueIcon.onerror = () => { valueIcon.hidden = true; };

async function start() {
  try {
    const response = await fetch('questions_tree.json?v=philosophy-2');
    if (!response.ok) throw new Error('Questionnaire unavailable');
    trees = await response.json();

    if (!guided && !categories.includes(requestedCategory)) {
      location.replace(resultsUrl);
      return;
    }
    const saved = guided ? readProgress() : null;
    const initial = guided ? (saved?.category || categories[0]) : requestedCategory;
    for (const id of categories) {
      categoryPicker.add(new Option(HVLocale.category(id, categoryTitles[id]), id));
    }
    document.getElementById('quiz-overview').hidden = false;
    categoryPicker.hidden = !guided;
    document.getElementById('quiz-category-name').hidden = guided;
    openCategory(initial, saved?.path);
  } catch {
    question.textContent = HVLocale.t('Could not load the questions. Check your connection and try again.');
    buttons.replaceChildren(makeButton('Retry', () => location.reload()));
  }
}

function readProgress() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(progressKey));
    return categories.includes(saved?.category) && Array.isArray(saved.path) ? saved : null;
  } catch {
    return null;
  }
}

function writeProgress(progress) {
  if (!guided) return;
  try {
    if (progress) sessionStorage.setItem(progressKey, JSON.stringify(progress));
    else sessionStorage.removeItem(progressKey);
  } catch { /* Navigation still works for the open page. */ }
}

function openCategory(id, savedPath = [], focusQuestion = true) {
  category = id;
  const tree = trees[id];
  nodes = new Map(tree.map(node => [node.id, node]));
  path = [tree[0].id];
  nationQuiz = null;
  if (id === 'nation') {
    showCategory();
    writeProgress({ category, path });
    nationQuiz = mountNationQuiz(nodes, {
      guided, params, question, buttons, back, skipCategory, status, definition,
      valueIcon, wip, savedRating, makeButton, advance, previousCategory
    });
    return;
  }
  for (const next of savedPath.slice(1)) {
    const previous = nodes.get(path.at(-1));
    if (!nodes.has(next) || path.includes(next) || !previous.options?.some(option => option.next === next)) break;
    path.push(next);
  }
  render(focusQuestion);
}

function makeButton(label, action, className = '') {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.textContent = HVLocale.t(label);
  button.onclick = action;
  return button;
}

function showCategory() {
  viewResults.href = resultsUrl + (category === 'nation' ? '#cat-nation' : '');
  const index = categories.indexOf(category);
  const title = HVLocale.category(category, categoryTitles[category]);
  const step = document.getElementById('quiz-step');
  const progress = document.getElementById('quiz-progress');
  categoryPicker.value = category;
  document.getElementById('quiz-category-name').textContent = title;
  step.hidden = progress.hidden = !guided;
  step.textContent = HVLocale.t('Category {current} of {total}')
    .replace('{current}', index + 1).replace('{total}', categories.length);
  progress.max = categories.length;
  progress.value = index + 1;
}

function render(focusQuestion = true) {
  const node = nodes.get(path.at(-1));
  showCategory();
  status.textContent = '';
  buttons.replaceChildren();
  buttons.className = '';
  valueIcon.hidden = wip.hidden = definition.hidden = savedRating.hidden = true;
  skipCategory.hidden = !guided || !node.options;
  back.textContent = HVLocale.t(path.length > 1 ? 'Previous Question' : 'Back');

  if (node.options) {
    question.textContent = category === 'philosophy' ? HVLocale.t(HVLocale.question(node.text)) : HVLocale.question(node.text);
    buttons.className = 'quiz-options';
    node.options.forEach((option, index) => {
      const button = makeButton(HVLocale.question(option.text), () => {
        path.push(option.next);
        render();
      }, 'answer-card');
      if (index < 9) button.setAttribute('aria-keyshortcuts', String(index + 1));
      buttons.append(button);
    });
  } else {
    renderRating(node.id);
  }
  writeProgress({ category, path });
  if (focusQuestion) question.focus();
}

function renderRating(value) {
  const previous = HV.loadAnswers()[category]?.find(item => item.value === value);
  question.textContent = HV.nameOf(category, value);
  const text = HVLocale.description(value, descriptions[value] || '');
  const firstSentence = typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(HVLocale.lang, { granularity: 'sentence' }).segment(text)[Symbol.iterator]().next().value?.segment
    : text;
  definition.textContent = firstSentence?.trim() || '';
  definition.hidden = !definition.textContent;
  showValueArtwork(valueIcon, wip, category, value);
  savedRating.hidden = !previous;
  if (previous) savedRating.textContent = HVLocale.t('Saved rating') + ' ' + HVLocale.t(HV.stanceLabel(previous.agree));

  buttons.className = 'quiz-rating';
  for (const [rating, label] of HV.STANCE_CHOICES) {
    buttons.append(makeButton(label, () => saveValue(value, rating), 'quiz-rate'));
  }
  if (repeatRatingCategories.includes(category)) {
    const label = document.createElement('label');
    label.className = 'quiz-repeat-label';
    const repeat = document.createElement('input');
    repeat.type = 'checkbox'; repeat.id = 'quiz-repeat-constitutional';
    label.append(repeat, document.createTextNode(' ' + HVLocale.t('Rate another value in this category before continuing')));
    buttons.append(label);
  }
  buttons.append(makeButton(previous ? 'Keep saved rating' : 'Skip', advance, 'quiz-skip-value'));
}

function saveValue(value, rating) {
  const answers = HV.loadAnswers();
  const values = answers[category] || (answers[category] = []);
  const existing = values.find(item => item.value === value);
  if (existing) existing.agree = rating;
  else values.push({ value, agree: rating });
  if (HV.saveAnswers(answers)) {
    if (repeatRatingCategories.includes(category) && document.getElementById('quiz-repeat-constitutional')?.checked) openCategory(category);
    else advance();
  }
  else status.textContent = HVLocale.t('Could not save your changes. Browser storage may be unavailable.');
}

function advance() {
  if (!guided) {
    location.href = resultsUrl + '#cat-' + category;
    return;
  }
  const next = categories[categories.indexOf(category) + 1];
  if (next) openCategory(next);
  else {
    writeProgress(null);
    location.href = resultsUrl;
  }
}

function goBack() {
  if (nationQuiz) nationQuiz.previous();
  else if (path.length > 1) {
    path.pop();
    render();
  } else previousCategory();
}

function previousCategory() {
  if (guided && categories.indexOf(category) > 0) {
    openCategory(categories[categories.indexOf(category) - 1]);
  } else {
    location.href = guided ? 'Instruction.html' : resultsUrl + (category === 'nation' ? '#cat-nation' : '');
  }
}

document.addEventListener('keydown', event => {
  if (!nodes || event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented ||
      document.querySelector('.hv-palette') || event.target?.matches('input, textarea, select, [contenteditable=true]')) return;
  if (/^[1-9]$/.test(event.key) && buttons.classList.contains('quiz-options')) {
    const option = buttons.children[Number(event.key) - 1];
    if (!option) return;
    event.preventDefault();
    option.click();
  } else if (event.key === 'ArrowLeft' || event.key === 'Backspace') {
    event.preventDefault();
    goBack();
  }
});

start();
