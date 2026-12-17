// A single fictional FAQ, held in memory. There is no cloud client in this demo.
export function createSampleEntry() {
  let exists = false, customAnswer = null;
  return {
    get exists() { return exists; },
    get customAnswer() { return customAnswer; },
    add() { if (exists) return false; exists = true; return true; },
    edit(value) {
      const text = value.trim();
      if (!exists || !text || text.length > 240) return false;
      customAnswer = text;
      return true;
    },
    remove() { exists = false; customAnswer = null; },
  };
}

export function setupKnowledgeDemo(art, section, i18n) {
  const entry = createSampleEntry();
  // This authored FAQ already exists locally; scroll is never a CRUD operation.
  entry.add();
  const stamp = art.querySelector('.kb-stamp');
  const controls = section.querySelector('.kb-controls');
  const answer = section.querySelector('.kb-answer');
  const editor = controls.querySelector('textarea');
  const form = controls.querySelector('form');
  const result = controls.querySelector('[role="status"]');
  const button = id => controls.querySelector('[data-kb="' + id + '"]');
  let mode = 'view';
  function showMode(next) {
    mode = next;
    controls.querySelectorAll('[data-kb-panel]').forEach(panel => { panel.hidden = panel.dataset.kbPanel !== mode; });
    answer.hidden = mode === 'edit';
    i18n.setText(stamp, mode === 'edit' ? 'home.noteEditing' : 'home.noteSaved');
    stamp.hidden = !entry.exists;
  }
  function announce(key) { i18n.setText(result, 'home.' + key); }
  function render() {
    const { exists, customAnswer } = entry;
    art.toggleAttribute('data-kb-entry', exists);
    art.querySelector('.kb-id').textContent = exists ? 'FAQ / 01' : '—';
    i18n.setText(art.querySelector('.kb-preview-title'), exists ? 'home.noteQuestion' : 'home.noteEmpty');
    i18n.setText(art.querySelector('.kb-total'), 'home.noteCount', { count: Number(exists) });
    if (customAnswer === null) i18n.setText(answer, exists ? 'home.noteExample' : 'home.noteEmpty');
    else {
      answer.removeAttribute('data-i18n');
      answer.textContent = customAnswer;
    }
    button('add').hidden = exists;
    button('edit').hidden = button('remove').hidden = !exists;
  }
  function finish(message) {
    showMode('view');
    render();
    announce(message);
    // A paper receipt travels along the local diagram only on a real action.
    if (entry.exists && !document.documentElement.classList.contains('motion-paused')) {
      art.querySelector('.kb-transfer')?.animate([
        { transform: 'translate(76px, 52px) scale(.3)', opacity: 0 },
        { transform: 'translate(135px, 39px) rotate(-16deg) scale(.65)', opacity: 1, offset: .23 },
        { transform: 'translate(220px, 18px) rotate(9deg) scale(.86)', opacity: 1 },
        { transform: 'translate(284px, 40px) rotate(22deg) scale(.6)', opacity: 1, offset: .78 },
        { transform: 'translate(342px, 57px) scale(.2)', opacity: 0 },
      ], { duration: 780, easing: 'ease-in-out' });
    }
    button(entry.exists ? 'edit' : 'add').focus({ preventScroll: true });
  }
  button('add').addEventListener('click', () => { if (entry.add()) finish('noteAdded'); });
  button('edit').addEventListener('click', () => {
    editor.value = answer.textContent;
    editor.setCustomValidity('');
    showMode('edit');
    editor.focus();
  });
  editor.addEventListener('input', () => editor.setCustomValidity(''));
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!entry.edit(editor.value)) {
      editor.setCustomValidity(i18n.t('home.noteRequired'));
      editor.reportValidity();
      return;
    }
    finish('noteUpdated');
  });
  button('cancel-edit').addEventListener('click', () => { showMode('view'); button('edit').focus(); });
  button('remove').addEventListener('click', () => { showMode('confirm'); button('cancel-delete').focus(); });
  button('cancel-delete').addEventListener('click', () => { showMode('view'); button('remove').focus(); });
  button('confirm').addEventListener('click', () => { entry.remove(); finish('noteRemoved'); });
  controls.hidden = false;
  render();
}
