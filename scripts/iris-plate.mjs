// A copperplate-style registration ring. The optical wipe is scrubbed by scroll;
// no timeline runs while the reader stops to inspect the drawing.
export function irisPlate() {
  const ticks = Array.from({ length: 48 }, (_, i) => {
    const major = i % 4 === 0;
    return `<path transform="rotate(${i * 7.5})" d="M0 -104v${major ? 10 : 4}"/>`;
  }).join('');
  const sights = [0, 90, 180, 270].map(a => `<path transform="rotate(${a})" d="M-3 -90l3 4 3-4Z"/>`).join('');
  return `<svg class="iris-plate" aria-hidden="true" focusable="false"><g class="iris-carrier">
    <circle class="iris-rim" r="100"/>
    <g class="iris-dial"><circle class="iris-bezel" r="102"/><circle class="iris-grain" r="87"/>
      <g class="iris-ticks">${ticks}</g><g class="iris-sights">${sights}</g>
      <path class="iris-arcs" d="M-80 -60A100 100 0 0 1 -60 -80 M80 60A100 100 0 0 1 60 80"/>
    </g></g></svg>`;
}
