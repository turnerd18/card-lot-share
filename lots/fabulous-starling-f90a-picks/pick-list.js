(() => {
  const storageKey = 'card-lot-share:fabulous-starling-f90a-picks:v1';
  const openButton = document.querySelector('#open-picks');
  const dialog = document.querySelector('#picks');
  const closeButton = document.querySelector('#close-picks');
  const storageNote = document.querySelector('#pick-storage-note');
  const emptyMessage = document.querySelector('#picks-empty');
  const pickItems = document.querySelector('#pick-items');
  const rowTemplate = document.querySelector('#pick-row');
  const plusIcon = document.querySelector('#pick-add-icon').content.firstElementChild;
  const trashIcon = rowTemplate.content.querySelector('.pick-remove svg');
  const pickFeedback = document.querySelector('#pick-feedback');
  const panelFeedback = document.querySelector('#pick-panel-feedback');
  const copyButton = document.querySelector('#copy-picks');
  const copyPreviewButton = document.querySelector('#copy-pick-preview');
  const copyFeedback = document.querySelector('#copy-feedback');
  const pickText = document.querySelector('#pick-text');

  const cards = new Map();
  for (const card of document.querySelectorAll('#cards [data-pick-id]')) {
    const id = card.dataset.pickId;
    const name = card.querySelector('.card-name').textContent.trim();
    const numberLabel = card.querySelector('.pick-number');
    const number = numberLabel.textContent.trim();
    const set = numberLabel.parentElement.firstChild.textContent.trim();
    const detail = card.dataset.pickDetail;
    const line = `${name} #${number}${detail ? ` (${detail})` : ''}`;
    const variant = detail ? detail.slice(set.length + ' · '.length) : '';
    const meta = `${set} · #${number}${variant ? ` · ${variant}` : ''}`;
    const condition = card.querySelector('.card-condition strong').textContent.trim();
    const priceLink = card.querySelector('.card-price');
    const price = priceLink.textContent.trim();
    const thumbnail = card.querySelector('.card-art img').getAttribute('src');

    const actions = document.createElement('div');
    actions.className = 'pick-card-actions';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'pick-button pick-card-button';
    button.addEventListener('click', () => updatePick(id, !picks.has(id)));
    priceLink.before(actions);
    actions.append(priceLink, button);
    cards.set(id, { line, button, name, meta, condition, price, thumbnail });
  }

  let storage;
  let savedPicks;
  try {
    storage = window.localStorage;
    savedPicks = storage.getItem(storageKey);
  } catch {
    storage = null;
  }

  let savedIds;
  try {
    savedIds = JSON.parse(savedPicks ?? '[]');
  } catch {
    savedIds = [];
  }

  const picks = new Set(Array.isArray(savedIds) ? savedIds.filter(id => cards.has(id)) : []);

  function updateCardButton(id) {
    const { line, button } = cards.get(id);
    const picked = picks.has(id);
    const action = picked ? 'Remove pick' : 'Add to picks';
    button.replaceChildren((picked ? trashIcon : plusIcon).cloneNode(true));
    button.title = action;
    button.setAttribute('aria-label', `${action}: ${line}`);
    button.classList.toggle('is-picked', picked);
  }

  function updatePickCount() {
    openButton.textContent = `My picks (${picks.size})`;
  }

  function updatePick(id, picked) {
    if (picked) picks.add(id);
    else picks.delete(id);

    if (storage) {
      try {
        storage.setItem(storageKey, JSON.stringify([...picks]));
      } catch {
        storage = null;
      }
    }

    updateCardButton(id);
    updatePickCount();
    const feedback = dialog.open ? panelFeedback : pickFeedback;
    feedback.textContent = `${picked ? 'Added' : 'Removed'} ${cards.get(id).line}.`;
  }

  function renderPicks() {
    pickItems.replaceChildren();
    for (const id of picks) {
      const { line, name, meta, condition, price, thumbnail } = cards.get(id);
      const item = rowTemplate.content.firstElementChild.cloneNode(true);
      const remove = item.querySelector('.pick-remove');
      item.querySelector('.pick-thumbnail').src = thumbnail;
      item.querySelector('.pick-row-name').textContent = name;
      item.querySelector('.pick-row-meta').textContent = meta;
      item.querySelector('.pick-row-condition').textContent = condition;
      item.querySelector('.pick-row-price').textContent = price;
      remove.setAttribute('aria-label', `Remove ${line}`);
      remove.addEventListener('click', () => {
        const adjacent = item.nextElementSibling ?? item.previousElementSibling;
        updatePick(id, false);
        item.remove();
        refreshPickPanelState();
        (adjacent?.querySelector('.pick-remove') ?? closeButton).focus();
      });
      pickItems.append(item);
    }
    refreshPickPanelState();
  }

  function refreshPickPanelState() {
    const empty = picks.size === 0;
    storageNote.hidden = Boolean(storage);
    emptyMessage.hidden = !empty;
    copyButton.disabled = empty;
    copyPreviewButton.disabled = empty;
    pickText.value = [...picks].map(id => cards.get(id).line).join('\n');
    pickText.scrollTop = 0;
    copyFeedback.textContent = '';
  }

  openButton.addEventListener('click', () => {
    renderPicks();
    panelFeedback.textContent = '';
    dialog.showModal();
    pickItems.parentElement.scrollTop = 0;
  });

  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => openButton.focus());

  async function copyPicks() {
    const text = pickText.value;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      if (!dialog.open || pickText.value !== text) return;
      copyFeedback.textContent = 'Copy the selected text from the preview.';
      pickText.focus();
      pickText.select();
      return;
    }
    if (dialog.open && pickText.value === text) {
      copyFeedback.textContent = 'Copied. Paste the list into your message.';
    }
  }

  copyButton.addEventListener('click', copyPicks);
  copyPreviewButton.addEventListener('click', copyPicks);

  for (const id of cards.keys()) updateCardButton(id);
  updatePickCount();
  openButton.hidden = false;
  document.querySelector('.pick-page').classList.add('picks-enabled');
})();
