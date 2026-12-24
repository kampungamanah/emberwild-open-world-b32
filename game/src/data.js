// Emberwild world data: six zones, fourteen chained quests, twelve folk and
// beasts, seven treasure kinds. World coordinates are 3200 x 2400 units.

export const WORLD = { w: 3200, h: 2400 };

export const ZONES = [
  { id: 'savanna', name: 'Amber Savanna',   x: 0,    y: 900,  w: 1150, h: 1500, ground: '#e9b84e', ground2: '#dd9f33', label: [470, 2050] },
  { id: 'river',   name: 'Teal Riverlands', x: 0,    y: 0,    w: 1500, h: 900,  ground: '#8fc95e', ground2: '#74b34a', label: [620, 210] },
  { id: 'grove',   name: 'Acacia Grove',    x: 1150, y: 900,  w: 950,  h: 1500, ground: '#c9a13f', ground2: '#b3892f', label: [1600, 2150] },
  { id: 'mesa',    name: 'Red Mesa',        x: 1500, y: 0,    w: 1700, h: 1150, ground: '#d97b4a', ground2: '#c4633a', label: [2450, 230] },
  { id: 'salt',    name: 'Salt Flats',      x: 2100, y: 1150, w: 1100, h: 700,  ground: '#f2e7cd', ground2: '#e3d3ab', label: [2650, 1280] },
  { id: 'oasis',   name: 'Ember Oasis',     x: 2100, y: 1850, w: 1100, h: 550,  ground: '#5fb877', ground2: '#49a562', label: [2620, 2320] },
];

export function zoneAt(x, y) {
  // Oasis and salt win over the broader mesa/grove rectangles where they overlap.
  for (const id of ['oasis', 'salt', 'mesa', 'grove', 'river', 'savanna']) {
    const z = ZONES.find((v) => v.id === id);
    if (x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h) return z;
  }
  return ZONES[0];
}

// The Amber Road: a dotted route crossing every zone, village to oasis.
export const ROAD = [
  [420, 1620], [700, 1450], [760, 1150], [700, 820], [900, 560], [1250, 470],
  [1650, 520], [2050, 430], [2380, 560], [2520, 900], [2620, 1250],
  [2560, 1580], [2680, 1920], [2750, 2100],
];

export const LANDMARKS = [
  { name: 'Ember Village', x: 420, y: 1620, icon: '⌂' },
  { name: 'Old Bridge', x: 760, y: 1150, icon: '≋' },
  { name: 'Ferryman Dock', x: 900, y: 560, icon: '⚓' },
  { name: 'Petra Forge', x: 2050, y: 430, icon: '⚒' },
  { name: 'Salt Gate', x: 2620, y: 1250, icon: '✧' },
  { name: 'Crown Beacon', x: 2750, y: 2100, icon: '♛' },
];

export const ITEMS = {
  sunfruit: { name: 'Sunfruit',    icon: '🍑', color: '#ff9f43' },
  pearl:    { name: 'River Pearl', icon: '○',  color: '#b8fff2' },
  resin:    { name: 'Acacia Resin',icon: '◆',  color: '#ffd166' },
  flint:    { name: 'Mesa Flint',  icon: '▲',  color: '#5a3a2a' },
  salt:     { name: 'Salt Crystal',icon: '✦',  color: '#ffffff' },
  ember:    { name: 'Ember Shard', icon: '🔥', color: '#ff6b35' },
  seed:     { name: 'Golden Seed', icon: '✿',  color: '#ffe45e' },
};

// Eight named folk. Lines change once their quest moment has passed.
export const NPCS = [
  { id: 'mara', name: 'Elder Mara', role: 'KEEPER OF EMBER VILLAGE', x: 470, y: 1560, color: '#8a3b08', hat: '#f4b942',
    lines: ['The Crown Beacon has been cold for nine dry seasons, traveller.',
            'Gather sunfruit for the road, then follow the Amber Road north. The folk along it will guide you.'],
    after: 'The road remembers kind feet. Go well, and come back with fire.' },
  { id: 'joss', name: 'Ferryman Joss', role: 'KEEPER OF THE TEAL RIVER', x: 920, y: 610, color: '#0d6e5f', hat: '#7fe3d0',
    lines: ['Mind the current — it pulls harder than it looks. Bridges are kinder.',
            'River pearls gather in the shallows. Bring me two and I will mark the mesa trail for you.'],
    after: 'Petra at the forge knows red stone better than anyone alive.' },
  { id: 'petra', name: 'Smith Petra', role: 'FORGE OF THE RED MESA', x: 2080, y: 480, color: '#7a2e1d', hat: '#3a3a3a',
    lines: ['Mesa flint! Good, sharp, honest stone. This will strike a true spark.',
            'Light the trail beacons south of here so the salt road can be walked at dusk.'],
    after: 'Salt gate is south. Do not lick the crystals. Everyone licks the crystals.' },
  { id: 'sef', name: 'Oracle Sef', role: 'VOICE OF THE EMBER OASIS', x: 2620, y: 2010, color: '#4a2a6b', hat: '#ffd166',
    lines: ['I dreamed of your footprints before you made them.',
            'Three ember shards sleep around this oasis. Gather them, and light the Crown.'],
    after: 'The flame is lit. The whole Emberwild can see it. So can I, in dreams.' },
  { id: 'kito', name: 'Trader Kito', role: 'AMBER ROAD MERCHANT', x: 640, y: 1480, color: '#1d5e8c', hat: '#ff9f43',
    lines: ['Golden seeds! Acacia resin! Everything a crossing needs, friend.',
            'Walk over treasures to gather them. Seven kinds grow in these lands — I have tasted most.'],
    after: 'Business is slow since the beacon went cold. You are fixing that, yes?' },
  { id: 'nia', name: 'Herbalist Nia', role: 'ACACIA GROVE HEALER', x: 1520, y: 1560, color: '#2e7d32', hat: '#a5d6a7',
    lines: ['Sunfruit restores your strength. Eat as you walk, traveller.',
            'Rain comes to the grove most afternoons. The trees gossip about it.'],
    after: 'You smell of salt and ember smoke. Nearly there.' },
  { id: 'bram', name: 'Cartographer Bram', role: 'DRAWER OF THE AMBER ROADS', x: 1240, y: 760, color: '#5d4037', hat: '#d7ccc8',
    lines: ['Six lands, one road, zero straight lines. Press M and see my life\'s work.',
            'The minimap keeps north up and trouble visible. Mostly.'],
    after: 'I shall draw a small flame at the oasis when you are done. In gold ink.' },
  { id: 'lulu', name: 'Musician Lulu', role: 'SINGER OF THE SALT FLATS', x: 2480, y: 1420, color: '#ad1457', hat: '#f8bbd0',
    lines: ['The flats sing back if you hum. Try it. The crystals keep the tune.',
            'Your sunstrider is faster than any song. Press R near it to ride.'],
    after: 'I am writing your verse already. It rhymes, mostly.' },
];

// Four beasts: your rideable sunstrider plus three wanderers.
export const BEASTS = [
  { id: 'strider', name: 'Sunstrider', x: 560, y: 1700, color: '#d98a1f', rideable: true, speed: 0 },
  { id: 'fox', name: 'Amber Fox', x: 1000, y: 1900, color: '#e67e22', speed: 55 },
  { id: 'otter', name: 'River Otter', x: 1050, y: 420, color: '#6d4c41', speed: 48 },
  { id: 'goat', name: 'Mesa Goat', x: 2300, y: 760, color: '#bcaaa4', speed: 42 },
];

export const BEACONS = [
  { id: 'b1', name: 'Grove Beacon', x: 1750, y: 1450 },
  { id: 'b2', name: 'Salt Beacon', x: 2380, y: 1180 },
  { id: 'b3', name: 'River Beacon', x: 1150, y: 640 },
  { id: 'b4', name: 'Savanna Beacon', x: 900, y: 2050 },
];

// Fourteen chained quests. kind: talk | collect | visit | ride | beacons | crown
export const QUESTS = [
  { title: 'A Cold Crown',        kind: 'talk',    npc: 'mara',  text: 'Speak with Elder Mara in Ember Village.' },
  { title: 'Fruit for the Road',  kind: 'collect', item: 'sunfruit', n: 3, text: 'Gather 3 Sunfruit in the Amber Savanna.' },
  { title: 'North to the Teal',   kind: 'visit',   zone: 'river', text: 'Follow the Amber Road into the Teal Riverlands.' },
  { title: 'The Ferryman',        kind: 'talk',    npc: 'joss',  text: 'Speak with Ferryman Joss at the dock.' },
  { title: 'Pearls in the Shallows', kind: 'collect', item: 'pearl', n: 2, text: 'Gather 2 River Pearls along the teal river.' },
  { title: 'Ride the Sunstrider', kind: 'ride',    text: 'Mount your Sunstrider (stand close, press R or Ride).' },
  { title: 'Into the Red Mesa',   kind: 'visit',   zone: 'mesa',  text: 'Ride east into the Red Mesa.' },
  { title: 'Honest Stone',        kind: 'collect', item: 'flint', n: 3, text: 'Gather 3 Mesa Flint among the red rocks.' },
  { title: 'The Smith\'s Spark',  kind: 'talk',    npc: 'petra', text: 'Bring the flint to Smith Petra at her forge.' },
  { title: 'Light the Salt Road', kind: 'beacons', n: 2, text: 'Light 2 trail beacons (stand close, press E).' },
  { title: 'White Ground',        kind: 'collect', item: 'salt', n: 2, text: 'Cross the Salt Flats and gather 2 Salt Crystals.' },
  { title: 'The Oracle',          kind: 'talk',    npc: 'sef',   text: 'Speak with Oracle Sef at the Ember Oasis.' },
  { title: 'Three Sleeping Embers', kind: 'collect', item: 'ember', n: 3, text: 'Gather 3 Ember Shards around the oasis.' },
  { title: 'Relight the Crown',   kind: 'crown',   text: 'Light the Crown Beacon (stand close, press E).' },
];

export const DIFFS = [
  { name: 'Wanderer',    heat: 0.45, beast: 0.7, scoreMul: 1, blurb: 'gentle sun, kind road' },
  { name: 'Trailhand',   heat: 0.9,  beast: 1.0, scoreMul: 2, blurb: 'a fair crossing' },
  { name: 'Sunscorched', heat: 1.6,  beast: 1.45, scoreMul: 3, blurb: 'the sun is watching' },
];
