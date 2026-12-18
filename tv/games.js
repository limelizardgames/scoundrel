const subtitle = '<div class="sub">The Hollow Keep</div>'
const fan =
  '<div class="fan">' +
  [
    ['50% 0%', '6', 'Frostblade', '#154d93'],
    ['0% 50%', '5', 'Blood Tonic', '#b5162c'],
    ['100% 0%', '8', 'Revenant', '#9a4212'],
  ]
    .map(
      ([pos, n, name, c]) =>
        `<div class="tarot"><div class="illustration" style="--xy:${pos};--gem:${c}"><span class="rank">${n}</span><div class="caption">${name}</div></div></div>`,
    )
    .join('') +
  '</div>'
const doms =
  '<div class="doms"><div class="dom">' +
  '<b></b>'.repeat(8) +
  '</div><div class="dom"><b></b><span></span><span></span><b></b><b></b><span></span><span></span><b></b></div></div>'
export const games = [
  {
    id: 'scoundrel',
    name: 'Scoundrel',
    sub: subtitle,
    genre: 'Card adventure',
    intro: 'Survive twelve rooms of monsters, weapons, and potions. Every card is a choice.',
    art: fan,
    cover: '<strong>Scoundrel</strong>' + subtitle,
  },
  {
    id: 'build',
    name: 'BuildIt',
    genre: 'Creative sandbox',
    intro: 'Build a mountain cabin, grow a cherry blossom tree, or start from an empty board.',
    art: '<img src="build/art/cabin.webp" alt="">',
    cover: '<img src="build/art/cabin.webp" alt=""><strong>Build<span>It</span></strong>',
  },
  {
    id: 'texas',
    name: 'Texas 42',
    genre: 'Dominoes',
    intro: 'Pull up a chair with a computer partner. Bid, call trump, and race to seven marks.',
    art: doms,
    cover: doms + '<strong>TEXAS<span>42</span></strong>',
    url: 'https://play42.limelizardgames.com/',
  },
  {
    id: 'ever',
    name: 'Everbound',
    genre: 'Tabletop RPG',
    intro: 'Visit the Adventurers Guild to explore the world, find quests, and plan your next session.',
    art: '<img class="crest" src="sigil.webp" alt="">',
    cover: '<img src="sigil.webp" alt="">',
    url: 'https://everbound.limelizardgames.com/',
  },
]
const paths = {
  home: 'M3 10L12 3L21 10V21H15V14H9V21H3Z',
  pad: 'M8 6H16Q20 6 21 11L22 17Q22 22 18 19L15 16H9L6 19Q2 22 2 17L3 11Q4 6 8 6ZM6 11H10M8 9V13M15 12H15.2M18 10H18.2',
  phone: 'M7 2H17Q19 2 19 4V20Q19 22 17 22H7Q5 22 5 20V4Q5 2 7 2ZM11 18H13',
  chevron: 'M5 9L12 16L19 9',
  heart: 'M12 21S2 14.6 2 8.6C2 3 9 1 12 6.4 15 1 22 3 22 8.6 22 14.6 12 21 12 21Z',
  expand: 'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',
  link: 'M6 18L18 6M6 6H18V18',
  play: 'M5 4Q5 2 7 3L20 11Q21 12 20 13L7 21Q5 22 5 20Z',
  close: 'M6 6L18 18M6 18L18 6',
  back: 'M20 12H4M11 5L4 12L11 19',
  check: 'M4 12L9 17L20 6',
}
export const icon = (k) =>
  `<svg aria-hidden="true" fill="${k === 'play' ? 'currentColor' : 'none'}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[k]}"/></svg>`
