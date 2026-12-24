// Lantern Vale — shared tuning and the named places of the vale.

export const TILE = 40;
export const WORLD_W = 150;
export const WORLD_H = 110;

export const COLORS = {
  ink: '#20303a',
  parchment: '#fff3d6',
  gold: '#ffc857',
  coral: '#ff7a66',
  teal: '#2ec4b6',
  sky: '#8fd8ef',
};

// Every landmark is a real place in the world: the quest chain, the map,
// the compass and the route line all read from this one table.
export const LANDMARKS = [
  { id: 'village', name: 'Petal Village', icon: '⌂', x: 34, y: 62, kind: 'village',
    blurb: 'Home. Mira the lantern-keeper waits by the well.' },
  { id: 'windmill', name: 'Windmill Hill', icon: '✦', x: 52, y: 42, kind: 'windmill',
    blurb: 'Its sails turn for every wind that crosses the vale.' },
  { id: 'harbor', name: 'Gull Harbor', icon: '⚓', x: 24, y: 88, kind: 'harbor',
    blurb: 'Boats, gulls and the ferry to the lighthouse rock.' },
  { id: 'lighthouse', name: 'Aurora Lighthouse', icon: '☀', x: 12, y: 96, kind: 'lighthouse',
    blurb: 'It sweeps the bay so night sailors find the channel.' },
  { id: 'forest', name: 'Emberwood', icon: '♣', x: 78, y: 66, kind: 'forest',
    blurb: 'Fireflies drift between pines older than the village.' },
  { id: 'shrine', name: 'Shrine of Three Flames', icon: '♨', x: 96, y: 38, kind: 'shrine',
    blurb: 'Light its three braziers and the old gate remembers you.' },
  { id: 'peak', name: 'Frostcap Peak', icon: '▲', x: 118, y: 20, kind: 'peak',
    blurb: 'Snow all year. The view earns the climb.' },
  { id: 'dunes', name: 'Singing Dunes', icon: '≈', x: 112, y: 84, kind: 'dunes',
    blurb: 'Wind over the ridges hums a low, patient note.' },
  { id: 'castle', name: 'Castle Bramble', icon: '♜', x: 70, y: 18, kind: 'castle',
    blurb: 'Nobody lives there now except swallows and ivy.' },
  { id: 'falls', name: 'Rainbow Falls', icon: '☂', x: 60, y: 92, kind: 'falls',
    blurb: 'Mist, rainbows, and the best fishing in the vale.' },
];

export const landmarkById = (id) => LANDMARKS.find((place) => place.id === id);

export const NPCS = [
  { name: 'Mira', role: 'lantern-keeper', x: 35.4, y: 60.6, coat: '#ff7a66', hair: '#5b3a29',
    lines: ['The vale goes dark one lantern at a time, {name}.',
            'Carry the Dawn Lantern to each landmark and press E to kindle it.',
            'Follow the dotted route, or wander — the vale rewards both.'] },
  { name: 'Old Tam', role: 'ferryman', x: 26.5, y: 86.4, coat: '#2e86ab', hair: '#d9d9d9',
    lines: ['Press F near my glider-cart and the road is yours.',
            'On water she sails, on land she rolls. Mind the mountains.'] },
  { name: 'Pip', role: 'map-maker', x: 50.6, y: 44.6, coat: '#7bc950', hair: '#20303a',
    lines: ['Press M for the big map. I drew every landmark myself.',
            'Stars hide where the view is best. Collect them all!'] },
  { name: 'Sister Wren', role: 'shrine keeper', x: 94.4, y: 40.4, coat: '#9b5de5', hair: '#f1c40f',
    lines: ['Three braziers, three flames. Light them in any order.',
            'The shrine gives a heart to whoever bothers to climb.'] },
  { name: 'Captain Rue', role: 'harbor master', x: 21.5, y: 90.5, coat: '#e63946', hair: '#20303a',
    lines: ['The lighthouse keeps my ships honest at night.',
            'Kindle it before dark and the whole bay glows.'] },
];

export const QUESTS = [
  { target: 'windmill', title: 'Carry the Dawn Lantern to Windmill Hill',
    done: 'Windmill Hill kindled — its sails catch the morning.' },
  { target: 'harbor', title: 'Kindle the beacon at Gull Harbor',
    done: 'Gull Harbor kindled — gulls wheel over the masts.' },
  { target: 'lighthouse', title: 'Light the Aurora Lighthouse',
    done: 'The lighthouse sweeps the bay once more.' },
  { target: 'forest', title: 'Wake the fireflies of Emberwood',
    done: 'Emberwood glows between the pines.' },
  { target: 'shrine', title: 'Light the Shrine of Three Flames',
    done: 'Three flames stand against the dusk.' },
  { target: 'peak', title: 'Plant the last lantern on Frostcap Peak',
    done: 'Frostcap shines. The whole vale can see it.' },
  { target: 'village', title: 'Return to Mira in Petal Village',
    done: 'Mira smiles: “The vale is lit, thanks to you.”' },
];
