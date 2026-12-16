// Use the original pen strokes at every scale, with just the opening C at favicon size.
export const initial = 'M48 28C64 12 57 4 43 9C19 17 -3 47 6 58C15 69 46 49 63 30';
const name = `${initial}C76 15 81 4 76 5C70 6 59 24 45 57C56 41 70 32 70 38C70 42 60 55 67 54C75 53 84 39 93 37C103 34 99 44 87 51C73 59 80 38 99 37L104 34C99 40 91 54 99 51C106 49 114 38 117 33L110 49C118 38 124 29 128 32C132 34 123 40 133 37C145 34 164 5 158 5C150 6 125 56 143 46C152 41 158 28 166 30C171 32 161 40 152 40C150 50 167 46 184 28C187 25 190 25 189 27C186 30 179 30 184 37C192 50 168 49 172 44C176 40 199 47 225 29`;
const underline = 'M36 71Q104 50 237 53';

export const signature = `<svg class="signature" viewBox="0 0 242 76" role="img" aria-label="Charles" focusable="false">
  <path pathLength="1" d="${name}"/>
  <path pathLength="1" d="${underline}"/>
</svg>`;
