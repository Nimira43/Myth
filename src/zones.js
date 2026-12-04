// Mythology zones, in play order (see the Story Bible).
// Each zone has a storm-dark sky, a distant silhouette colour, a mist colour
// and an accent used for the exit portal and the HUD. Add zones here and the
// editor picks them up.

export const ZONES = [
  {
    id: 'greek',
    name: 'Greek',
    sky: ['#05070d', '#141c2a', '#2a3340'],
    far: '#0c1018',
    mist: '#6b7686',
    moon: '#cfd6dc',
    accent: '#c9a45a',
  },
  {
    id: 'egyptian',
    name: 'Egyptian',
    sky: ['#07050a', '#1d1420', '#3a2a24'],
    far: '#120c0e',
    mist: '#7a6650',
    moon: '#e0cfa8',
    accent: '#d4a84a',
  },
  {
    id: 'celtic',
    name: 'Celtic (Irish)',
    sky: ['#040807', '#0f1c18', '#26342c'],
    far: '#0a120f',
    mist: '#6f8276',
    moon: '#d3dcd4',
    accent: '#9fbf8a',
  },
  {
    id: 'welsh',
    name: 'Welsh',
    sky: ['#05070a', '#121a20', '#28323a'],
    far: '#0b1014',
    mist: '#7a8890',
    moon: '#d6dce0',
    accent: '#c43c3c',
  },
  {
    id: 'anglo-saxon',
    name: 'Anglo-Saxon',
    sky: ['#050606', '#151817', '#2c302c'],
    far: '#0c0e0c',
    mist: '#787c74',
    moon: '#d8d8d0',
    accent: '#b89a5a',
  },
  {
    id: 'germanic',
    name: 'Germanic',
    sky: ['#060508', '#18141c', '#302830'],
    far: '#0e0b10',
    mist: '#7c7480',
    moon: '#dcd4dc',
    accent: '#c8963c',
  },
  {
    id: 'finnish',
    name: 'Finnish',
    sky: ['#03060a', '#0c1826', '#1e3040'],
    far: '#08101a',
    mist: '#8aa0b4',
    moon: '#e4ecf4',
    accent: '#a8c8e0',
  },
  {
    id: 'slavic',
    name: 'Slavic',
    sky: ['#060406', '#1a1016', '#30202a'],
    far: '#100a0e',
    mist: '#806c76',
    moon: '#e0d0d6',
    accent: '#c85a4a',
  },
  {
    id: 'norse',
    name: 'Norse',
    sky: ['#02050a', '#0a1622', '#14302e'],
    far: '#060c12',
    mist: '#7a9490',
    moon: '#dce8e6',
    accent: '#7ac8b0',
    aurora: true,
  },
]

export const zoneById = (id) => ZONES.find((z) => z.id === id) ?? ZONES[0]
