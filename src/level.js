// Level data format.
//
// A level is plain JSON so it can be exported, diffed and committed:
// {
//   "name": "The Gates of the Underworld",
//   "setting": "underworld",            // "storm" (outdoors) or "underworld"
//   "intro": "The Keeper's note shown on the title card",
//   "tiles": ["................", ...],   // ROWS strings of COLS tile codes
//   "entities": [ { "type": "spawn", "c": 2, "r": 17 }, ... ]
// }
// Entity (c, r) is the cell its feet stand in. Wider entities extend right
// and upwards from that cell (see `size` below).

import { COLS, ROWS } from './config.js'
import { EMPTY, TILE_BY_CODE } from './tiles.js'

export const SETTINGS = [
  { id: 'storm', name: 'Outdoors – storm' },
  { id: 'underworld', name: 'Underworld' },
  { id: 'labyrinth', name: 'Labyrinth – torchlit, with Ariadne\u2019s thread' },
  { id: 'ascent', name: 'The ascent – dark, steep and foggy, with a lyre' },
  { id: 'forge', name: 'The forge – under the volcano, sparks and magma glow' },
  { id: 'loom', name: 'The Tapestry Hall: a dark weaving hall, the storm at its high windows' },
  { id: 'garden', name: 'The Garden of the Hesperides: twilight at the edge of the world, Atlas on the horizon' },
  {
    id: 'temple',
    name: 'The Hall of Two Truths: painted sandstone and lamplight, the gilded doors to the Field of Reeds',
  },
  {
    id: 'abydos',
    name: 'Abydos: the desert under a full moon above, the painted tomb of Osiris below; Set\u2019s wind under open sky',
  },
  {
    id: 'tara',
    name: 'The Hill of Tara at twilight: the moon rising over the plain of Meath, ring-forts and hawthorns',
  },
  {
    id: 'segais',
    name: 'The Well of Segais: a cave under the hill, a dark pool, the hazels of wisdom',
  },
  {
    id: 'mere',
    name: 'The Haunted Mere: the moor at night, the mere, and the hall beneath it',
  },
  {
    id: 'linden',
    name: 'The Linden Leaf: the misted mountain cave, the linden at its mouth, the dragon\u2019s blood',
  },
  {
    id: 'wayland',
    name: 'The Smithy of Wayland: Nithhad\u2019s island smithy at night, over the sea cliffs',
  },
  {
    id: 'barrow',
    name: 'The Dragon\u2019s Barrow: the hoard under the headland, the dragon on its gold, the king at the mouth',
  },
  {
    id: 'annwn',
    name: 'The Spoils of Annwn: Caer Siddi in the dark Otherworld, over the abyss',
  },
  {
    id: 'goddeu',
    name: 'The Battle of the Trees: the old wood of Gwydion at dusk',
  },
  {
    id: 'gwaelod',
    name: 'Cantre\u2019r Gwaelod: Gwyddno\u2019s sea-wall on a storm night, the drowned lowland behind it',
  },
  {
    id: 'leaps',
    name: 'The Bridge of the Leaps: Sc\u00e1thach\u2019s island, grey crags and a chasm full of mist',
  },
  {
    id: 'culann',
    name: 'The Forge of Culann: a smith\u2019s hall of sooty stone, iron catwalks, the hearth\u2019s red glow',
  },
  {
    id: 'moyle',
    name: 'The Sea of Moyle: a winter night on the strait, snow, basalt stacks, and the gale',
  },
  {
    id: 'dagda',
    name: 'The Great Hall of the Dagda: carved stones under the hill, falls of golden light, the Cauldron\u2019s glow',
  },
  {
    id: 'pyramid',
    name: 'The pyramid of Unas: limestone carved with spells, a ceiling of stars, the palace fa\u00e7ade at the west',
  },
  {
    id: 'duat',
    name: 'The Duat, seventh hour: a black cavern lit only by the brazier on Ra\u2019s barque',
  },
]

export const CUTSCENES = [
  { id: '', name: 'None' },
  { id: 'perseus', name: 'Perseus arrives on the shore' },
  { id: 'odysseus', name: 'Odysseus sails past the Sirens' },
  { id: 'arachne', name: 'Athena and Arachne' },
  { id: 'hesperides', name: 'The apples return to the garden' },
  { id: 'weighing', name: 'Thoth writes the verdict' },
  { id: 'ra', name: 'Apophis bound; the barque sails on to the dawn' },
  { id: 'lament', name: 'The lament of Isis and Nephthys; Osiris wakes as king of the dead' },
  { id: 'ascent', name: 'A staircase to the sky; Unas climbs to the imperishable stars' },
  { id: 'roar', name: 'The Lia F\u00e1il roars; the hollow hills open' },
  { id: 'mere', name: 'Beowulf and the giant sword' },
  { id: 'barrow', name: 'The death of Beowulf' },
  { id: 'wayland', name: 'Weland\u2019s flight' },
  { id: 'linden', name: 'Siegfried and the linden leaf' },
  { id: 'spoils', name: 'Prydwen sails from Annwn' },
  { id: 'goddeu', name: 'The trees march for Gwydion' },
  { id: 'drowning', name: 'The bells of Cantre\u2019r Gwaelod' },
  { id: 'knowledge', name: 'Finnegas, the boy Fionn, and the burnt thumb' },
  { id: 'leap', name: 'C\u00fa Chulainn\u2019s salmon leap, and Sc\u00e1thach at her gate' },
  { id: 'naming', name: 'S\u00e9tanta kills the hound and becomes C\u00fa Chulainn' },
  { id: 'wings', name: 'Fionnuala shelters her brothers under her wings' },
  { id: 'plenty', name: 'The Cauldron fills; the Dagda; the Four Treasures together' },
]

// size = [width, height] in tiles. toggle = what clicking a placed one does.
export const ENTITY_TYPES = [
  { type: 'spawn', group: 'Set pieces', name: 'Sally start', unique: true, size: [1, 2], hint: 'Where Sally begins' },
  {
    type: 'exit',
    group: 'Set pieces',
    name: 'Exit',
    unique: true,
    size: [2, 2],
    toggle: 'style',
    hint: 'Opens when the level is solved. Click again to cycle: temple / bronze gates / Minoan doorway / cave mouth / shore stone',
  },
  {
    type: 'thrones',
    group: 'Set pieces',
    name: 'Thrones',
    unique: true,
    size: [3, 2],
    hint: 'Hades and Persephone. Bring every seed here to unseal the exit',
  },
  {
    type: 'ferry',
    group: 'Set pieces',
    name: "Charon's ferry",
    unique: false,
    size: [3, 1],
    hint: 'Place just above water. Costs one obol per crossing',
  },
  {
    type: 'eurydice',
    group: 'Set pieces',
    name: 'Eurydice',
    unique: true,
    size: [1, 2],
    hint: 'Her shade follows Sally. If Sally turns back towards her, she is lost. She fades at the exit, as the myth says she must',
  },
  {
    type: 'forge',
    group: 'Set pieces',
    name: 'Forge of Hephaestus',
    unique: true,
    size: [3, 2],
    hint: 'Hephaestus at his anvil. Bring the ingots here, one at a time; when all are in, the exit opens',
  },
  {
    type: 'lift',
    group: 'Set pieces',
    name: 'Chain lift',
    unique: false,
    size: [2, 1],
    toggle: 'variant',
    variants: 13,
    hint: 'Place at the bottom of its travel. Rises and falls on its chains. Click again to change how high it goes',
  },
  {
    type: 'gear',
    group: 'Set pieces',
    name: 'Great gear',
    unique: false,
    size: [1, 1],
    toggle: 'variant',
    variants: 5,
    hint: 'Place at its centre. Four platforms ride its rim; gongs reverse it. Click again to change its size',
  },
  {
    type: 'gong',
    group: 'Set pieces',
    name: 'Bronze gong',
    unique: false,
    size: [1, 2],
    hint: 'Press UP beside it to strike it: every gear on the screen turns the other way',
  },
  {
    type: 'scale',
    group: 'Set pieces',
    name: 'The great scale',
    unique: true,
    size: [2, 1],
    hint: 'Place at the pivot. Pans hang 7 tiles either side, 6 tiles below. Sally\u2019s weight sinks a pan, and the beam swings back when she steps off. The stone cradle beside each pan moves with it but does not feel her weight',
  },
  {
    type: 'liafail',
    group: 'Set pieces',
    name: 'Lia F\u00e1il',
    unique: true,
    size: [1, 3],
    hint: 'The Stone of Destiny. Bring the Spear and the Sword here to end the level (with \u201cThe Lia F\u00e1il roars\u201d)',
  },
  {
    type: 'salmon',
    group: 'Set pieces',
    name: 'Salmon of Knowledge',
    unique: true,
    size: [1, 1],
    hint: 'Place on the top row of the pool. Once every golden nut is taken it leaps on a fixed arc to the well and back; catch it in mid-leap to end the level (with \u201cThe burnt thumb\u201d)',
  },
  {
    type: 'well',
    group: 'Set pieces',
    name: 'Well of Segais',
    unique: true,
    size: [4, 1],
    hint: 'Place on the well\u2019s water. The salmon leaps here; the falls pour from its left edge down to the pool',
  },
  {
    type: 'goldnut',
    group: 'Set pieces',
    name: 'Golden hazelnut',
    unique: false,
    size: [1, 1],
    hint: 'Take them all and the salmon begins to leap',
  },
  {
    type: 'hazel',
    group: 'Set pieces',
    name: 'Hazel of wisdom',
    toggle: 'dir',
    unique: false,
    size: [2, 2],
    hint: 'Drops a nut every three seconds from the side it leans; in water the nut floats on its leaf as a raft that drifts on the current and sinks under Sally',
  },
  {
    type: 'steamhead',
    group: 'Guardians',
    name: 'Stone head',
    toggle: 'variant',
    variants: 4,
    unique: false,
    size: [1, 1],
    hint: 'Breathes scalding steam straight down on a fixed beat (click to shift the beat)',
  },
  {
    type: 'giantsword',
    group: 'Set pieces',
    name: 'Giant sword',
    unique: true,
    size: [1, 3],
    hint: 'The giant-made sword among the war-gear on the wall of the hall. Taking it ends the level (with \u201cBeowulf and the giant sword\u201d). A level with the mere setting has swimming and breath in its Mere Water',
  },
  {
    type: 'balmung',
    group: 'Set pieces',
    name: 'Balmung',
    unique: true,
    size: [2, 1],
    hint: 'The sword the Nibelung kings gave Siegfried. One of the three things to claim; with the hoard (and the cloak, if Alberich is here) it ends the level (with \u201cSiegfried and the linden leaf\u201d)',
  },
  {
    type: 'nibhoard',
    group: 'Set pieces',
    name: 'The Nibelung hoard',
    unique: true,
    size: [2, 1],
    hint: 'The hoard. If Alberich is in the level, it cannot be taken until Sally has mastered him',
  },
  {
    type: 'alberich',
    group: 'Hazards',
    name: 'Alberich (unseen)',
    unique: true,
    size: [1, 2],
    toggle: 'dir',
    hint: 'The dwarf in his cloak of invisibility: a shimmer and a golden scourge. He kills bare skin; skin of horn masters him and takes the cloak',
  },
  {
    type: 'bloodpool',
    group: 'Set pieces',
    name: 'Pool of the dragon\u2019s blood',
    unique: true,
    size: [3, 1],
    hint: 'Three tiles wide, on a floor. Standing in it gives Sally skin of horn: proof against the vents and Alberich, not against falling stone',
  },
  {
    type: 'lindentree',
    group: 'Set pieces',
    name: 'The great linden',
    unique: true,
    size: [1, 1],
    hint: 'Place it at the foot of the trunk. Its leaves blow east and down across the level; one that touches Sally leaves her bare for six seconds',
  },
  {
    type: 'lindenvent',
    group: 'Hazards',
    name: 'Poison vent',
    unique: false,
    size: [1, 1],
    toggle: 'variant',
    variants: 4,
    hint: 'On a floor: breathes poison on a cycle (click to shift its timing). Kills bare skin only',
  },
  {
    type: 'dripstone',
    group: 'Hazards',
    name: 'Dripstone',
    unique: false,
    size: [1, 1],
    toggle: 'variant',
    variants: 3,
    hint: 'Hangs from a roof. Each time the mountain shudders, one numbered group falls (click to change its group); they grow back. They kill even skin of horn',
  },
  {
    type: 'weland',
    group: 'Set pieces',
    name: 'Weland at his forge',
    unique: true,
    size: [2, 2],
    hint: 'The lamed smith at his anvil. Bring him every one of Egil\u2019s feathers to end the level (with \u201cWeland\u2019s flight\u201d)',
  },
  {
    type: 'egilfeather',
    group: 'Set pieces',
    name: 'Feather (Egil\u2019s bird)',
    unique: false,
    size: [1, 1],
    toggle: 'variant',
    variants: 12,
    hint: 'Where a feather comes to rest. It drifts down when Egil\u2019s arrow brings its bird down, in the order numbered here (click to change it)',
  },
  {
    type: 'egil',
    group: 'Set pieces',
    name: 'Egil the archer',
    unique: true,
    size: [1, 2],
    hint: 'Weland\u2019s brother, shooting birds (scenery; he looses the arrow in the ending)',
  },
  {
    type: 'nithhad',
    group: 'Set pieces',
    name: 'King Nithhad',
    unique: true,
    size: [1, 2],
    hint: 'Seen only in the ending, looking up at Weland',
  },
  {
    type: 'winch',
    group: 'Set pieces',
    name: 'Winch',
    unique: false,
    size: [1, 1],
    toggle: 'variant',
    variants: 4,
    hint: 'Press UP beside it: every hoist with its number goes the other way, up or down (click to number it 0\u20133)',
  },
  {
    type: 'hoistcage',
    group: 'Set pieces',
    name: 'Cage on a chain',
    unique: false,
    size: [3, 1],
    toggle: 'variant',
    variants: 8,
    hint: 'A three-tile cage, placed at its lowest point. Its winch number is 0\u20133; 4\u20137 start it raised. Riding it, UP hauls it up and DOWN lets it down. Put a Hoist top over it for how high it goes (else 4 tiles)',
  },
  {
    type: 'hoistanvil',
    group: 'Set pieces',
    name: 'Anvil on a chain',
    unique: false,
    size: [3, 1],
    toggle: 'variant',
    variants: 8,
    hint: 'A three-tile anvil to stand on, placed at its lowest point (a bridge across a gap). Its winch number is 0\u20133; 4\u20137 start it raised. Put a Hoist top over it for how high it goes',
  },
  {
    type: 'hoisttop',
    group: 'Set pieces',
    name: 'Hoist top',
    unique: false,
    size: [1, 1],
    toggle: 'variant',
    variants: 4,
    hint: 'How high the cage or anvil below it with the same number rises (its surface comes to this row). Not seen in play',
  },
  {
    type: 'kingsguard',
    group: 'Hazards',
    name: 'King\u2019s guard with a lantern',
    unique: false,
    size: [1, 2],
    toggle: 'dir',
    hint: 'Walks his floor, waits at each end, turns. If his lantern finds Sally ahead of him, she is taken; stone and crates hide her',
  },
  {
    type: 'triphammer',
    group: 'Hazards',
    name: 'Trip-hammer',
    unique: false,
    size: [2, 1],
    toggle: 'variant',
    variants: 2,
    hint: 'A great hammer the waterwheel lifts and drops on the floor below its beam: place it on the beam row. Click for the other half of the beat. Guards will not walk under it',
  },
  {
    type: 'seasurge',
    group: 'Hazards',
    name: 'Sea surge (cave)',
    unique: false,
    size: [1, 1],
    toggle: 'variant',
    variants: 3,
    hint: 'At the west end of a cave floor, on the row Sally stands in: the sea floods in over the open floor eastward to the first standable tile, holds, and drains away. Click to shift its timing',
  },
  {
    type: 'tongs',
    group: 'Hazards',
    name: 'Red-hot tongs',
    unique: false,
    size: [1, 1],
    toggle: 'variant',
    variants: 3,
    hint: 'Swinging from a beam: place it at the pivot, under a floor (click for a longer chain)',
  },
  {
    type: 'kingsgold',
    group: 'Set pieces',
    name: 'The barrow\u2019s mouth (where the gold is laid)',
    unique: true,
    size: [1, 1],
    hint: 'Where Sally lays the gold of the hoard, one piece at a time. Each piece laid brings a tremor (the loose stones numbered for it fall); the last ends the level (with \u201cThe death of Beowulf\u201d)',
  },
  {
    type: 'hoardcup',
    group: 'Set pieces',
    name: 'Cup of the hoard',
    unique: false,
    size: [1, 1],
    toggle: 'variant',
    variants: 2,
    hint: 'A cup of the men of old, carried to the barrow\u2019s mouth (click for the other cup)',
  },
  {
    type: 'hoarddish',
    group: 'Set pieces',
    name: 'Dish of the hoard',
    unique: false,
    size: [1, 1],
    hint: 'A gold dish, carried to the barrow\u2019s mouth',
  },
  {
    type: 'goldstandard',
    group: 'Set pieces',
    name: 'The standard all of gold',
    unique: true,
    size: [1, 2],
    hint: 'The golden standard high over the hoard, shedding light; carried to the barrow\u2019s mouth',
  },
  {
    type: 'loosestone',
    group: 'Set pieces',
    name: 'Loose stone (tremor)',
    unique: false,
    size: [1, 1],
    toggle: 'variant',
    variants: 4,
    hint: 'Put it on a Loose Stone tile: the tremor after that many pieces of gold are laid brings it down (click to number it 1\u20133); it lands as rubble. Unnumbered Loose Stone tiles never fall',
  },
  {
    type: 'oldking',
    group: 'Set pieces',
    name: 'Beowulf, old, with his iron shield',
    unique: true,
    size: [1, 3],
    hint: 'The old king at the barrow\u2019s mouth (scenery; he fights in the ending)',
  },
  {
    type: 'wiglaf',
    group: 'Set pieces',
    name: 'Wiglaf',
    unique: true,
    size: [1, 3],
    hint: 'Wiglaf, the one man who stood by the king (scenery; he strikes the dragon in the ending)',
  },
  {
    type: 'wyrm',
    group: 'Hazards',
    name: 'The dragon on its hoard',
    unique: true,
    size: [4, 4],
    hint: 'Coiled on the hoard at the east of the screen; everything east of its jaws is its coils. Needs fire lanes',
  },
  {
    type: 'firelane',
    group: 'Hazards',
    name: 'Dragon fire lane',
    unique: false,
    size: [1, 1],
    toggle: 'variant',
    variants: 6,
    hint: 'A tier the dragon breathes across, in order (click to number it): place it on the row Sally stands in. The fire runs west until stone stops it',
  },
  {
    type: 'divepoint',
    group: 'Set pieces',
    name: 'Beowulf\u2019s dive point',
    unique: false,
    size: [1, 1],
    toggle: 'variant',
    variants: 8,
    hint: 'Where Beowulf passes on his way down in the ending, in order (click to number it 0\u20137). The last is where he fights; he comes back up the same way. Not seen in play',
  },
  {
    type: 'merewife',
    group: 'Hazards',
    name: 'Grendel\u2019s mother',
    unique: true,
    size: [2, 3],
    hint: 'Walks her hall floor, then stops, turns toward Sally, draws back her arm and rakes it forward',
  },
  {
    type: 'nicor',
    group: 'Hazards',
    name: 'Nicor',
    unique: false,
    size: [2, 1],
    toggle: 'dir',
    hint: 'A water-monster swimming back and forth through the mere, turning where the water ends',
  },
  {
    type: 'merefire',
    group: 'Hazards',
    name: 'Fire on the flood',
    unique: false,
    size: [1, 1],
    hint: 'Place it on the top row of the water: it drifts back and forth along the surface',
  },
  {
    type: 'grendel',
    group: 'Set pieces',
    name: 'Grendel (dead)',
    unique: true,
    size: [4, 1],
    hint: 'Grendel lying dead in his mother\u2019s hall (scenery)',
  },
  {
    type: 'hallfire',
    group: 'Set pieces',
    name: 'Hall fire',
    unique: false,
    size: [1, 1],
    hint: 'The fire burning in the hall under the mere (scenery)',
  },
  {
    type: 'frosttree',
    group: 'Set pieces',
    name: 'Frost-hung tree',
    unique: false,
    size: [2, 3],
    toggle: 'dir',
    hint: 'A tree leaning out over the water, hung with frost (scenery). Click again to lean it the other way',
  },
  {
    type: 'annwncauldron',
    group: 'Set pieces',
    name: 'Cauldron of Annwn',
    unique: true,
    size: [2, 1],
    hint: 'The cauldron of the Chief of Annwn, with the nine maidens round it. When Sally lifts it every brazier and her torch go out; its own fire shows the bridges close to her. Carry it to Prydwen to end the level (with \u201cPrydwen sails from Annwn\u201d)',
  },
  {
    type: 'prydwen',
    group: 'Set pieces',
    name: 'Prydwen',
    unique: true,
    size: [4, 3],
    hint: 'Arthur\u2019s ship, moored. Bring the cauldron aboard to end the level',
  },
  {
    type: 'bluebrazier',
    group: 'Set pieces',
    name: 'Blue brazier',
    unique: false,
    size: [1, 1],
    toggle: 'variant',
    variants: 2,
    hint: 'A lit brazier lights Sally\u2019s torch (seven seconds) and holds the spirit bridges near it. Touch an unlit one with a burning torch to light it. Click again to start it lit or unlit',
  },
  {
    type: 'glasswarden',
    group: 'Hazards',
    name: 'Glass-fort sentinel',
    unique: false,
    size: [1, 2],
    toggle: 'dir',
    hint: 'An armoured statue of the glass fort. Its eyes gather light, then it fires a slow beam across until stone or glass stops it. Click again to face it the other way; its timing is set by its place in the level',
  },
  {
    type: 'gweir',
    group: 'Set pieces',
    name: 'Gweir',
    unique: true,
    size: [1, 1],
    hint: 'The prisoner in his heavy chain in Caer Siddi, singing (scenery)',
  },
  {
    type: 'greatalder',
    group: 'Set pieces',
    name: 'Great Alder',
    unique: true,
    size: [3, 6],
    hint: 'First in the line of battle. Bring it every sprig of alder to end the level (with \u201cThe trees march for Gwydion\u201d)',
  },
  {
    type: 'aldersprig',
    group: 'Collectables',
    name: 'Sprig of alder',
    unique: false,
    size: [1, 1],
    hint: 'Collect them all for the Great Alder',
  },
  {
    type: 'treemark',
    group: 'Set pieces',
    name: 'Gwydion\u2019s mark',
    unique: false,
    size: [1, 1],
    toggle: 'variant',
    variants: 3,
    hint: 'A spiral cut in the bark. Sally touches it and it glows for five seconds, and every living branch of its colour (green, gold, silver) reaches out. Click again to change colour',
  },
  {
    type: 'livingbranch',
    group: 'Set pieces',
    name: 'Living branch',
    unique: false,
    size: [1, 1],
    toggle: 'variant',
    variants: 15,
    hint: 'Place it beside a trunk: it grows out away from the trunk, 2 to 6 tiles, while a mark of its colour is lit, then draws back. Click again to cycle colour (green, gold, silver) and length',
  },
  {
    type: 'annwnhound',
    group: 'Hazards',
    name: 'Hound of Annwn',
    unique: false,
    size: [2, 1],
    toggle: 'dir',
    hint: 'White with red ears. Runs along its bough, turns at walls and drops, and leaps gaps up to four tiles wide. Click again to start it the other way',
  },
  {
    type: 'thorncreeper',
    group: 'Hazards',
    name: 'Thorn-creeper',
    unique: false,
    size: [1, 1],
    toggle: 'variant',
    variants: 5,
    hint: 'A knot of Arawn\u2019s briars rolling back and forth, 2 to 6 tiles either side of where it starts, turning sooner at walls and edges. Click again to change how far it rolls',
  },
  {
    type: 'sluicewheel',
    group: 'Set pieces',
    name: 'Sluice wheel',
    unique: false,
    size: [2, 2],
    hint: 'An iron wheel on the sea-wall; Sally hauls on it (hold Up) to shut its sluice. Shut them all to end the level (with \u201cThe bells of Cantre\u2019r Gwaelod\u201d). Any setting \u201cgwaelod\u201d level has the rising tide',
  },
  {
    type: 'bronzelever',
    group: 'Set pieces',
    name: 'Bronze lever',
    unique: false,
    size: [1, 1],
    hint: 'Sally pulls it (Up) to open a drain under the wall: the tide falls back a few feet. Once only',
  },
  {
    type: 'belltower',
    group: 'Set pieces',
    name: 'Bell tower',
    unique: true,
    size: [2, 4],
    hint: 'The bells of Cantre\u2019r Gwaelod, which ring on under the sea',
  },
  {
    type: 'scathgate',
    group: 'Set pieces',
    name: 'Gate of D\u00fan Sc\u00e1ith',
    unique: true,
    size: [3, 3],
    hint: 'Sc\u00e1thach\u2019s gate. Carry every ogham stave to it, one at a time, to end the level (with \u201cThe salmon leap\u201d)',
  },
  {
    type: 'stave',
    group: 'Set pieces',
    name: 'Ogham stave',
    unique: false,
    size: [1, 1],
    hint: 'Carried one at a time to the gate of D\u00fan Sc\u00e1ith',
  },
  {
    type: 'leapbridge',
    group: 'Set pieces',
    name: 'Bridge of the Leaps',
    toggle: 'variant',
    variants: 6,
    unique: false,
    size: [2, 1],
    hint: 'Its pivot is at the right edge of this cell, on the top of its row. 3\u20138 tiles each side (click to change). Tips toward the end Sally is on, slides her downhill, and throws her back the way she came if she lingers on a steep end',
  },
  {
    type: 'phantom',
    group: 'Guardians',
    name: 'Phantom warrior',
    toggle: 'dir',
    unique: false,
    size: [1, 2],
    hint: 'Gathers out of the mist, drives its spear the way it faces, then fades',
  },
  {
    type: 'greatanvil',
    group: 'Set pieces',
    name: 'Culann\u2019s anvil',
    unique: true,
    size: [2, 2],
    hint: 'Culann the smith works here. Bring him every iron ingot to end the level (with \u201cThe Hound of Culann\u201d)',
  },
  {
    type: 'ironingot',
    group: 'Set pieces',
    name: 'Iron ingot',
    unique: false,
    size: [1, 1],
    hint: 'Carried one at a time to Culann\u2019s anvil. While carrying iron, Sally\u2019s jumps are lower and shorter',
  },
  {
    type: 'bellows',
    group: 'Set pieces',
    name: 'Bellows',
    toggle: 'variant',
    variants: 2,
    unique: false,
    size: [2, 1],
    hint: 'Jump onto it to pump it: Iron Gate I tiles (or II: click to change) glow and slide open for 12 seconds',
  },
  {
    type: 'swinganvil',
    group: 'Set pieces',
    name: 'Swinging anvil',
    toggle: 'variant',
    variants: 6,
    unique: false,
    size: [1, 1],
    hint: 'Place at its pivot, under the roof. Swings on a chain 3\u20138 tiles long (click to change); Sally can ride its face. Facing left swings opposite to facing right',
  },
  {
    type: 'crucible',
    group: 'Guardians',
    name: 'Crucible',
    toggle: 'variant',
    variants: 4,
    unique: false,
    size: [1, 1],
    hint: 'Hangs from the tile above and pours a gobbet of slag on a fixed beat; click to shift its beat',
  },
  {
    type: 'hound',
    group: 'Guardians',
    name: 'The Hound of Culann',
    toggle: 'dir',
    unique: true,
    size: [2, 2],
    hint: 'Crouches, then lunges the whole length of its floor, skids, turns, and crouches again',
  },
  {
    type: 'carraig',
    group: 'Set pieces',
    name: 'Carraig na Rón',
    unique: true,
    size: [4, 1],
    hint: 'The Seal Rock, where the swans gather as their feathers are found. Reach it once all four are there to end the level (with \u201cUnder Fionnuala\u2019s wings\u201d)',
  },
  {
    type: 'feather',
    group: 'Set pieces',
    name: 'Silver feather',
    toggle: 'variant',
    variants: 4,
    unique: false,
    size: [1, 1],
    hint: 'A feather of one of the children of Lir: Fionnuala, Aodh, Fiachra or Conn (click to change). Taking it sends that swan home to Carraig na Rón',
  },
  {
    type: 'floe',
    group: 'Set pieces',
    name: 'Ice floe',
    toggle: 'variant',
    variants: 6,
    unique: false,
    size: [2, 1],
    hint: 'Place on the row just above the water, at the left end of its drift. Drifts right and back 1\u20136 tiles (click to change)',
  },
  {
    type: 'icicle',
    group: 'Guardians',
    name: 'Icicle',
    unique: false,
    size: [1, 1],
    hint: 'Place under rock or ice. Shakes loose when Sally passes beneath, falls, and grows again',
  },
  {
    type: 'cauldron',
    group: 'Set pieces',
    name: 'The Dagda\u2019s Cauldron',
    unique: true,
    size: [4, 2],
    hint: 'Reach it once every strain stone has heard its strain, to end the level (with \u201cThe Cauldron fills\u201d)',
  },
  {
    type: 'harp',
    group: 'Set pieces',
    name: 'Uaithne, the Dagda\u2019s harp',
    unique: true,
    size: [1, 2],
    hint: 'Hangs on the wall. Once Sally has it, Z or Shift plays the next strain: sorrow, joy, sleep, and round again. Sorrow, Joy and Sleep Stone tiles hold only while their strain sounds',
  },
  {
    type: 'strainstone',
    group: 'Set pieces',
    name: 'Standing stone of a strain',
    toggle: 'variant',
    variants: 3,
    unique: false,
    size: [1, 2],
    hint: 'Wakes when its strain is played beside it. Click again to change which: sorrow / joy / sleep. When all have woken, the Sanctum Seal tiles open',
  },
  {
    type: 'lightfall',
    group: 'Set pieces',
    name: 'Fall of golden light',
    toggle: 'variant',
    variants: 2,
    unique: false,
    size: [1, 1],
    hint: 'Place at its spout: it pours straight down to the first solid tile. In it Sally sinks slowly and lands unhurt, and cannot jump across. Click again to make it two tiles wide',
  },
  {
    type: 'plate',
    group: 'Set pieces',
    name: 'Pressure plate',
    toggle: 'dir',
    unique: false,
    size: [1, 1],
    hint: 'Standing on it lays its moonbeam (Moonbeam I, or II when flipped) across the gap; the beam holds for seven seconds after she steps off',
  },
  {
    type: 'sandstair',
    group: 'Set pieces',
    name: 'Sand-clock stair',
    toggle: 'dir',
    unique: false,
    size: [2, 1],
    hint: 'Place on the tile row of its bottom step. Four steps rise two tiles up and two across (click to flip which way); sand fills them from the bottom, they stand full, then drain from the top. In the level file, "phase" (0 to 1) sets its place in the cycle',
  },
  {
    type: 'sarcophagus',
    group: 'Set pieces',
    name: 'Sarcophagus of Unas',
    unique: true,
    size: [3, 1],
    hint: 'Bring every jar of oil here to end the level (with \u201cA staircase to the sky\u201d)',
  },
  {
    type: 'bier',
    group: 'Set pieces',
    name: 'The bier of Osiris',
    unique: true,
    size: [4, 1],
    hint: 'A lion couch with Isis kneeling at the head and Nephthys at the foot. Bring every piece from the reliquaries here to end the level (with \u201cThe lament\u201d)',
  },
  {
    type: 'obelisk',
    group: 'Set pieces',
    name: 'Obelisk',
    unique: false,
    size: [1, 4],
    hint: 'Touch it to swap the portcullises: Portcullis I tiles rise and Portcullis II fall, or the other way about',
  },
  {
    type: 'barque',
    group: 'Set pieces',
    name: 'The night barque of Ra',
    unique: true,
    size: [12, 1],
    hint: 'Place on the row Sally stands on: the deck runs 12 tiles to the right, with Ra\u2019s shrine and Isis at the prow. It sits stranded and never moves',
  },
  {
    type: 'brazier',
    group: 'Set pieces',
    name: 'Solar Brazier',
    unique: true,
    size: [1, 2],
    hint: 'Ra\u2019s fire. Akh-light tiles hold only inside its light, which slowly shrinks. Sally rekindles it by touching it',
  },
  {
    type: 'apophis',
    group: 'Guardians',
    name: 'Apophis',
    unique: true,
    size: [15, 1],
    hint: 'Place on the sandbank row, at his tail. Three coils rise and fall along the next 12 tiles; his head rears at the far end. He drinks the light, and strikes at whoever stands on his coils. Two knives pin each coil',
  },
  {
    type: 'sentinel',
    group: 'Guardians',
    name: 'Bronze sentinel',
    toggle: 'dir',
    unique: false,
    size: [1, 2],
    hint: 'Paces its ledge end to end. Slow in the strain of sorrow, quick in joy, asleep (and harmless) in sleep',
  },
  {
    type: 'wraith',
    group: 'Guardians',
    name: 'Druid wraith',
    unique: false,
    size: [1, 2],
    hint: 'Glides down and up from where it is placed, eight tiles by default ("range" in the level file)',
  },
  {
    type: 'cobra',
    group: 'Guardians',
    name: 'Cobra',
    toggle: 'dir',
    unique: false,
    size: [1, 2],
    hint: 'Rises from its hole, rears, strikes at anything just in front of it, and sinks back. Click to flip which way it faces',
  },
  {
    type: 'setbeast',
    group: 'Guardians',
    name: 'Set-animal',
    toggle: 'dir',
    unique: false,
    size: [1, 2],
    hint: 'Prowls back and forth; turns at walls, ledge ends and portcullises',
  },
  {
    type: 'ammit',
    group: 'Guardians',
    name: 'Ammit',
    unique: true,
    size: [3, 2],
    hint: 'The Devourer paces the floor beneath the scale, and lunges at a pan that sinks too far',
  },
  {
    type: 'pedestal',
    group: 'Set pieces',
    name: 'Pedestal at the garden gate',
    unique: true,
    size: [1, 2],
    hint: 'Bring every golden apple here to end the level',
  },
  {
    type: 'dial',
    group: 'Set pieces',
    name: 'Lunar sundial',
    unique: false,
    size: [1, 1],
    toggle: 'variant',
    variants: 2,
    hint: 'Press UP beside it to turn its moon: every starlight bridge of its colour shines solid for 10 seconds. Click again to switch silver or gold',
  },
  {
    type: 'ladon',
    group: 'Guardians',
    name: 'Ladon',
    unique: true,
    size: [4, 1],
    hint: 'Place at the foot of the tree\u2019s trunk: the sleepless serpent coils up it. His heads breathe where you place Ladon\u2019s breath',
  },
  {
    type: 'loom',
    group: 'Set pieces',
    name: 'Arachne\u2019s loom',
    unique: true,
    size: [5, 4],
    hint: 'Arachne weaving. Bring every spool here to finish her tapestry and end the level',
  },
  {
    type: 'ship',
    group: 'Set pieces',
    name: 'Ship of Odysseus',
    unique: true,
    size: [8, 1],
    hint: 'Its deck rises and falls with Charybdis, if there is one. Bring every coil of rope to the mast, or every oar aboard, to end the level',
  },
  {
    type: 'charybdis',
    group: 'Hazards',
    name: 'Charybdis',
    unique: true,
    size: [1, 1],
    hint: 'The whirlpool. Every open column above the bottom row becomes sea that drains away, then surges up, on a steady cycle',
  },
  {
    type: 'statue',
    group: 'Set pieces',
    name: 'Statue',
    unique: false,
    size: [1, 2],
    toggle: 'variant',
    variants: 4,
    hint: 'One who looked at Medusa. Hides Sally from her gaze. Click again to change the pose',
  },
  {
    type: 'tantalus',
    group: 'Set pieces',
    name: 'Tantalus',
    unique: false,
    size: [1, 2],
    hint: 'Stands in his pool, reaching for fruit that pulls away. Scenery',
  },
  {
    type: 'torch',
    group: 'Set pieces',
    name: 'Torch',
    unique: false,
    size: [1, 1],
    hint: 'A wall torch: lights the dark in torchlit (Labyrinth) levels',
  },
  {
    type: 'relic',
    group: 'Collectables',
    name: 'Relic',
    unique: false,
    size: [1, 1],
    hint: 'Collect them all to open the exit',
  },
  {
    type: 'seed',
    group: 'Collectables',
    name: 'Pomegranate seed',
    unique: false,
    size: [1, 1],
    hint: 'Offer them all at the thrones (or just collect them if there are no thrones)',
  },
  {
    type: 'obol',
    group: 'Collectables',
    name: 'Obol',
    unique: false,
    size: [1, 1],
    hint: "Silver coin: Charon's fare",
  },
  {
    type: 'fruit',
    group: 'Collectables',
    name: 'Fruit of Tantalus',
    unique: false,
    size: [1, 1],
    hint: 'Drifts away when Sally comes near. Corner it against a wall. Collect them all to open the exit',
  },
  {
    type: 'sandals',
    group: 'Collectables',
    name: 'Winged sandals',
    unique: true,
    size: [1, 1],
    hint: 'Gift of the nymphs: Sally jumps higher once she has them',
  },
  {
    type: 'shield',
    group: 'Collectables',
    name: 'Polished shield',
    unique: true,
    size: [1, 1],
    hint: 'Gift of Athena: hold SHIFT to raise it and walk backwards, safe from the gaze',
  },
  {
    type: 'helm',
    group: 'Collectables',
    name: 'Helm of Darkness',
    unique: true,
    size: [1, 1],
    hint: 'Gift of Hades. Perseus will need it',
  },
  {
    type: 'ingot',
    group: 'Collectables',
    name: 'Ingot',
    unique: false,
    size: [1, 1],
    toggle: 'variant',
    variants: 4,
    hint: 'Bronze, tin, gold or silver (click again to change). Heavy: Sally carries one at a time to the forge',
  },
  {
    type: 'rope',
    group: 'Collectables',
    name: 'Coil of rope',
    unique: false,
    size: [1, 1],
    hint: 'Sally can carry every coil at once. Take them to the ship\u2019s mast',
  },
  {
    type: 'scarab',
    group: 'Collectables',
    name: 'Heart scarab',
    unique: false,
    size: [1, 1],
    hint: 'Sally can carry every scarab at once. Lay them on the right-hand pan of the great scale, by the heart',
  },
  {
    type: 'spear',
    group: 'Collectables',
    name: 'Spear of Lugh',
    unique: true,
    size: [1, 1],
    hint: 'One of the Four Treasures. Carry it to the Lia F\u00e1il',
  },
  {
    type: 'sword',
    group: 'Collectables',
    name: 'Sword of Nuada',
    unique: true,
    size: [1, 1],
    hint: 'One of the Four Treasures, the Sword of Light. Carry it to the Lia F\u00e1il',
  },
  {
    type: 'oil',
    group: 'Collectables',
    name: 'Sacred oil',
    unique: false,
    size: [1, 1],
    hint: 'One of the Seven Sacred Oils. Sally carries any number to the sarcophagus',
  },
  {
    type: 'reliquary',
    group: 'Collectables',
    name: 'Reliquary',
    unique: false,
    size: [1, 1],
    hint: 'A little shrine holding a piece of Osiris. Sally carries any number to the bier',
  },
  {
    type: 'knife',
    group: 'Collectables',
    name: 'Knife',
    unique: false,
    size: [1, 1],
    hint: 'Sally can carry every knife at once. Drive them into Apophis\u2019s coils: two in each',
  },
  {
    type: 'apple',
    group: 'Collectables',
    name: 'Golden apple',
    unique: false,
    size: [1, 1],
    hint: 'Sally can carry every apple at once. Take them to the pedestal at the garden gate',
  },
  {
    type: 'spool',
    group: 'Collectables',
    name: 'Spool of Tyrian thread',
    unique: false,
    size: [1, 1],
    hint: 'Sally can carry every spool at once. Take them to Arachne\u2019s loom',
  },
  {
    type: 'oar',
    group: 'Collectables',
    name: 'Oar',
    unique: false,
    size: [1, 1],
    hint: 'Sally can carry every oar at once. Take them to the ship\u2019s deck',
  },
  {
    type: 'wax',
    group: 'Collectables',
    name: 'Beeswax',
    unique: false,
    size: [1, 1],
    hint: 'Ears stopped, as Odysseus\u2019s crew stopped theirs: the Sirens\u2019 song has no hold for 8 seconds',
  },
  {
    type: 'labrys',
    group: 'Collectables',
    name: 'Labrys',
    unique: false,
    size: [1, 1],
    hint: 'The bronze double axe of Knossos. Collect them all to open the exit',
  },
  {
    type: 'skeleton',
    group: 'Guardians',
    name: 'Skeleton',
    unique: false,
    size: [1, 2],
    toggle: 'dir',
    hint: 'Patrols left/right. Click again to flip direction',
  },
  {
    type: 'shade',
    group: 'Guardians',
    name: 'Shade',
    unique: false,
    size: [1, 2],
    toggle: 'dir',
    hint: 'Drifts up/down through platforms, turning at solid tiles. Click again to flip',
  },
  {
    type: 'cerberus',
    group: 'Guardians',
    name: 'Cerberus',
    unique: false,
    size: [2, 2],
    toggle: 'dir',
    hint: 'Chained. Lunges only when Sally heads for the exit, then rests. Click again to face the other way',
  },
  {
    type: 'sisyphus',
    group: 'Hazards',
    name: 'Sisyphus',
    unique: false,
    size: [2, 2],
    toggle: 'dir',
    hint: 'Pushes his boulder; it breaks loose and rolls, bouncing off walls and dropping off ledges. Click again to flip which way it rolls',
  },
  {
    type: 'geyser',
    group: 'Hazards',
    name: 'Lava geyser',
    unique: false,
    size: [1, 1],
    toggle: 'variant',
    variants: 4,
    hint: 'A floor grate that erupts on a strict beat. Click again to shift its timing by a quarter beat',
  },
  {
    type: 'wheel',
    group: 'Hazards',
    name: "Ixion's wheel",
    unique: false,
    size: [4, 4],
    toggle: 'dir',
    hint: 'A burning wheel turning in the dark: its three fires kill. Click again to reverse its spin',
  },
  {
    type: 'medusa',
    group: 'Guardians',
    name: 'Medusa',
    unique: false,
    size: [2, 2],
    toggle: 'dir',
    hint: 'Rests, wakes, then gazes the way she faces. Anyone in her sight who faces her turns to stone. She turns about after each gaze',
  },
  {
    type: 'maiden',
    group: 'Guardians',
    name: 'Golden maiden',
    unique: false,
    size: [2, 2],
    toggle: 'dir',
    hint: 'Hephaestus\u2019s automaton. Patrols, and thrusts her spear on a steady rhythm. Click again to flip',
  },
  {
    type: 'siren',
    group: 'Guardians',
    name: 'Siren',
    unique: false,
    size: [2, 2],
    toggle: 'dir',
    hint: 'Sings. Within 15 tiles, with no solid tile in the way, the song pulls Sally towards her; touching her is fatal. Click again to face the other way',
  },
  {
    type: 'scylla',
    group: 'Guardians',
    name: 'Scylla\u2019s cave',
    unique: true,
    size: [3, 3],
    hint: 'High in the cliff. Each of Scylla\u2019s heads strikes out from here',
  },
  {
    type: 'scribe',
    group: 'Hazards',
    name: 'Ibis-headed scribe',
    unique: false,
    size: [1, 2],
    toggle: 'dir',
    hint: 'One of Thoth\u2019s scribes: raises his reed pen, then fires a beam of ink-light across the hall until it meets stone. Scribes facing left and right take turns. Click again to face the other way',
  },
  {
    type: 'breath',
    group: 'Hazards',
    name: 'Ladon\u2019s breath',
    unique: false,
    size: [1, 1],
    toggle: 'dir',
    hint: 'Beside the trunk, on a bough: a head breathes burning venom four tiles along it. Boughs take turns, by side and height. Click again to face the other way',
  },
  {
    type: 'bramble',
    group: 'Hazards',
    name: 'Brambles',
    unique: false,
    size: [1, 1],
    toggle: 'dir',
    hint: 'Thorns creep along this platform, up to five tiles, while Sally is away from it, and wither back while she stands on it. Click again to grow the other way',
  },
  {
    type: 'spider',
    group: 'Hazards',
    name: 'Spider',
    unique: false,
    size: [1, 1],
    toggle: 'variant',
    variants: 4,
    hint: 'Place it at the lowest point of its drop: it waits at the top of the screen, drops fast on its line, hangs, then climbs back. Click again to change its timing',
  },
  {
    type: 'shuttle',
    group: 'Hazards',
    name: 'Flying shuttle',
    unique: false,
    size: [1, 1],
    toggle: 'variant',
    variants: 4,
    hint: 'Flies back and forth along a loom track from here, at ankle height: jump it. Click again for a track of 4, 6, 8 or 10 tiles',
  },
  {
    type: 'head',
    group: 'Hazards',
    name: 'Scylla\u2019s head',
    unique: false,
    size: [1, 1],
    toggle: 'variant',
    variants: 4,
    hint: 'Where one of Scylla\u2019s six heads bites, darting out from her cave. Click again to change its timing',
  },
  {
    type: 'minotaur',
    group: 'Guardians',
    name: 'Minotaur',
    unique: false,
    size: [2, 2],
    toggle: 'dir',
    hint: 'Patrols his floor. Spots Sally ahead, paws the ground, charges, and stuns himself on walls. Tramples Ariadne\u2019s thread',
  },
]

export const entityDef = (type) => ENTITY_TYPES.find((t) => t.type === type)

/** Cells an entity covers. */
export function footprint(en) {
  const [w, h] = entityDef(en.type)?.size ?? [1, 1]
  return { c0: en.c, c1: en.c + w - 1, r0: en.r - h + 1, r1: en.r }
}

export function blankLevel(name = 'Untitled') {
  const tiles = []
  for (let r = 0; r < ROWS; r++) {
    tiles.push(r === ROWS - 1 ? 'd'.repeat(COLS) : EMPTY.repeat(COLS))
  }
  return {
    name,
    setting: 'storm',
    intro: '',
    tiles,
    entities: [
      { type: 'spawn', c: 2, r: ROWS - 2 },
      { type: 'exit', c: COLS - 4, r: ROWS - 2 },
    ],
  }
}

/** Repair anything missing or the wrong size (e.g. after importing). */
export function normaliseLevel(raw) {
  const lvl = {
    name: raw?.name || 'Untitled',
    setting: SETTINGS.some((s) => s.id === raw?.setting) ? raw.setting : 'storm',
    intro: typeof raw?.intro === 'string' ? raw.intro : '',
    cutscene: CUTSCENES.some((c) => c.id === raw?.cutscene) ? raw.cutscene : '',
    rev: Number.isInteger(raw?.rev) ? raw.rev : 1,
    tiles: [],
    entities: [],
  }
  for (let r = 0; r < ROWS; r++) {
    let row = (raw?.tiles?.[r] ?? '').slice(0, COLS).padEnd(COLS, EMPTY)
    row = [...row].map((ch) => (TILE_BY_CODE[ch] ? ch : EMPTY)).join('')
    lvl.tiles.push(row)
  }
  for (const e of raw?.entities ?? []) {
    if (entityDef(e.type) && inBounds(e.c, e.r)) lvl.entities.push({ ...e })
  }
  return lvl
}

export const inBounds = (c, r) => c >= 0 && c < COLS && r >= 0 && r < ROWS

export function getTile(level, c, r) {
  return inBounds(c, r) ? level.tiles[r][c] : EMPTY
}

export function setTile(level, c, r, code) {
  if (!inBounds(c, r)) return false
  const row = level.tiles[r]
  if (row[c] === code) return false
  level.tiles[r] = row.slice(0, c) + code + row.slice(c + 1)
  return true
}

export function cloneLevel(level) {
  return JSON.parse(JSON.stringify(level))
}

const isWater = (code) => TILE_BY_CODE[code]?.behaviour === 'hazard' && (code === '~' || code === 'l')

/** The water span a ferry at (c, r) can travel along: [leftCol, rightCol] for its left edge. */
export function ferryRoute(level, en) {
  const r = en.r + 1
  if (!isWater(getTile(level, en.c, r))) return null
  let a = en.c,
    b = en.c
  while (isWater(getTile(level, a - 1, r))) a--
  while (isWater(getTile(level, b + 1, r))) b++
  if (b - a + 1 < 3) return null
  return [a, b - 2]
}

/** Basic checks shown in the editor before test-playing. */
export function validateLevel(level) {
  const problems = []
  const count = (type) => level.entities.filter((e) => e.type === type).length
  if (!count('spawn')) problems.push('No start placed for Sally')
  if (
    !count('exit') &&
    !count('ship') &&
    !count('loom') &&
    !count('pedestal') &&
    !count('scale') &&
    !count('apophis') &&
    !count('bier') &&
    !count('sarcophagus') &&
    !count('liafail') &&
    !count('cauldron') &&
    !count('carraig') &&
    !count('greatanvil') &&
    !count('scathgate') &&
    !count('salmon') &&
    !count('sluicewheel') &&
    !count('greatalder') &&
    !count('annwncauldron') &&
    !count('giantsword') &&
    !count('kingsgold') &&
    !count('weland') &&
    !count('balmung')
  )
    problems.push('No exit placed')
  if (count('scale') && !count('scarab')) problems.push('A scale but no heart scarabs')
  if (count('scarab') && !count('scale')) problems.push('Scarabs but no scale to lay them on')
  if (count('liafail') && !count('spear') && !count('sword'))
    problems.push('The Lia F\u00e1il but no treasures to set before it')
  if ((count('spear') || count('sword')) && !count('liafail'))
    problems.push('A treasure but no Lia F\u00e1il to bring it to')
  if (count('kingsgold') && !count('hoardcup') && !count('hoarddish') && !count('goldstandard'))
    problems.push('The barrow\u2019s mouth but no gold to bring to it')
  if ((count('hoardcup') || count('hoarddish') || count('goldstandard')) && !count('kingsgold'))
    problems.push('Gold of the hoard but no barrow\u2019s mouth to bring it to')
  if (count('alberich') && !count('bloodpool'))
    problems.push('Alberich but no pool of the dragon\u2019s blood: he can never be mastered')
  if (count('balmung') && !count('nibhoard')) problems.push('Balmung but no hoard')
  if (count('weland') && !count('egilfeather')) problems.push('Weland but no feathers to bring him')
  if (count('egilfeather') && !count('weland')) problems.push('Feathers but no Weland to bring them to')
  if ((count('hoistcage') || count('hoistanvil')) && !count('winch') && !count('hoistcage'))
    problems.push('Anvils on chains but no winch to work them')
  if (count('wyrm') && !count('firelane')) problems.push('The dragon but no fire lanes: it will never breathe')
  if (count('salmon') && !count('well')) problems.push('The salmon but no well for it to leap to')
  if (count('well') && !count('salmon')) problems.push('A well but no salmon')
  if (count('scathgate') && !count('stave')) problems.push('Sc\u00e1thach\u2019s gate but no staves to bring her')
  if (count('stave') && !count('scathgate')) problems.push('Ogham staves but no gate to bring them to')
  if (count('greatanvil') && !count('ironingot')) problems.push('Culann\u2019s anvil but no iron ingots to bring him')
  if (count('ironingot') && !count('greatanvil')) problems.push('Iron ingots but no anvil to bring them to')
  if (count('carraig') && !count('feather'))
    problems.push('Carraig na Rón but no feathers: the swans will never gather')
  if (count('feather') && !count('carraig')) problems.push('Feathers but no Carraig na Rón for the swans to fly to')
  if (count('cauldron') && !count('strainstone'))
    problems.push('The Cauldron but no strain stones: its sanctum will never open')
  if (count('strainstone') && !count('harp')) problems.push('Strain stones but no harp to play their strains')
  if (count('strainstone') && !count('cauldron')) problems.push('Strain stones but no Cauldron for them to open')
  if (count('sarcophagus') && !count('oil')) problems.push('A sarcophagus but no oils to bring to it')
  if (count('oil') && !count('sarcophagus')) problems.push('Oils but no sarcophagus to bring them to')
  if (count('bier') && !count('reliquary')) problems.push('A bier but no reliquaries: nothing to bring to it')
  if (count('reliquary') && !count('bier')) problems.push('Reliquaries but no bier to bring the pieces to')
  if (count('apophis') && count('knife') < 6) problems.push('Apophis needs six knives: two for each coil')
  if (count('knife') && !count('apophis')) problems.push('Knives but no Apophis to bind')
  if (count('apophis') && !count('brazier')) problems.push('Apophis but no brazier: the akh-light will never hold')
  if (count('pedestal') && !count('apple')) problems.push('A pedestal but no golden apples')
  if (count('apple') && !count('pedestal')) problems.push('Golden apples but no pedestal to take them to')
  if (count('breath') && !count('ladon')) problems.push('Ladon\u2019s breath but no Ladon')
  if (count('loom') && !count('spool')) problems.push('A loom but no spools of thread')
  if (count('spool') && !count('loom')) problems.push('Spools but no loom to take them to')
  if (count('ship') && !count('rope') && !count('oar')) problems.push('A ship but no rope or oars to bring to it')
  if ((count('rope') || count('oar')) && !count('ship')) problems.push('Rope or oars but no ship to take them to')
  if (count('head') && !count('scylla')) problems.push('Scylla\u2019s heads but no cave for them')
  if (count('thrones') && !count('seed')) problems.push('Thrones but no seeds to offer')
  for (const f of level.entities.filter((e) => e.type === 'ferry')) {
    if (!ferryRoute(level, f)) problems.push(`Ferry at ${f.c},${f.r} isn't sitting just above water`)
  }
  if (count('ferry') && !count('obol')) problems.push('A ferry but no obols to pay Charon')
  if (
    ![
      'relic',
      'seed',
      'labrys',
      'fruit',
      'eurydice',
      'sandals',
      'shield',
      'helm',
      'ingot',
      'rope',
      'oar',
      'spool',
      'apple',
      'scarab',
      'knife',
      'reliquary',
      'oil',
      'spear',
      'sword',
      'strainstone',
      'feather',
      'ironingot',
      'stave',
      'goldnut',
      'salmon',
      'sluicewheel',
      'aldersprig',
      'annwncauldron',
      'giantsword',
      'kingsgold',
      'weland',
      'balmung',
      'nibhoard',
    ].some((t) => count(t))
  )
    problems.push('Nothing to collect – the exit starts open')
  if (count('forge') && !count('ingot')) problems.push('A forge but no ingots to bring to it')
  if (count('ingot') && !count('forge')) problems.push('Ingots but no forge to take them to')
  if (count('gear') && !count('gong')) problems.push('Gears but no gong: they can never change direction')
  if (level.setting === 'labyrinth' && !count('torch'))
    problems.push('Torchlit level with no torches: only Sally\u2019s own light')
  return problems
}
