let ratingControlCount = 0;

function makeValueRating(initial, saveRating) {
  const group = document.createElement('fieldset');
  group.className = 'value-rating';

  const prompt = document.createElement('legend');
  prompt.textContent = HVLocale.t('How much does this value match you?');
  const choices = document.createElement('div');
  choices.className = 'value-rating-choices';
  const previous = document.createElement('p');
  previous.className = 'value-rating-previous';
  const controlId = 'value-rating-' + ++ratingControlCount;
  previous.id = controlId + '-saved';
  group.setAttribute('aria-describedby', previous.id);

  let rating = initial;
  const inputs = [
    [-1, 'Opposite'],
    [0, 'Neutral'],
    [1, 'Match']
  ].map(([value, name]) => {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = controlId;
    input.value = String(value);

    const caption = document.createElement('span');
    caption.textContent = HVLocale.t(name);
    label.append(input, caption);
    choices.append(label);

    input.addEventListener('change', () => {
      if (saveRating(value)) rating = value;
      render();
    });
    return input;
  });

  function render() {
    inputs.forEach(input => { input.checked = Number(input.value) === rating; });
    const exactChoice = inputs.some(input => input.checked);
    previous.hidden = exactChoice;
    previous.textContent = exactChoice ? '' : HVLocale.t('Saved rating') + ' ' + HV.signed(rating);
  }

  group.append(prompt, choices, previous);
  render();
  return group;
}
