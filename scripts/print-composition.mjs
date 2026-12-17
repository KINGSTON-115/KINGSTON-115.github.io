// A 1600 × 800 register. Each new scene reflects the stage, not the text or model.
export const plates = [
  ['signal', '#d4ff80', 'M1 15C5 15 4 3 8 3S10 19 14 14S16 9 23 9'],
  ['pcb', '#ffc081', 'M2 6H7L11 10H17M2 12H6L11 17H22M22 10a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0'],
  ['knowledge', '#aae4fc', 'M1 6H9L12 9H22V20H1ZM4 6V3H19V9'],
  ['clock', '#ffdc9b', 'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M12 5V12L17 15'],
  ['drone', '#ffb890', 'M5 5L19 19M19 5L5 19M1 5H9M15 5H23M1 19H9M15 19H23M9 10H15V14H9Z'],
  ['laser', '#ffe483', 'M2 21Q1 4 21 3Q20 22 2 21L15 9M7 16H15'],
  ['ship', '#89e5de', 'M1 13H23L18 19H6ZM7 13V8H17V13M12 8V3M4 22H20'],
  ['culture', '#ffc080', 'M12 1L23 12L12 23L1 12ZM12 7L17 12L12 17L7 12Z'],
  ['piano', '#ffdda7', 'M7 18V5L21 2V15M7 8L21 5M7 18a3 2.5 0 1 1-6 0a3 2.5 0 1 1 6 0M21 15a3 2.5 0 1 1-6 0a3 2.5 0 1 1 6 0'],
  ['web', '#cfff88', 'M2 4H22V20H2ZM2 9H22M6 6.5H7M10 6.5H11'],
].map(([id, color, icon], i) => ({ id, color, icon, left: i%2===1 }));
