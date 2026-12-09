const nextStage = { draft: 'pending', pending: 'approved', approved: 'draft' };
const stageCopy = {
  draft: ['noteDraft', 'noteSubmit', 'noteStart', 'noteMissDraft'],
  pending: ['notePending', 'noteApprove', 'noteReviewHint', 'noteMissPending'],
  approved: ['noteApproved', 'noteReset', 'noteFiledHint', 'noteHit'],
};

export function createTuningNote(initialGain) {
  let gain = initialGain, stage = 'draft', searched = false;
  return {
    setGain(value) {
      if (value === gain) return;
      gain = value;
      stage = 'draft';
      searched = false;
    },
    advance() { stage = nextStage[stage]; searched = false; },
    search() { searched = true; },
    get view() {
      const [stamp, action, hint, result] = stageCopy[stage];
      return { gain, stage, stamp, action, message: searched ? result : hint };
    },
  };
}

export function setupKnowledgeNote(art, section, i18n, initialGain) {
  const note = createTuningNote(initialGain);
  const stamp = art.querySelector('.note-stamp text');
  const gainLabel = art.querySelector('.note-gain');
  const advance = section.querySelector('.note-advance');
  const result = section.querySelector('.note-result');
  const answer = section.querySelector('.note-answer');
  function render() {
    const { gain, stage, stamp: stampKey, action, message } = note.view;
    art.dataset.noteStage = stage;
    gainLabel.textContent = 'Kd ' + gain;
    i18n.setText(stamp, 'home.' + stampKey);
    i18n.setText(answer, 'home.noteAnswer', { gain });
    i18n.setText(advance, 'home.' + action);
    i18n.setText(result, 'home.' + message, { gain });
  }
  advance.addEventListener('click', () => { note.advance(); render(); });
  section.querySelector('.note-search').addEventListener('click', () => { note.search(); render(); });
  section.querySelector('.note-controls').hidden = false;
  render();
  return gain => { note.setGain(gain); render(); };
}
