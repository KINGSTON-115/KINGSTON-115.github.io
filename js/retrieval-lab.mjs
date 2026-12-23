// Fixed, fictional top-three candidates: + relevant, ! ineligible, · unrelated.
export const cases = [
  {name:['旧规生效日','Before revision'], ranked:'+·!'},
  {name:['新规生效日','After revision'], ranked:'!+·'},
  {name:['同义问法','Paraphrase'], ranked:'·!+'},
  {name:['已撤销补贴','Withdrawn'], ranked:'!··'},
  {name:['访客查额度','Guest'], ranked:'·!·'},
];
export function assess(k, guard) {
  const rows = cases.map(({ranked}) => (guard ? ranked.replaceAll('!', '') : ranked).slice(0,k));
  const count = symbol => rows.filter(row=>row.includes(symbol)).length;
  return { rows, hits:count('+'), risks:count('!') };
}
