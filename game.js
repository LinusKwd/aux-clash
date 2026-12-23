// Prompt, rating tags, Impostor clues, and suggested recordings in order of fit.
const promptCatalog = [
  ["A song that makes you feel like the main character", 'confidence epic drive', 'spotlight swagger confidence entrance cinematic',
    ["Starboy", "Bitter Sweet Symphony", "Lose Yourself", "Don't Stop Me Now", "Viva La Vida"] ],
  ["A song for a late-night drive", 'night drive synth', 'headlights neon midnight highway solitude',
    ["Nightcall", "Blinding Lights", "Midnight City", "Butterfly Effect", "Resonance"] ],
  ["A song with the best beat drop", 'drop energy electronic', 'impact bass suspense release adrenaline',
    ["Animals", "Don't Let Me Down", "Clarity", "This Is What You Came For", "Faded"] ],
  ["A song that deserves more attention", 'hidden dreamy melody', 'discovery underrated treasure overlooked spotlight',
    ["Fire for You", "On Hold", "Sad Machine", "A Moment Apart", "Show Me How"] ],
  ["A song that feels like summer", 'summer sunny dance', 'sunshine heat beach freedom golden',
    ["Calma", "Despacito", "Sunflower", "Espresso", "Wildberry Lillet"] ],
  ["A song with an unforgettable intro", 'intro iconic groove', 'opening anticipation signature instant buildup',
    ["Billie Jean", "Sweet Child O' Mine", "Thunderstruck", "In the End", "Take On Me"] ],
  ["A song for the final scene of a movie", 'cinematic farewell epic', 'credits closure farewell cinematic ending',
    ["See You Again", "Bitter Sweet Symphony", "Fix You", "The Scientist", "Pompeii"] ],
  ["A song everyone knows", 'famous iconic singalong', 'anthem familiar crowd chorus iconic',
    ["Bohemian Rhapsody", "Shape of You", "I Want It That Way", "Take On Me", "Billie Jean"] ],
  ["A song that sounds like a final boss theme", 'battle dark epic', 'battle danger power epic tension',
    ["O Fortuna", "Genesis", "No Time for Caution", "Welcome To The Jungle", "Radioactive"] ],
  ["A song that gives you goosebumps", 'emotional epic cinematic', 'chills emotion shivers intensity haunting',
    ["Fix You", "I Will Always Love You", "A Sky Full Of Stars", "Chandelier", "Cornfield Chase"] ],
  ["A song you never skip", 'catchy famous groove', 'replay favorite addictive timeless catchy',
    ["Blinding Lights", "Uptown Funk", "Levitating", "Counting Stars", "Starboy"] ],
  ["A song that reminds you of your childhood", 'nostalgia playful famous', 'nostalgia playful memories carefree playground',
    ["Stressed Out", "All Star", "Upside Down", "What Makes You Beautiful", "I Want It That Way"] ],
  ["A song for a rainy night", 'sad night quiet', 'window melancholy storm quiet midnight',
    ["lovely", "Apocalypse", "The Scientist", "Someone Like You", "Space Song"] ],
  ["A song with perfect production", 'polished synth groove', 'layers clarity detail polished balance',
    ["Starboy", "Harder Better Faster Stronger", "Blinding Lights", "Billie Jean", "Resonance"] ],
  ["A song for a fashion show", 'style groove confidence', 'runway glamour confidence rhythm elegance',
    ["Starboy", "Levitating", "Worth It", "Don't Start Now", "Espresso"] ],
  ["A song that feels like a dream", 'dreamy floating quiet', 'floating surreal hazy sleep soft',
    ["Space Song", "Show Me How", "Resonance", "Apocalypse", "A Moment Apart"] ],
  ["A song with the best guitar solo", 'guitar rock solo', 'strings rock spotlight electric virtuoso',
    ["November Rain", "Sweet Child O' Mine", "Bohemian Rhapsody", "Thunderstruck", "Welcome To The Jungle"] ],
  ["A song that makes everyone dance", 'dance groove party', 'groove party movement rhythm energy',
    ["Uptown Funk", "On The Floor", "Party Rock Anthem", "Shut Up and Dance", "Levitating"] ],
  ["A song that sounds like outer space", 'space synth floating', 'cosmic floating distant synth mystery',
    ["Space Song", "Cornfield Chase", "Major Tom (Völlig losgelöst)", "Resonance", "A Moment Apart"] ],
  ["A song nobody else knows", 'hidden electronic dark', 'secret underground discovery obscure hidden',
    ["We Can Make The World Stop", "Fire for You", "Sad Machine", "On Hold", "Resonance"] ],

  ["A song that makes all hearts weak", 'love tender emotional', 'tender warmth romance vulnerability soft',
    ["All of Me", "Perfect", "Just The Way You Are", "Yellow", "A Thousand Years"] ],
  ["A song to send your crush instead of confessing", 'crush love soft', 'secret butterflies message shy longing',
    ["Just The Way You Are", "What Makes You Beautiful", "Luther", "Yellow", "Sunflower"] ],
  ["A song for when your best friend starts feeling like more", 'crush tender warm', 'trust familiar butterflies confusion closeness',
    ["Birds of a Feather", "Luther", "Thinking Out Loud", "Sunflower", "Just The Way You Are"] ],
  ["A song for the walk home after a perfect first date", 'warm love sunny', 'glow evening butterflies footsteps hopeful',
    ["Levitating", "Sunflower", "Espresso", "Love Me Like You Do", "Luther"] ],
  ["A song for the seconds before your first kiss", 'tender crush quiet', 'breath tension butterflies anticipation silence',
    ["Love Me Like You Do", "A Thousand Years", "Perfect", "Luther", "Thinking Out Loud"] ],
  ["A song for sharing earbuds on the last bus home", 'soft night dreamy', 'headphones closeness night journey quiet',
    ["Show Me How", "Luther", "Apocalypse", "Birds of a Feather", "Space Song"] ],
  ["A song for when they finally say it back", 'love joy warm', 'relief mutual joy affection finally',
    ["Birds of a Feather", "All of Me", "Love Me Like You Do", "Just The Way You Are", "Yellow"] ],
  ["A song for dancing in the kitchen at midnight", 'groove love dance', 'domestic playful groove night spontaneous',
    ["Thinking Out Loud", "Sugar", "Shut Up and Dance", "Levitating", "Uptown Funk"] ],
  ["A song for your first road trip together", 'drive summer joy', 'journey freedom adventure sunshine romance',
    ["Wake Me Up", "Castle On The Hill", "Calma", "Sunflower", "Shut Up and Dance"] ],
  ["A song for the first hug after months apart", 'reunion love emotional', 'reunion warmth relief distance embrace',
    ["See You Again", "A Thousand Years", "Fix You", "All of Me", "Dusk Till Dawn"] ],
  ["A song for your first dance at your wedding", 'wedding love tender', 'promise forever slow celebration romance',
    ["Perfect", "Thinking Out Loud", "A Thousand Years", "All of Me", "I Will Always Love You"] ],
  ["A song for growing old together", 'loyal love tender', 'forever time loyalty memories devotion',
    ["Thinking Out Loud", "A Thousand Years", "Birds of a Feather", "Perfect", "Yellow"] ],
  ["A song for falling in love on the last day of vacation", 'summer love farewell', 'sunset fleeting goodbye summer bittersweet',
    ["Calma", "Closer", "Bailando", "Sunflower", "Show Me How"] ],
  ["A song for loving someone who lives an ocean away", 'distance longing love', 'distance longing horizon separation patience',
    ["Hello", "Dusk Till Dawn", "I Want It That Way", "Thinking Out Loud", "See You Again"] ],
  ["A song for when everyone thinks you’re dating", 'crush playful groove', 'rumors chemistry playful denial friendship',
    ["What Do You Mean?", "Closer", "What Makes You Beautiful", "Shape of You", "Sunflower"] ],
  ["A song for when they call you just a friend", 'longing sad crush', 'rejection longing friendship disappointment unrequited',
    ["Treat You Better", "The Less I Know The Better", "Let Her Go", "Show Me How", "We Don't Talk Anymore"] ],
  ["A song for a breakup when you never officially dated", 'heartbreak sad longing', 'undefined heartbreak almost loss confusion',
    ["We Don't Talk Anymore", "On Hold", "Somebody That I Used To Know", "Let Her Go", "The Scientist"] ],
  ["A song for the silence after your first big fight", 'sad regret quiet', 'tension regret distance conflict quiet',
    ["The Scientist", "Hello", "We Don't Talk Anymore", "lovely", "Sorry"] ],
  ["A song that says sorry better than a text could", 'regret heartbreak longing', 'apology regret healing forgiveness vulnerability',
    ["Sorry", "The Scientist", "Hello", "Save Your Tears", "Let Her Go"] ],
  ["A song for when you both know it’s the last goodbye", 'farewell heartbreak emotional', 'ending closure farewell acceptance sadness',
    ["Someone Like You", "I Will Always Love You", "Let Her Go", "See You Again", "The Scientist"] ],
  ["A song for seeing your ex with someone new", 'heartbreak jealousy dance', 'jealousy replacement heartbreak unexpected awkward',
    ["The Less I Know The Better", "Someone Like You", "Save Your Tears", "We Don't Talk Anymore", "New Rules"] ],
  ["A song for typing out a message and deleting it", 'longing quiet regret', 'hesitation silence doubt unsent longing',
    ["We Don't Talk Anymore", "Hello", "On Hold", "Show Me How", "Let Her Go"] ],
  ["A song for finding an old photo of you two", 'nostalgia longing sad', 'nostalgia memories past faded bittersweet',
    ["Let Her Go", "Somebody That I Used To Know", "As It Was", "The Scientist", "Castle On The Hill"] ],
  ["A song for when your ex texts you at 2 a.m.", 'night heartbreak regret', 'temptation midnight history confusion unexpected',
    ["New Rules", "The Hills", "Closer", "We Don't Talk Anymore", "Save Your Tears"] ],
  ["A song for the day you realize you’re finally over them", 'movingon confidence dance', 'freedom healing confidence release independence',
    ["Don't Start Now", "New Rules", "Shake It Off", "Dog Days Are Over", "Roar"] ],

  ["A song for walking out into a sold-out stadium", 'stadium epic energy', 'entrance crowd roar spotlight adrenaline',
    ["Thunderstruck", "Welcome To The Jungle", "Lose Yourself", "Believer", "We Are The Champions"] ],
  ["A song for the last penalty in a World Cup final", 'tension battle focus', 'pressure silence focus tension decisive',
    ["Lose Yourself", "In The Air Tonight", "No Time for Caution", "O Fortuna", "Whatever It Takes"] ],
  ["A song for scoring the winner in stoppage time", 'victory stadium joy', 'victory celebration dramatic triumph crowd',
    ["We Are The Champions", "Waka Waka", "On Top Of The World", "Don't Stop Me Now", "Thunderstruck"] ],
  ["A song for a comeback when everyone counted you out", 'comeback confidence battle', 'resilience redemption strength triumph defiance',
    ["Whatever It Takes", "Believer", "Roar", "Lose Yourself", "We Are The Champions"] ],
  ["A song for the final lap with your rival right behind you", 'speed tension drive', 'speed pursuit pressure focus engines',
    ["Sandstorm", "Don't Stop Me Now", "Thunderstruck", "Harder Better Faster Stronger", "Blinding Lights"] ],
  ["A song for landing a trick after 100 failed attempts", 'victory energy comeback', 'persistence victory relief practice breakthrough',
    ["On Top Of The World", "Whatever It Takes", "Don't Stop Me Now", "Dog Days Are Over", "Believer"] ],
  ["A song for the moment the roller coaster drops", 'drop speed energy', 'gravity scream thrill adrenaline falling',
    ["Animals", "Sandstorm", "Don't Let Me Down", "Clarity", "This Is What You Came For"] ],
  ["A song for breaking through the clouds at sunrise", 'uplifting floating epic', 'light soaring hope golden freedom',
    ["A Sky Full Of Stars", "Paradise", "A Moment Apart", "Here Comes The Sun", "Cornfield Chase"] ],
  ["A song for coming out of a tunnel into neon city lights", 'synth night drive', 'neon speed skyline electric night',
    ["Midnight City", "Blinding Lights", "Nightcall", "Resonance", "Starboy"] ],
  ["A song for the first glimpse of the ocean on a road trip", 'summer drive sunny', 'horizon blue freedom breeze arrival',
    ["Calma", "Here Comes The Sun", "Wake Me Up", "Paradise", "Sunflower"] ],
  ["A song for watching lightning from a hotel balcony", 'dark night cinematic', 'storm distant thunder dramatic night',
    ["In The Air Tonight", "Thunder", "The Hills", "Nightcall", "No Time for Caution"] ],
  ["A song for seeing the northern lights for the first time", 'dreamy space cinematic', 'wonder colors sky magic glowing',
    ["A Moment Apart", "Cornfield Chase", "A Sky Full Of Stars", "Space Song", "Paradise"] ],
  ["A song for floating alone above Earth", 'floating space quiet', 'weightless silence isolation orbit distance',
    ["Major Tom (Völlig losgelöst)", "Space Song", "Cornfield Chase", "Resonance", "Show Me How"] ],
  ["A song for the moment a spaceship enters a black hole", 'space dark tension', 'gravity darkness unknown danger distortion',
    ["No Time for Caution", "Genesis", "Cornfield Chase", "O Fortuna", "In The Air Tonight"] ],
  ["A song for a villain taking the throne", 'power dark epic', 'power darkness crown sinister triumph',
    ["O Fortuna", "Genesis", "Dark Horse", "Another One Bites the Dust", "The Hills"] ],
  ["A song for when the hero switches sides", 'dark battle cinematic', 'betrayal twist conflict darkness transformation',
    ["Heathens", "Bring Me To Life", "Radioactive", "The Hills", "Genesis"] ],
  ["A song for a slow-motion walk away from an explosion", 'confidence power rock', 'swagger fire cinematic chaos confidence',
    ["Back In Black", "Another One Bites the Dust", "Starboy", "Gangsta's Paradise", "Believer"] ],
  ["A song for a rooftop chase through a city at night", 'speed night tension', 'pursuit speed danger skyline adrenaline',
    ["Sandstorm", "Blinding Lights", "We Can Make The World Stop", "Genesis", "Nightcall"] ],
  ["A song for a dance battle you got dragged into", 'groove dance party', 'challenge groove competition spontaneous rhythm',
    ["Billie Jean", "Uptown Funk", "Party Rock Anthem", "Harder Better Faster Stronger", "Shut Up and Dance"] ],
  ["A song for when the power comes back on at a concert", 'energy drop stadium', 'return energy crowd lights release',
    ["Thunderstruck", "A Sky Full Of Stars", "Animals", "Smells Like Teen Spirit", "Party Rock Anthem"] ],
  ["A song for 50,000 fans to sing without the artist", 'singalong famous stadium', 'chorus unity voices crowd anthem',
    ["Viva La Vida", "Bohemian Rhapsody", "I Want It That Way", "Don't Stop Believin'", "We Are The Champions"] ],
  ["A song for the first fireworks of the new year", 'joy epic party', 'celebration midnight sparks countdown beginnings',
    ["A Sky Full Of Stars", "I Gotta Feeling", "We Are Young", "On Top Of The World", "Viva La Vida"] ],
  ["A song for when the whole squad gets back together", 'reunion party joy', 'reunion friendship joy chaos familiar',
    ["I Gotta Feeling", "We Are Young", "Castle On The Hill", "See You Again", "Party Rock Anthem"] ],
  ["A song for a summer montage filmed on an old camcorder", 'summer nostalgia sunny', 'nostalgia sunshine vintage memories carefree',
    ["Castle On The Hill", "Wake Me Up", "Upside Down", "Calma", "Here Comes The Sun"] ],
  ["A song for the last night before everyone moves away", 'farewell nostalgia friendship', 'farewell friendship bittersweet memories change',
    ["See You Again", "Castle On The Hill", "We Are Young", "As It Was", "Wake Me Up"] ],
  ["A song for walking out of school for the last time", 'freedom nostalgia victory', 'freedom ending youth nostalgia relief',
    ["Dog Days Are Over", "Wake Me Up", "Castle On The Hill", "Don't Stop Me Now", "We Are Young"] ],
  ["A song for the first night in your own apartment", 'freedom sunny quiet', 'independence quiet freedom beginning solitude',
    ["The Lazy Song", "Here Comes The Sun", "On Top Of The World", "Bitter Sweet Symphony", "As It Was"] ],
  ["A song for missing the last train with your best friend", 'friendship playful night', 'adventure laughter delay friendship midnight',
    ["We Are Young", "Friesenjung", "Midnight City", "The Lazy Song", "I Gotta Feeling"] ],
  ["A song for the ride home after the best night of your life", 'drive night nostalgia', 'afterglow memories journey euphoria night',
    ["Midnight City", "Resonance", "Blinding Lights", "We Are Young", "Nightcall"] ],
  ["A song for the last five minutes before the world ends", 'cinematic farewell emotional', 'countdown farewell urgency chaos acceptance',
    ["Pompeii", "Apocalypse", "No Time for Caution", "I Will Always Love You", "Fix You"] ],
  ["The greatest song of all time", 'iconic famous epic', 'legend timeless classic masterpiece history',
    ["Bohemian Rhapsody", "Billie Jean", "Lose Yourself", "Sweet Child O' Mine", "Smells Like Teen Spirit", "Viva La Vida", "I Will Always Love You", "In the End", "Blinding Lights", "Don't Stop Believin'"] ]
];
const promptThemes = new Map(promptCatalog);
const botSuggestions = new Map(promptCatalog.map(([prompt, , , titles]) => [prompt, titles]));
const cluePools = new Map(promptCatalog.map(([prompt, , words]) => [prompt, words.split(' ')]));

function drawClue(prompt) {
  const key = 'aux-clues-' + prompts.indexOf(prompt);
  const used = (sessionStorage.getItem(key) || '').split(' ');
  const pool = cluePools.get(prompt);
  let choices = pool.filter(word => !used.includes(word));
  if (!choices.length) {
    choices = pool.filter(word => word !== used.at(-1));
    used.length = 0;
  }
  const clue = choices[Math.floor(Math.random() * choices.length)];
  sessionStorage.setItem(key, [...used, clue].join(' ').trim());
  return clue;
}
const prompts = [...promptThemes.keys()];

// Searchable offline selection. The video itself always plays on YouTube.
// Bot cue points in seconds. Longer clips use an earlier musical passage.
const samples = [
  ['60ItHLz5WEA', 'Faded', 'Alan Walker', 'dreamy sad electronic drop longing floating night distance emotional famous', 62, 22],
  ['KQRaj1vcnrs', 'Major Tom (Völlig losgelöst)', 'Peter Schilling', 'space synth nostalgia drive farewell floating iconic singalong', 69, 32],
  ['K4DyBUG242c', 'On & On', 'Cartoon, Jéja & Daniel Levi', 'drive summer electronic friendship uplifting catchy loyal', 50, 19],
  ['3nQNiWdeH2Q', 'Heroes Tonight', 'Janji & Johnning', 'victory electronic uplifting epic stadium energy comeback', 60, 24],
  ['yJg-Y5byMMw', 'Mortals', 'Warriyo & Laura Brehm', 'dark electronic battle cinematic drop tension hidden', 56, 22],
  ['92f3RRkakO8', 'Sky High', 'Elektronomia', 'speed uplifting sunny energy electronic hidden floating', 64, 22],
  ['v8JbaHScYzU', 'Fearless', 'Lost Sky', 'battle dark drop electronic tension focus power', 62, 21],
  ['n8X9_MgEdCg', 'Unity', 'TheFatRat', 'playful electronic nostalgia drop friendship catchy', 59, 20],
  ['B7xai5u_tnk', 'Monody', 'TheFatRat & Laura Brehm', 'cinematic epic dreamy floating emotional melody hidden', 77, 32],
  ['IhchfhxvPKI', 'Candyland', 'Tobu', 'summer sunny playful electronic joy hidden', 62, 22],
  ['cMg8KaMdDYo', 'Fly Away', 'TheFatRat & Anjulie', 'freedom space uplifting floating electronic dreamy', 55, 20],
  ['EazZgNnqnvU', 'My Heart', 'Different Heaven & EH!DE', 'drop energy electronic intense hidden', 55, 19],
  ['fHI8X4OXluQ', 'Blinding Lights', 'The Weeknd', 'night synth drive speed dance famous catchy polished intro style', 90, 49],
  ['Fo3DAhiNKQo', 'Roller', 'Apache 207', 'drive confidence style groove catchy', 42, 18],
  ['V9PVRfjEBTI', 'Birds of a Feather', 'Billie Eilish', 'love loyal tender dreamy warm wedding longing soft emotional', 50, 23],
  ['ApXoWvfEYVU', 'Sunflower', 'Post Malone & Swae Lee', 'summer sunny soft friendship crush warm catchy', 46, 18],
  ['LMzAssOr2zE', 'Friesenjung', 'Joost, Ski Aggu & Otto Waalkes', 'party dance playful energy friendship nostalgia', 44, 17],
  ['YScncKo0yRY', 'Wildberry Lillet', 'Nina Chuba', 'summer sunny confidence party catchy', 42, 10],
  ['sNY_2TEmzho', 'Luther', 'Kendrick Lamar & SZA', 'tender love quiet soft crush groove night polished', 48, 18],
  ['IcrbM1l_BoI', 'Wake Me Up', 'Avicii', 'summer drive uplifting freedom singalong nostalgia famous reunion guitar', 65, 31],
  ['7wtfhZwyrcc', 'Believer', 'Imagine Dragons', 'stadium battle power confidence energy comeback rock', 54, 21],
  ['JGwWNGJdvx8', 'Shape of You', 'Ed Sheeran', 'crush dance groove summer famous catchy', 56, 20],
  ['oygrmJFKYZY', "Don't Start Now", 'Dua Lipa', 'movingon dance groove confidence heartbreak style jealousy', 48, 17],
  ['OPf0YbXqDm0', 'Uptown Funk', 'Mark Ronson & Bruno Mars', 'groove dance party confidence style famous energy polished', 65, 25],
  ['_EyZUTDAH0U', 'Butterfly Effect', 'Travis Scott', 'night dark drive synth style', 46, 20],
  ['YQHsXMglC9A', 'Hello', 'Adele', 'heartbreak regret longing sad emotional quiet distance reunion famous', 146, 98],
  ['dvgZkm1xWPE', 'Viva La Vida', 'Coldplay', 'epic cinematic power farewell stadium singalong nostalgia emotional famous', 67, 23],
  ['hT_nvWreIhg', 'Counting Stars', 'OneRepublic', 'drive singalong famous catchy nostalgia uplifting friendship', 62, 18],
  ['xFYQQPAOz7Y', 'Lose Yourself', 'Eminem', 'focus battle tension comeback confidence stadium energy iconic intro', 92, 42],
  ['kXYiU_JCYtU', 'Numb', 'Linkin Park', 'rock dark emotional sad power battle nostalgia heartbreak', 54, 20],
  ['H5v3kku4y6Q', 'As It Was', 'Harry Styles', 'nostalgia farewell sad synth catchy movingon distance', 44, 17],
  ['nfWlot6h_JM', 'Shake It Off', 'Taylor Swift', 'movingon confidence party dance playful joy famous', 46, 18],
  ['Zi_XLOBDo_Y', 'Billie Jean', 'Michael Jackson', 'groove dance intro iconic famous polished night tension', 90, 39],
  ['dQw4w9WgXcQ', 'Never Gonna Give You Up', 'Rick Astley', 'loyal love dance nostalgia playful iconic famous', 44, 19],
  ['1w7OgIMMRc4', "Sweet Child O' Mine", "Guns N' Roses", 'guitar solo rock intro love iconic stadium', 218, 18],
  ['hLQl3WQQoQ0', 'Someone Like You', 'Adele', 'heartbreak jealousy farewell sad emotional quiet longing', 72, 27],
  ['2Vv-BfVoq4g', 'Perfect', 'Ed Sheeran', 'wedding love loyal tender quiet warm guitar', 86, 42],
  ['fJ9rUzIMcZQ', 'Bohemian Rhapsody', 'Queen', 'guitar solo rock singalong epic cinematic iconic famous', 152, 56]
].map(([id, title, artist, tags, cue, longCue]) => ({ id, title, artist, tags, cue, longCue }));

// Additional solo recordings and their clip start times (seconds).
const botRecordings = [
  ["1lyu1KKwC74", "Bitter Sweet Symphony", "The Verve", 43],
  ["HgzGwKwLmgM", "Don't Stop Me Now", "Queen", 58],
  ["46qo_V1zcOM", "Nightcall", "Kavinsky", 46],
  ["dX3k_QDnzHE", "Midnight City", "M83", 42],
  ["gCYcHz2k5x0", "Animals", "Martin Garrix", 78],
  ["IxxstCcJlsc", "Clarity", "Zedd & Foxes", 62],
  ["u4HQevc9JE0", "Fire for You", "Cannons", 50],
  ["1_oA9UmRd4I", "On Hold", "The xx", 60],
  ["HAIDqt2aUek", "Sad Machine", "Porter Robinson", 55],
  ["xarC5jAiO7w", "A Moment Apart", "ODESZA", 58],
  ["eVli-tstM5E", "Espresso", "Sabrina Carpenter", 31],
  ["v2AC41dglnM", "Thunderstruck", "AC/DC", 21],
  ["k4V3Mo61fJM", "Fix You", "Coldplay", 183],
  ["RB-RcX5DS5A", "The Scientist", "Coldplay", 65],
  ["4fndeDfaWCg", "I Want It That Way", "Backstreet Boys", 46],
  ["EJC-_j3SnXk", "O Fortuna", "André Rieu", 101],
  ["VKzWLUQizz8", "Genesis", "Justice", 30],
  ["2o9KfyPqQzY", "No Time for Caution", "Hans Zimmer", 155],
  ["o1tj2zJ2Wvg", "Welcome To The Jungle", "Guns N' Roses", 39],
  ["3JWTaaS7LdU", "I Will Always Love You", "Whitney Houston", 178],
  ["VPRjCeoBqrI", "A Sky Full Of Stars", "Coldplay", 72],
  ["TUVcZfQe-Kw", "Levitating", "Dua Lipa", 46],
  ["L_jWHffIx5E", "All Star", "Smash Mouth", 65],
  ["dqUdI4AIDF0", "Upside Down", "Jack Johnson", 40],
  ["QJO3ROT-A4E", "What Makes You Beautiful", "One Direction", 39],
  ["sElE_BfQ67s", "Apocalypse", "Cigarettes After Sex", 73],
  ["gAjR4_CbPpQ", "Harder Better Faster Stronger", "Daft Punk", 89],
  ["RBtlPT23PTM", "Space Song", "Beach House", 62],
  ["OZRYzH0Q0pU", "Show Me How", "Men I Trust", 41],
  ["8GW6sLrK40k", "Resonance", "HOME", 38],
  ["6JCLY0Rlx6Q", "Shut Up and Dance", "WALK THE MOON", 39],
  ["7GlsxNI4LVI", "Cornfield Chase", "Hans Zimmer", 49],
  ["ls-LYas5j8U", "We Can Make The World Stop", "The Glitch Mob", 58],
  ["yKNxeF4KMsY", "Yellow", "Coldplay", 58],
  ["K0ibBPhiaG0", "Castle On The Hill", "Ed Sheeran", 54],
  ["sBzrzS1Ag_g", "The Less I Know The Better", "Tame Impala", 66],
  ["iWOyfLBYtuU", "Dog Days Are Over", "Florence + The Machine", 64],
  ["YkADj0TPrJA", "In The Air Tonight", "Phil Collins", 211],
  ["04854XqcfCY", "We Are The Champions", "Queen", 42],
  ["w5tWYmIOWGk", "On Top Of The World", "Imagine Dragons", 62],
  ["gOsM-DYAEhY", "Whatever It Takes", "Imagine Dragons", 58],
  ["y6120QOlsfU", "Sandstorm", "Darude", 52],
  ["1G4isv_Fylg", "Paradise", "Coldplay", 87],
  ["KQetemT1sWc", "Here Comes The Sun", "The Beatles", 25],
  ["rY0WxgSXdEE", "Another One Bites the Dust", "Queen", 40],
  ["3YxaaGgTQYM", "Bring Me To Life", "Evanescence", 58],
  ["ktvTqknDobU", "Radioactive", "Imagine Dragons", 63],
  ["pAgnJDJN4VA", "Back In Black", "AC/DC", 29],
  ["fPO76Jlnz6c", "Gangsta's Paradise", "Coolio", 58],
  ["1k8craCGpgs", "Don't Stop Believin'", "Journey", 53],
  ["uSD4vsh1zDA", "I Gotta Feeling", "The Black Eyed Peas", 58],
  ["Sv6dMFF_yts", "We Are Young", "Fun.", 49],
  ["F90Cw4l-8NY", "Pompeii", "Bastille", 56],
].map(([id, title, artist, cue]) => ({ id, title, artist, cue }));

// Unordered keywords from a few recognizable passages, for the keyless demo only.
const demoLyrics = {
  '60ItHLz5WEA': 'afraid another are atlantis dream did fantasy light me my now sea see shadow star the under was where you we us were to',
  'KQRaj1vcnrs': 'alle alles der die durch erde ganz im kontrolliert losgelöst nochmals raumschiff schwebt schwerelos sind start völlig von weltall',
  'K4DyBUG242c': 'and go highways hold me on through the wastelands well close till i get up',
  '3nQNiWdeH2Q': 'above are can city fly from heroes sky the to tonight town we will',
  'yJg-Y5byMMw': 'be could do just like lost mortals pretend that the time what we you',
  'B7xai5u_tnk': 'a and back hill high in love mountain on remember sky summer the trees when young we',
  'cMg8KaMdDYo': 'away come fly me with were rising falling make it through',
  'EazZgNnqnvU': 'heart is my on perfect strings you',
  'fHI8X4OXluQ': 'alone blinded by calling cant city cold feel i im lights night no one out sin sleep the till touch trying your ive been to',
  'Fo3DAhiNKQo': 'apache auf bruder bleibt der die ich mein meinem mit roller warum',
  'V9PVRfjEBTI': 'and birds die feather grave i in my of stay the till together want we you to',
  'ApXoWvfEYVU': 'a be dust in left sunflower unless youll by stuck youre the',
  'LMzAssOr2zE': 'aus bin dem ein friesenjung ich klein komm ostfriesland hinterm deich',
  'YScncKo0yRY': 'alles geld haben ich immos lillet mit rich wildberry will',
  'sNY_2TEmzho': 'better days if in it my the was world you',
  'IcrbM1l_BoI': 'all and by feeling heart its me my older over so the through up wake when wiser im darkness way',
  '7wtfhZwyrcc': 'a believer first made me pain things you break build up down',
  'JGwWNGJdvx8': 'a best club find go i im in isnt love lover of place shape so the to we you your body',
  'oygrmJFKYZY': 'about care dont me now show start up walk away',
  'OPf0YbXqDm0': 'believe dont funk gold hit hot just michelle that this uptown watch white',
  '_EyZUTDAH0U': 'change for i life cannot this hills deep in made',
  'YQHsXMglC9A': 'after all from hello i if its me other side the these was wondering years you',
  'dvgZkm1xWPE': 'i jerusalem rise rule seas the to used when world would gave word',
  'hT_nvWreIhg': 'been could counting dreaming everything i ive lately losing sleep stars that we about the things be',
  'xFYQQPAOz7Y': 'are arms heavy his knees moms one palms shot spaghetti sweaty weak you opportunity had',
  'kXYiU_JCYtU': 'become being cant feel i im ive me numb of so tired what want you to there',
  'H5v3kku4y6Q': 'as in it know not same the this was world you its',
  'nfWlot6h_JM': 'gonna hate haters it off play players shake just the',
  'Zi_XLOBDo_Y': 'a billie is jean just kid lover my not she the son who',
  'dQw4w9WgXcQ': 'and do down give gonna i know let love never no rules so strangers the to up were you'
};

function normalize(text) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
    .replace(/['’]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

// Match alternate uploads too, including titles like "Artist - Song (Lyrics)".
function catalogSong(song, catalog = samples) {
  const exact = catalog.find(sample => sample.id === song.id);
  if (exact) return exact;
  const info = ' ' + normalize(song.title + ' ' + song.artist).replace(/vevo\b/g, '') + ' ';
  return catalog.find(sample => {
    const artist = normalize(sample.artist.split(/ & |,/)[0]);
    const title = normalize(sample.title.split(' (')[0]);
    return info.includes(' ' + artist + ' ') && info.includes(' ' + title + ' ');
  });
}

const titleThemes = {
  night: 'night midnight nacht nachts', drive: 'drive driving highway road fahren',
  summer: 'summer sommer beach vacation', sunny: 'sun sunshine sonne',
  love: 'love liebe verliebt', crush: 'crush kiss kuss', wedding: 'wedding heiraten',
  heartbreak: 'heartbreak broken breakup herzschmerz', longing: 'miss missing vermissen',
  sad: 'sad tears crying regen rain traurig', regret: 'sorry regret',
  farewell: 'goodbye farewell abschied', nostalgia: 'memories yesterday erinnerungen',
  dreamy: 'dream dreams traum', space: 'space galaxy astronaut universe weltraum',
  floating: 'floating weightless schwerelos', friendship: 'friends friendship freunde',
  dance: 'dance dancing tanzen', party: 'party club', guitar: 'guitar gitarre',
  rock: 'rock metal', synth: 'synthwave synth neon', battle: 'battle fight boss kampf',
  victory: 'champions victory winner sieg', speed: 'speed fast racing',
  dark: 'dark darkness villain', epic: 'epic orchestral', freedom: 'free freedom freiheit'
};

function themeFit(themes, tags) {
  const traits = new Set(tags.split(' '));
  return themes.reduce((sum, theme, index) =>
    sum + (traits.has(theme) ? [4, 2, 1][index] : 0), 0);
}

function botRating(themes, song) {
  const known = catalogSong(song);
  if (known) {
    const fit = themeFit(themes, known.tags);
    return [1, 2, 3, 3, 4, 4, 5, 5][fit];
  }
  // Titles provide weaker evidence than curated tags. Keep uncertain picks neutral.
  const words = new Set(normalize(song.title).split(' '));
  const matches = themes.filter(theme => titleThemes[theme]?.split(' ').some(word => words.has(word)));
  return 3 + Math.min(2, matches.length);
}

function botPick(prompt, songs, series, store) {
  const titles = botSuggestions.get(prompt);
  if (!titles) return null;
  const catalog = [...samples, ...botRecordings, ...reverseSongs];
  const pool = titles.map(title => catalog.find(song => song.title === title)).filter(Boolean);
  const excluded = new Set(songs.map(song => catalogSong(song, pool)?.id ?? song.id));
  const available = pool.filter(song => !excluded.has(song.id));
  if (!available.length) return null;

  // Keep a separate rotation per prompt across games on this device.
  const key = 'aux-bot-history-' + prompt;
  const history = (store?.getItem(key) || '').split(' ').filter(id => pool.some(song => song.id === id));
  const leastRecent = Math.min(...available.map(song => history.indexOf(song.id)));
  const rotation = available.filter(song => history.indexOf(song.id) === leastRecent);
  const used = series.botHistory ??= [];
  const oldest = Math.min(...rotation.map(song => used.lastIndexOf(song.id)));
  const fresh = rotation.filter(song => used.lastIndexOf(song.id) === oldest);
  const recentArtists = used.slice(-2).map(id => catalog.find(song => song.id === id)?.artist);
  const varied = fresh.filter(song => !recentArtists.includes(song.artist));
  const choices = varied.length ? varied : fresh;
  // Earlier suggestions are more likely, but the same prompt can open differently.
  const index = Math.floor(Math.random() ** 2 * choices.length);
  const pick = choices[index];
  used.push(pick.id);
  store?.setItem(key, [...history.filter(id => id !== pick.id), pick.id].join(' '));
  return pick;
}

function botClipStart(song, themes, seconds) {
  if (themes[0] === 'intro') return 0;
  if (themes.includes('solo')) {
    // Keep the solo inside longer clips without running past the outro.
    if (song.title === 'November Rain') return 255;
    if (song.title === "Sweet Child O' Mine") return Math.min(218, 300 - seconds);
    if (song.title === 'Bohemian Rhapsody') return 152;
    if (song.title === 'Thunderstruck') return Math.min(187, 290 - seconds);
    if (song.title === 'Welcome To The Jungle') return Math.min(190, 270 - seconds);
  }
  if (themes[0] === 'drop' && song.title === 'Animals') return seconds > 60 ? 55 : 72;
  if (song.title === 'Cornfield Chase') return Math.min(song.cue, 125 - seconds);
  const start = song.cue ?? song.startSeconds;
  return seconds > 60 ? (song.longCue ?? Math.min(20, start)) : start;
}

function searchDemo(term) {
  if (!term) return samples;
  const words = normalize(term).split(' ');
  const direct = [];
  const lines = [];
  for (const song of samples) {
    const info = normalize(song.title + ' ' + song.artist);
    if (words.every(word => info.includes(word))) {
      direct.push(song);
    } else if (demoLyrics[song.id]) {
      const tokens = new Set((info + ' ' + normalize(demoLyrics[song.id])).split(' '));
      if (words.every(word => tokens.has(word))) lines.push(song);
    }
  }
  return direct.concat(lines);
}

const game = document.querySelector('#game');
const lobby = document.querySelector('.lobby-shell');
const vote = document.querySelector('#vote');
const deduction = document.querySelector('#deduction');
const roleCard = document.querySelector('#role-card');
const ballotTime = document.querySelector('#ballot-time');
const suspects = document.querySelector('#suspects');
const verdict = document.querySelector('#verdict');
const ballotProgress = document.querySelector('#ballot-progress');
const keep = document.querySelector('#keep');
const skip = document.querySelector('#skip');
const voteDuration = 15000;
const roundWipe = document.querySelector('#round-wipe');
const wipeDuration = 880;
const flightDuration = 720;
const standings = document.querySelector('#standings');
const seriesBar = document.querySelector('#series-bar');
const roundView = document.querySelector('#round-view');
const totalView = document.querySelector('#total-view');
const countdown = document.querySelector('#next-countdown');
const skipResults = document.querySelector('#skip-results');
const encoreVote = document.querySelector('#encore-vote');
const playBest = document.querySelector('#play-best');
const encoreCountdown = document.querySelector('#encore-countdown');
const gameEnd = document.querySelector('#game-end');
const backToLobby = document.querySelector('#back-lobby');
const playAgain = document.querySelector('#play-again');
const hostWait = document.querySelector('#host-wait');
const leaveGame = document.querySelector('#leave-game');
const revealDuration = 2400;
const resultsDuration = 15000;
const voteFraction = 0.6;
const stars = document.querySelector('#stars');
const title = document.querySelector('#title');
const statusText = document.querySelector('#status');
const next = document.querySelector('#next');
const roundPanel = document.querySelector('#round');
const picker = document.querySelector('#picker');
const search = document.querySelector('#search');
const query = document.querySelector('#query');
const feedback = document.querySelector('#feedback');
const results = document.querySelector('#results');
const clock = document.querySelector('#clock');
const listening = document.querySelector('#listening');
const ratingPrompt = document.querySelector('#rating-prompt');
const winnerSong = document.querySelector('#winner-song');
const player = document.querySelector('#player');

const playback = createPlayback(player);
const backToPlayer = document.querySelector('#back-player');
const pickMeta = document.querySelector('.pick-meta');
const clipHeader = document.querySelector('#clip-header');
const clipEditor = document.querySelector('#clip-editor');
const clipTimeline = document.querySelector('#clip-timeline');
const clipTrack = clipTimeline.querySelector('.clip-track');
const clipWindow = clipTimeline.querySelector('.clip-window');
const clipScale = document.querySelector('#clip-scale');
const clipStart = document.querySelector('#clip-start');
const manualStart = document.querySelector('#manual-start');
const manualSeconds = manualStart.querySelector('input');
const rating = document.querySelector('#rating');
const clipVote = document.querySelector('#clip-vote');
const skipClip = document.querySelector('#skip-clip');
const clipVotes = document.querySelector('#clip-votes');
const promptForm = document.querySelector('#write-prompt');
const promptInput = document.querySelector('#prompt-text');

let remaining = [];
let round;
let timer;
let revealTimer;
let stopDrumroll;
let transitionTimer;
let flight;
let request;
let searchTimer;
let draft;
let clipDrag;

function finishTransition() {
  clearTimeout(transitionTimer);
  flight?.cancel();
  flight = null;
  roundWipe.hidden = true;
  lobby.inert = game.inert = false;
}

window.addEventListener('preferencechange', ({ detail }) => {
  if (detail !== 'performanceMode' || !preferences.performanceMode) return;
  for (const flake of game.querySelectorAll('.confetti')) {
    for (const animation of flake.getAnimations()) animation.cancel();
    flake.remove();
  }
  if (game.inert) displayLobby();
});

function gameNow() {
  return onlineRooms ? roomStore.now() : Date.now();
}

// Keep deadlines shared across tabs. Static displays only need a tick when
// the whole second changes, even when the setting changes during a round.
function scheduleClock(update, deadline, step) {
  const left = deadline - gameNow();
  if (left <= 0) return;
  const delay = preferences.performanceMode ? left % 1000 || 1000 : Math.min(step, left);
  timer = setTimeout(() => {
    scheduleClock(update, deadline, step);
    update();
  }, delay);
}

function resetRound() {
  ratingPrompt.hidden = true;
  ratingPrompt.textContent = '';
  clipVote.hidden = true;
  promptForm.hidden = true;
  clearTimeout(timer);
  clearTimeout(revealTimer);
  stopDrumroll?.();
  stopDrumroll = null;
  finishTransition();
  cancelSearch();
  closePreview();
  if (!winnerSong.hidden) {
    winnerSong.hidden = true;
    roundPanel.append(listening);
  }
  backToPlayer.hidden = true;
  results.replaceChildren();
  search.reset();
  search.classList.remove('has-searched');
  feedback.textContent = '';
  roundPanel.hidden = true;
  round = null;
}

function readRoom() {
  const value = roomStore.getItem(lobbyKey);
  if (!value || value === 'waiting') return value;
  // Older lobbies store just the prompt.
  if (!value.startsWith('{')) return { prompt: value };
  return JSON.parse(value);
}

function displayLobby() {
  const current = readRoom();
  const starting = current?.voteEnds && (!lobby.hidden || !standings.hidden);
  const selecting = current?.deadline && !current.songs && !game.hidden &&
    !vote.hidden && round?.id === current.id;
  resetRound();
  if (current && !playerName) return;
  if ((starting || selecting) && !document.hidden && !reduceEffects()) {
    const startsAt = starting ? current.voteEnds - voteDuration : current.pickStartsAt;
    const duration = startsAt - gameNow();
    // Late tabs go straight to the current screen instead of replaying the transition.
    if (duration > (starting ? wipeDuration : flightDuration) / 2) {
      transitionToRound(current, starting, startsAt, duration);
      return;
    }
  }
  renderRoom(current);
}

function transitionToRound(current, starting, startsAt, duration) {
  round = current;
  playerProfile.close();
  settings.close();
  lobby.inert = game.inert = true;
  const swapAt = duration * .45;
  if (starting) {
    roundWipe.style.setProperty('--wipe-time', duration + 'ms');
    roundWipe.hidden = false;
  } else {
    // Leave a few frames offscreen so a slow paint can't cut off the exit.
    flight = game.animate([
      { transform: 'translateX(0)' },
      { transform: 'translateX(1.5vw) rotate(1deg)', offset: .2, easing: 'cubic-bezier(.55,0,.8,.65)' },
      { transform: 'translateX(-110vw) rotate(-6deg) scale(.93)' }
    ], { duration: swapAt * .86, fill: 'both' });
  }

  // Change the content only once the old screen is covered or offscreen.
  transitionTimer = setTimeout(() => {
    renderRoom(current);
    if (round !== current) return;
    const timeLeft = startsAt - gameNow();
    if (timeLeft <= 0) return finishTransition();
    if (!starting) {
      flight.cancel();
      flight = game.animate([
        { transform: 'translateX(110vw) rotate(5deg) scale(.93)', easing: 'cubic-bezier(.2,.65,.26,1)' },
        { transform: 'translateX(-1.5vw) rotate(-.6deg)', offset: .78, easing: 'ease-out' },
        { transform: 'translateX(0)' }
      ], { duration: timeLeft, fill: 'both' });
    }
    transitionTimer = setTimeout(finishTransition, timeLeft);
  }, swapAt);
}

function soloLobby() {
  return !guestSeats.some(i => roomStore.getItem(seatPrefix + i));
}

function updateStartLabel(current) {
  const label = document.querySelector('#start-label');
  start.disabled = current === 'waiting' && gameMode.value === 'imposter' && imposterSeats().length < 3;
  if (start.disabled) {
    label.innerHTML = 'Start game<small>Imposter requires 3+ players</small>';
  } else if (current === 'waiting' && hosting && soloLobby()) {
    label.innerHTML = 'Against bot<small>Multiplayer requires 2+ players</small>';
  } else {
    label.textContent = current === 'waiting' ? 'Start game' : 'Rejoin game';
  }
}

function renderRoom(current) {
  const playing = Boolean(current?.id);
  showPage(playing);
  start.hidden = !hosting && current === 'waiting';
  waiting.hidden = !start.hidden;
  updateStartLabel(current);
  next.hidden = true;
  if (!current) {
    showNotice('This lobby has closed.');
    return;
  }
  if (current === 'waiting') {
    return;
  }
  settings.close();
  title.textContent = 'Lobby';
  statusText.textContent = current.imposterId ? '' : current.prompt;
  if (current.id) {
    round = current;
    title.dataset.progress = round.series ? 'Round ' + round.series.number + ' / ' + round.series.total : '';
    vote.hidden = !round.voteEnds;
    if (round.imposterId) {
      if (round.outcome?.winner && !hosting && preferences.streamer && seatAccount &&
          round.series.scores.some(entry => entry.owner.id === playerId)) {
        accountSession.queueResults(round, playerId, seatAccount);
      }
      if (round.ballotEnds || round.outcome) return showDeduction();
      if (!round.songs) {
        if (!round.raters.includes(playerId)) {
          title.textContent = 'Spectating';
          statusText.textContent = 'Waiting for the picks';
          // Other picks arrive through storage events, including for an eliminated host.
          if (hosting) {
            timer = setTimeout(updateCount, Math.max(0, round.deadline - gameNow()));
            updateCount();
          }
          return;
        }
        if (gameNow() < round.pickStartsAt) return showIntro();
        statusText.textContent = rolePrompt(round, playerId);
      }
    }
    if (round.finished) {
      // Streamer accounts are deliberately absent from the shared roster.
      if (!hosting && preferences.streamer && seatAccount && round.raters?.includes(playerId)) {
        accountSession.queueResults(round, playerId, seatAccount);
      }
      showResults();
      return;
    }
    if (round.voteEnds) {
      title.textContent = round.track ? 'Your song' : 'Your prompt';
      vote.setAttribute('aria-label', round.track ? 'Song vote' : 'Prompt vote');
      next.hidden = true;
      scheduleClock(updateVoteClock, round.voteEnds, 100);
      updateVoteClock();
      updateVote();
      return;
    }
    roundPanel.hidden = false;
    pickMeta.hidden = Boolean(round.songs);
    picker.hidden = Boolean(round.songs);
    listening.hidden = !round.songs;
    if (round.songs) {
      showSong();
    } else if (round.track) {
      writePrompt();
    } else {
      if (location.protocol !== 'file:') loadYouTubeAPI();
      title.textContent = 'Pick a song';
      search.hidden = false;
      next.hidden = true;
      scheduleClock(updateClock, round.deadline, 1000);
      updateClock();
      if (round.songs || search.hidden) return;
      const saved = roomStore.getItem('aux-pick-' + round.id + '-' + playerId);
      if (saved) showPick(JSON.parse(saved));
      else findSongs();
      updateCount();
    }
  }
}

function showPage(playing) {
  gameEnd.hidden = true;
  roleCard.hidden = true;
  deduction.hidden = true;
  if (playing) {
    playerProfile.close();
    document.querySelector('#game-guide').close();
  }
  lobby.hidden = playing;
  game.hidden = !playing;
  game.classList.remove('finale', 'drumroll', 'encore');
  standings.hidden = true;
  seriesBar.hidden = true;
  skipResults.hidden = true;
  encoreVote.hidden = true;
  document.title = (playing ? 'Game' : 'Lobby') + ' · AUX CLASH';
  const url = location.protocol === 'file:'
    ? location.pathname.split('/').pop() + location.search + (playing ? '#game' : '')
    : (playing ? 'game.html' : 'lobby.html') + location.search;
  history.replaceState(history.state, '', url);
  window.scrollTo(0, 0);
}

function voteKey(id) {
  return 'aux-vote-' + round.id + '-' + id;
}

function clearVotes() {
  if (!round?.voteEnds) return;
  const prefix = voteKey('');
  for (const key of Object.keys(onlineRooms ? roomStore.data : roomStore)) {
    if (key.startsWith(prefix)) roomStore.removeItem(key);
  }
}

function castVote(choice) {
  const current = readRoom();
  if (!round?.voteEnds || gameNow() >= round.voteEnds || current?.id !== round.id || !current.voteEnds) return;
  roomStore.setItem(voteKey(hosting ? 'host' : playerId), choice);
  updateVote();
}

keep.onclick = () => castVote('keep');
skip.onclick = () => castVote('skip');

function updateVoteClock() {
  const left = Math.max(0, Math.min(voteDuration, round.voteEnds - gameNow()));
  document.querySelector('#vote-clock').textContent = Math.ceil(left / 1000) + 's';
  document.querySelector('#time-left').value = left;
  if (!left) {
    clearTimeout(timer);
    if (hosting) updateVote();
  }
}

function updateVote() {
  if (!round?.voteEnds) return;
  const voters = ['host'];
  for (let i = 2; i <= capacity; i++) {
    const id = roomStore.getItem(seatPrefix + i);
    if (id) voters.push(id);
  }
  const votes = voters.map(id => roomStore.getItem(voteKey(id)));
  const needed = Math.ceil(voters.length * voteFraction);
  const keeps = votes.filter(choice => choice === 'keep').length;
  const skips = votes.filter(choice => choice === 'skip').length;
  const mine = roomStore.getItem(voteKey(hosting ? 'host' : playerId));
  keep.setAttribute('aria-pressed', mine === 'keep');
  skip.setAttribute('aria-pressed', mine === 'skip');
  keep.querySelector('span').textContent = keeps;
  skip.querySelector('span').textContent = skips;
  const hint = document.querySelector('#threshold');
  const text = 'Keep to start now or Skip for a new ' + (round.track ? 'song' : 'prompt') + '. ' + needed + ' of ' + voters.length + ' must agree (60%).';
  if (hint.textContent !== text) hint.textContent = text;

  // Only the host publishes a phase change, including when a guest casts the deciding vote.
  const now = gameNow();
  if (!hosting || (keeps < needed && skips < needed && now < round.voteEnds)) return;
  clearVotes();
  if (skips >= needed) {
    advanceRound({ skipped: true });
  } else {
    // All tabs share one start time, so the transition costs no picking time.
    round.pickStartsAt = Math.min(now, round.voteEnds) + (reduceEffects() ? 0 : flightDuration);
    round.deadline = round.pickStartsAt + round.pickSeconds * 1000;
    delete round.voteEnds;
    publishRound();
  }
}

// A separate key per tab avoids overwriting another player's choice.
function submissionKeys() {
  if (!round) return [];
  return Object.keys(onlineRooms ? roomStore.data : roomStore).filter(key =>
    key.startsWith('aux-pick-' + round.id + '-') || key.startsWith('aux-stars-' + round.id + '-') ||
    key.startsWith('aux-clip-vote-' + round.id + '-') ||
    key.startsWith(resultsVoteKey('')) || key.startsWith(ballotKey('')));
}

function clearPicks() {
  for (const key of submissionKeys()) roomStore.removeItem(key);
}

function activePlayers(accounts) {
  const players = [];
  function addPlayer(id, index) {
    const { accountName, stats, titles, ...player } = seatProfile(index, Boolean(accounts));
    if (accounts && accountName) accounts[id] = accountName;
    players.push({ id, ...player });
  }
  addPlayer(round.hostId, 1);
  for (let i = 2; i <= capacity; i++) {
    const id = roomStore.getItem(seatPrefix + i);
    if (id) addPlayer(id, i);
  }
  return players;
}

function writePrompt() {
  title.textContent = 'Write a prompt';
  picker.hidden = rating.hidden = true;
  listening.hidden = promptForm.hidden = false;
  const saved = JSON.parse(roomStore.getItem('aux-pick-' + round.id + '-' + playerId));
  promptInput.value = saved?.promptText || '';
  promptForm.querySelector('button').textContent = saved ? 'Update prompt' : 'Submit prompt';
  promptForm.querySelector('small').textContent = saved ? 'Prompt submitted' : '';
  playback.show(round.track, { clipSeconds: round.clipSeconds });
  scheduleClock(updateClock, round.deadline, 1000);
  updateClock();
  updateCount();
}

promptForm.onsubmit = event => {
  event.preventDefault();
  const promptText = promptInput.value.trim();
  if (!round?.track || round.songs || gameNow() >= round.deadline || readRoom()?.id !== round.id) return;
  if (!promptText) {
    promptInput.focus();
    return;
  }
  roomStore.setItem('aux-pick-' + round.id + '-' + playerId, JSON.stringify({ promptText }));
  promptForm.querySelector('button').textContent = 'Update prompt';
  promptForm.querySelector('small').textContent = 'Prompt submitted';
  updateCount();
};

function addBotPrompt(songs, owner) {
  const { theme } = round.track;
  const matches = prompts.filter(prompt => promptThemes.get(prompt).split(' ').includes(theme));
  const pool = matches.length ? matches : prompts;
  const promptText = pool[Math.floor(Math.random() * pool.length)];
  for (const pick of songs) {
    const words = new Set(normalize(pick.promptText).split(' ').filter(Boolean));
    const related = [theme, ...(titleThemes[theme] || '').split(' ')].some(word => word && words.has(word));
    pick.score = Math.min(5, Math.min(4, Math.ceil(words.size / 2)) + Number(related));
  }
  songs.push({ ...round.track, promptText, owner, score: 0 });
}

function updateCount() {
  if (!round?.deadline || round.songs) return;
  if (round.imposterId && gameNow() < round.pickStartsAt) return;
  const accounts = {};
  let players = activePlayers(accounts);
  if (round.imposterId) {
    players = players.filter(person => round.raters.includes(person.id));
    if (players.length !== round.raters.length) return;
  }
  const songs = [];
  for (const participant of players) {
    const value = roomStore.getItem('aux-pick-' + round.id + '-' + participant.id);
    if (!value) continue;
    const pick = JSON.parse(value);
    if (round.track && !pick.promptText?.trim()) continue;
    songs.push({ ...pick, ...round.track, owner: participant, score: 0 });
  }
  document.querySelector('#pick-count').textContent = songs.length + ' / ' + players.length +
    (round.track ? ' prompts submitted' : ' songs submitted');
  if (!hosting || (songs.length < players.length && gameNow() < round.deadline)) return;
  if (round.series?.againstBot) {
    const owner = { id: 'bot', name: 'Aux Bot', avatar: 'aux-mascot.png' };
    if (round.track) addBotPrompt(songs, owner);
    else {
      const themes = promptThemes.get(round.prompt)?.split(' ') ?? [];
      const pick = botPick(round.prompt, songs, round.series, localStorage);
      for (const song of songs) song.score = botRating(themes, song);
      if (pick) {
        const { id, artist, title } = pick;
        const startSeconds = botClipStart(pick, themes, round.clipSeconds);
        songs.push({ id, artist, title, startSeconds, owner, score: 0 });
      }
    }
    players.push(owner);
  }
  for (let i = songs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [songs[i], songs[j]] = [songs[j], songs[i]];
  }
  round.songs = songs;
  // Keep the original team for the final verdict, including eliminated players.
  if (round.imposterId) round.series.accounts ??= accounts;
  round.accounts = round.series?.accounts ?? accounts;
  round.raters = players.filter(person => person.id !== 'bot').map(person => person.id);
  if (round.series) {
    for (const owner of players) {
      const existing = round.series.scores.find(entry => entry.owner.id === owner.id);
      if (existing) existing.owner = owner;
      else round.series.scores.push({ owner, score: 0 });
    }
  }
  round.index = 0;
  if (!songs.length) return round.imposterId ? beginBallot() : finishRound();
  publishRound();
}

function updateClock() {
  const left = round.deadline - gameNow();
  const seconds = Math.max(0, Math.min(round.pickSeconds, Math.ceil(left / 1000)));
  clock.textContent = formatTime(seconds);
  clock.classList.toggle('ending', seconds <= 10);
  if (!seconds) {
    clearTimeout(timer);
    if (round.track) {
      promptForm.hidden = true;
      title.textContent = 'Collecting prompts…';
      updateCount();
      return;
    }
    cancelSearch();
    closePreview();
    title.textContent = 'Pick a song';
    search.hidden = true;
    results.replaceChildren();
    feedback.textContent = 'Time’s up! Collecting songs…';
    updateCount();
  }
}

function previewSong(song) {
  if (!round?.deadline || round.songs || gameNow() >= round.deadline) return;
  // Keep the search result and any previously submitted pick intact until lock-in.
  draft = { ...song };
  title.textContent = 'Pick a clip';
  document.querySelector('#clip-title').textContent = song.title;
  document.querySelector('#clip-artist').textContent = song.artist;
  picker.hidden = rating.hidden = true;
  listening.hidden = clipHeader.hidden = clipEditor.hidden = false;
  setupTimeline(song.duration);
  playback.show(draft, { clipSeconds: round.clipSeconds, onDuration: setupTimeline, onFromHere: setClipStart });
  document.querySelector('#change-song').focus({ preventScroll: true });
}

function closePreview() {
  playback.stop();
  clipDrag = null;
  draft = null;
  listening.hidden = clipHeader.hidden = clipEditor.hidden = true;
  picker.hidden = rating.hidden = false;
}

function setupTimeline(duration) {
  draft.duration = duration;
  const length = Math.min(duration || Infinity, round.clipSeconds || defaultClipSeconds);
  document.querySelector('#clip-length').textContent = length + 's';
  // A blocked embed may never provide metadata. The start can still be entered in seconds.
  manualStart.hidden = Boolean(duration);
  clipTimeline.hidden = clipStart.hidden = !duration;
  if (duration) {
    clipStart.max = duration - length;
    clipStart.disabled = duration === length;
    clipTimeline.style.setProperty('--clip-width', length / duration * 100 + '%');
    clipScale.replaceChildren();
    const divisions = Math.min(4, duration);
    for (let i = 0; i <= divisions; i++) {
      const label = document.createElement('span');
      label.textContent = formatTime(Math.round(i * duration / divisions));
      clipScale.append(label);
    }
  }
  setClipStart(draft.startSeconds || 0);
}

function setClipStart(seconds) {
  if (!draft) return;
  const max = draft.duration ? Number(clipStart.max) : Infinity;
  draft.startSeconds = Math.max(0, Math.min(Math.floor(seconds), max));
  const range = clipRange(draft, round.clipSeconds);
  document.querySelector('#clip-range').value = range;
  if (draft.duration) {
    clipStart.value = draft.startSeconds;
    clipStart.setAttribute('aria-valuetext', range);
    clipTimeline.style.setProperty('--clip-left', draft.startSeconds / draft.duration * 100 + '%');
  } else if (document.activeElement !== manualSeconds) {
    manualSeconds.value = draft.startSeconds;
  }
}

// Keep the grabbed point under the pointer. Tapping outside centers the clip there.
clipTrack.onpointerdown = event => {
  if (!draft?.duration || clipStart.disabled || !event.isPrimary || event.button !== 0) return;
  const { left, width } = clipTrack.getBoundingClientRect();
  const secondsPerPixel = draft.duration / width;
  const length = draft.duration - Number(clipStart.max);
  const start = event.target === clipWindow ? draft.startSeconds
    : (event.clientX - left) * secondsPerPixel - length / 2;
  clipDrag = { id: event.pointerId, x: event.clientX, start, secondsPerPixel, original: draft.startSeconds };
  clipTrack.setPointerCapture(event.pointerId);
  clipStart.focus({ preventScroll: true });
  setClipStart(Math.round(start));
};

clipTrack.onpointermove = event => {
  if (clipDrag?.id !== event.pointerId) return;
  setClipStart(Math.round(clipDrag.start + (event.clientX - clipDrag.x) * clipDrag.secondsPerPixel));
};

clipTrack.onpointerup = event => {
  if (clipDrag?.id !== event.pointerId) return;
  const changed = draft.startSeconds !== clipDrag.original;
  clipDrag = null;
  if (changed) playback.playClip();
};

clipTrack.onlostpointercapture = event => {
  if (clipDrag?.id !== event.pointerId) return;
  setClipStart(clipDrag.original);
  clipDrag = null;
};

clipStart.oninput = () => setClipStart(clipStart.valueAsNumber);
clipStart.onchange = () => playback.playClip();
manualSeconds.oninput = () => setClipStart(manualSeconds.valueAsNumber || 0);
manualSeconds.onchange = () => {
  if (!draft) return;
  manualSeconds.value = draft.startSeconds;
  playback.playClip();
};

document.querySelector('#change-song').onclick = () => {
  closePreview();
  title.textContent = 'Pick a song';
  if (search.hidden) {
    search.hidden = false;
    findSongs();
  }
  query.focus();
};

document.querySelector('#lock-pick').onclick = () => {
  const current = readRoom();
  if (!draft || !round || current?.id !== round.id || current.songs || gameNow() >= round.deadline) return;
  const song = draft;
  closePreview();
  roomStore.setItem('aux-pick-' + round.id + '-' + playerId, JSON.stringify(song));
  showPick(song);
  updateCount();
};

function showPick(song) {
  cancelSearch();
  title.textContent = 'Pick a song';
  search.hidden = true;
  feedback.textContent = 'Your pick is in! · ' + clipRange(song, round.clipSeconds);
  results.replaceChildren(songButton(song, 'Edit clip', () => previewSong(song)));
}

function songThumbnail(song) {
  const thumbnail = new Image();
  thumbnail.alt = '';
  thumbnail.loading = 'lazy';
  thumbnail.addEventListener('error', () => {
    thumbnail.classList.add('fallback');
    thumbnail.src = 'aux-mascot.png';
  }, { once: true });
  thumbnail.src = 'https://i.ytimg.com/vi/' + encodeURIComponent(song.id) + '/mqdefault.jpg';
  return thumbnail;
}

function songButton(song, action, onClick) {
  const button = document.createElement('button');
  button.className = 'song';
  const info = document.createElement('span');
  const name = document.createElement('strong');
  const artist = document.createElement('small');
  name.textContent = song.title;
  artist.textContent = song.artist;
  info.append(name, artist);
  const label = document.createElement('b');
  label.textContent = action;
  button.append(songThumbnail(song), info, label);
  button.onclick = onClick;
  return button;
}

function decodeTitle(text) {
  const entities = { amp: '&', quot: '"', '#39': "'", lt: '<', gt: '>' };
  return text.replace(/&(amp|quot|#39|lt|gt);/g, (_, key) => entities[key]);
}

function cancelSearch() {
  clearTimeout(searchTimer);
  request?.abort();
}

query.oninput = event => {
  cancelSearch();
  if (!event.isComposing) searchTimer = setTimeout(findSongs, 700);
};

async function findSongs() {
  cancelSearch();
  request = new AbortController();
  const { signal } = request;
  const term = query.value.trim();
  if (term) search.classList.add('has-searched');
  if (term && !normalize(term)) {
    results.replaceChildren();
    feedback.textContent = 'Enter a song, artist or lyric.';
    return;
  }
  feedback.textContent = 'Searching…';
  let songs;
  let message = '';
  try {
    if (location.protocol !== 'file:') {
      const params = new URLSearchParams({ q: term });
      const response = await fetch('/api/youtube?' + params, {
        signal, headers: { 'X-Aux-Clash': 'search' }
      });
      const data = await response.json();
      if (!response.ok) {
        if (data.error === 'quota') message = 'YouTube search limit reached. ';
        else if (data.error === 'access') message = 'Check the YouTube key and API settings. ';
        else message = 'YouTube unavailable. ';
      } else if (data.enabled) {
        songs = (data.songs || []).filter(song => /^[\w-]{11}$/.test(song.id));
        for (const song of songs) song.title = decodeTitle(song.title);
        message = term ? 'YouTube results' : '';
      }
    }
  } catch {
    message = 'YouTube unavailable. ';
  }
  if (signal.aborted) return;
  if (!songs) {
    songs = searchDemo(term);
    message += 'Demo search · ' + samples.length + ' YouTube songs';
  }
  const replacing = Boolean(round?.songs);
  if (replacing) songs = songs.filter(song => song.id !== round.songs[round.index].id);
  if (!songs.length && term) message += ' · No matches. Try different words.';
  feedback.textContent = message;
  results.replaceChildren();
  for (const song of songs) {
    results.append(replacing
      ? songButton(song, 'Use', () => replaceVersion(song))
      : songButton(song, 'Preview', () => previewSong(song)));
  }
  results.scrollTop = 0;
}

search.onsubmit = event => {
  event.preventDefault();
  findSongs();
};

function showSong() {
  const song = round.songs[round.index];
  const progress = (round.index + 1) + ' / ' + round.songs.length;
  title.textContent = round.track ? 'Prompt ' + progress + ' · ' + round.prompt
    : 'Song ' + progress + ' · ' + clipRange(song, round.clipSeconds);
  statusText.textContent = song.promptText || song.title + ' · ' + song.artist;
  // Reverse already shows the submitted prompt. Keep Impostor prompts secret.
  ratingPrompt.textContent = round.track || round.imposterId ? '' : round.prompt;
  ratingPrompt.hidden = !ratingPrompt.textContent;
  const currentPick = document.querySelector('#current-pick');
  currentPick.hidden = Boolean(round.series?.anonymousPicks);
  if (currentPick.hidden) currentPick.replaceChildren();
  else displayPlayerName(currentPick, song.owner, true);
  next.hidden = true;
  playback.show(song, { isHost: hosting && !round.track, clipSeconds: round.clipSeconds });
  if (round.imposterId) {
    rating.hidden = true;
    clipVote.hidden = false;
    updateClipVotes();
    return;
  }
  updateRatings();
}

function clipVoteKey(id) {
  return 'aux-clip-vote-' + round.id + '-' + round.index + '-' + id;
}

function votingOnClip(state) {
  return state?.imposterId && state.songs?.[state.index] && !state.ballotEnds && !state.outcome;
}

skipClip.onclick = () => {
  const current = readRoom();
  if (!votingOnClip(current) || current.id !== round?.id || current.index !== round.index ||
      !current.raters.includes(playerId)) return;
  const key = clipVoteKey(playerId);
  if (roomStore.getItem(key)) roomStore.removeItem(key);
  else roomStore.setItem(key, 'skip');
  updateClipVotes();
};

function updateClipVotes() {
  if (!votingOnClip(round)) return;
  const needed = Math.ceil(round.raters.length * voteFraction);
  const votes = round.raters.filter(id => roomStore.getItem(clipVoteKey(id)) === 'skip').length;
  const mine = roomStore.getItem(clipVoteKey(playerId)) === 'skip';
  skipClip.hidden = !round.raters.includes(playerId);
  skipClip.setAttribute('aria-pressed', mine);
  skipClip.textContent = mine ? '✓ Skip voted' : 'Skip clip';
  clipVotes.textContent = votes + ' / ' + needed + ' votes needed · 60%';
  if (hosting && votes >= needed) finishSong();
}

function ratingKey(id) {
  return 'aux-stars-' + round.id + '-' + round.index + '-' + id;
}

function submitRating(value) {
  const current = readRoom();
  if (!round?.songs || current?.id !== round.id || current.index !== round.index || current.finished ||
      !round.raters.includes(playerId) || round.songs[round.index].owner.id === playerId ||
      !Number.isInteger(value) || value < 1 || value > 5 || roomStore.getItem(ratingKey(playerId))) return;
  roomStore.setItem(ratingKey(playerId), String(value));
  updateRatings();
}

for (let value = 1; value <= 5; value++) {
  const button = document.createElement('button');
  button.textContent = '★';
  button.setAttribute('aria-label', value + (value === 1 ? ' star' : ' stars'));
  button.onclick = () => submitRating(value);
  stars.append(button);
}

function updateRatings() {
  if (!round?.songs || round.finished || round.imposterId) return;
  const song = round.songs[round.index];
  // Freeze the voter list at the start of playback. A new tab cannot vote on only part of a round.
  const active = new Set(activePlayers().map(person => person.id));
  const eligible = round.raters.filter(id => id !== song.owner.id);
  const scores = [];
  let pending = 0;
  for (const id of eligible) {
    const value = Number(roomStore.getItem(ratingKey(id)));
    if (Number.isInteger(value) && value >= 1 && value <= 5) scores.push(value);
    else if (active.has(id)) pending++;
  }
  const mine = Number(roomStore.getItem(ratingKey(playerId)));
  const ownSong = song.owner.id === playerId;
  stars.hidden = !eligible.includes(playerId);
  Array.from(stars.children).forEach((button, i) => {
    button.disabled = stars.hidden || Boolean(mine);
    button.classList.toggle('filled', i < mine);
  });
  const item = round.track ? 'prompt' : 'song';
  stars.setAttribute('aria-label', 'Rate this ' + item);
  document.querySelector('#rate-title').textContent = ownSong ? (round.track ? 'Your prompt' : 'Your pick') + ' · No self-rating'
    : stars.hidden ? 'You can vote next round' : mine ? 'Your rating' : 'Rate this ' + item;
  document.querySelector('#rating-progress').textContent = scores.length + ' / ' + (scores.length + pending) + ' ratings';
  if (!hosting || pending) return;
  if (!scores.length) {
    document.querySelector('#rating-progress').textContent = round.series?.againstBot
      ? 'Aux Bot gave you ' + song.score + ' / 5 stars'
      : 'No other players available to rate this ' + item + '.';
    next.textContent = round.index + 1 === round.songs.length ? 'Show results' : 'Next ' + item;
    next.hidden = !picker.hidden;
    return;
  }
  song.score = scores.reduce((sum, score) => sum + score, 0);
  finishSong();
}

function finishSong() {
  if (round.index + 1 === round.songs.length) {
    if (round.imposterId) return beginBallot();
    finishRound();
  } else {
    round.index++;
    roomStore.setItem(lobbyKey, JSON.stringify(round));
    if (picker.hidden) showSong();
    else displayLobby();
  }
}

// Only the host commits scores. Rendering or rejoining never adds them again.
function finishRound() {
  if (!hosting || round.finished) return;
  round.finished = true;
  const series = round.series;
  if (series) {
    for (const entry of series.scores) {
      const pick = round.songs.find(song => song.owner.id === entry.owner.id);
      entry.score += pick?.score || 0;
      // Retain just the highest rated clip. Equal ratings keep the earlier pick.
      if (pick && (!entry.best || pick.score > entry.best.score)) {
        entry.best = { ...pick, roundNumber: series.number, clipSeconds: round.clipSeconds };
      }
    }
    if (series.number < series.total) round.nextAt = gameNow() + resultsDuration;
    else if (series.scores.some(entry => entry.best)) {
      const hasWinner = series.scores.some(entry => entry.score > 0);
      round.revealAt = gameNow() + (hasWinner ? revealDuration : 0);
      round.encoreAt = round.revealAt + resultsDuration;
    }
  }
  accountSession.queueResults(round, playerId, preferences.streamer && seatAccount);
  publishRound();
}

function resultEntry(song, rank, onPodium) {
  if (song.promptText) {
    song = { ...song, title: song.promptText, artist: song.title + ' · ' + song.artist };
  }
  const entry = document.querySelector('#result-entry').content.firstElementChild.cloneNode(true);
  entry.dataset.rank = rank;
  const sleeve = entry.querySelector('.record-sleeve');
  if (onPodium || !song.id) {
    const picture = new Image();
    picture.alt = '';
    const avatar = onPodium && song.owner.avatar;
    if (avatar) {
      picture.addEventListener('error', () => { picture.src = 'aux-mascot.png'; }, { once: true });
    }
    picture.src = avatar || 'aux-mascot.png';
    sleeve.append(picture);
  } else {
    sleeve.append(songThumbnail(song));
  }
  const player = entry.querySelector('b');
  displayPlayerName(player, song.owner);
  entry.querySelector('small').hidden = song.owner.id !== playerId;
  entry.querySelector('.result-track').textContent = song.title;
  entry.querySelector('.result-artist').textContent = song.artist;
  entry.querySelector('.result-info').title = player.textContent + ' · ' + song.title + ' · ' + song.artist;
  const score = entry.querySelector('.result-score');
  score.textContent = song.score;
  score.setAttribute('aria-label', song.score + (song.score === 1 ? ' star' : ' stars'));
  const place = entry.querySelector('.place');
  place.textContent = rank || '–';
  place.setAttribute('aria-label', rank ? 'Rank ' + rank : 'Unranked');
  return entry;
}

function showGameEnd() {
  gameEnd.hidden = false;
  backToLobby.hidden = playAgain.hidden = !hosting;
  hostWait.hidden = leaveGame.hidden = hosting;
  playAgain.disabled = Boolean(round.imposterId && imposterSeats().length < 3);
  playAgain.textContent = playAgain.disabled ? 'Need 3+ players' : 'Play Again';
}

function showResults() {
  document.querySelector('#best-label').textContent = round.track ? 'Best prompt' : 'Play best song';
  const intermediate = Boolean(round.nextAt);
  const voting = intermediate || Boolean(round.encoreAt);
  seriesBar.hidden = !intermediate;
  countdown.hidden = !intermediate;
  skipResults.hidden = !intermediate;
  encoreVote.hidden = !round.encoreAt;
  if (!voting) showGameEnd();
  if (round.encore) return showEncore();
  renderScores(!intermediate && Boolean(round.series));
  if (!voting) return;
  const remainingMs = round.revealAt - gameNow();
  if (remainingMs > 0) {
    const announcement = [...statusText.childNodes];
    game.classList.add('drumroll');
    statusText.textContent = 'And the winner is…';
    const leaders = standings.querySelectorAll('[data-rank="1"]');
    for (const leader of leaders) leader.inert = true;
    revealTimer = setTimeout(() => {
      game.classList.remove('drumroll');
      statusText.replaceChildren(...announcement);
      for (const leader of leaders) {
        leader.inert = false;
        if (!reduceEffects() && leader.closest('#podium')) celebrate(leader);
      }
      startResultsVote();
    }, remainingMs);
    stopDrumroll = playDrumroll(revealDuration, remainingMs);
  } else {
    startResultsVote();
  }
}

function celebrate(leader) {
  for (let i = 0; i < 32; i++) {
    const flake = document.createElement('i');
    flake.className = 'confetti';
    flake.setAttribute('aria-hidden', 'true');
    flake.style.background = ['#ffe19a', 'var(--lime)', 'var(--purple)', 'var(--paper)'][i % 4];
    leader.append(flake);
    const x = (Math.random() - .5) * Math.min(innerWidth, 820);
    const y = 60 + Math.random() * 170;
    const spin = 360 + Math.random() * 600;
    flake.animate([
      { transform: 'scale(.4)', easing: 'cubic-bezier(.15,.7,.5,1)' },
      { transform: `translate(${x * .8}px, ${-y}px) rotate(${spin / 2}deg)`, offset: .4, easing: 'ease-in' },
      { transform: `translate(${x}px, 240px) rotate(${spin}deg)`, opacity: 0 }
    ], { duration: 1100 + Math.random() * 800 }).onfinish = () => flake.remove();
  }
}

function startResultsVote() {
  if (round.encoreAt) showGameEnd();
  scheduleClock(updateResultsClock, round.nextAt || round.encoreAt, 1000);
  updateResultsClock();
  updateResultsVotes();
}

function showEncore() {
  const song = round.series.scores.map(entry => entry.best).filter(Boolean)
    .sort((a, b) => b.score - a.score || a.roundNumber - b.roundNumber)[0];
  game.classList.add('encore');
  title.dataset.progress = '';
  title.textContent = round.track ? 'Prompt of the game' : 'Song of the game';
  document.title = title.textContent + ' · AUX CLASH';
  statusText.textContent = song.promptText || song.title;
  document.querySelector('#result-prompt').textContent = round.track ? song.title + ' · ' + song.artist : song.artist;
  document.querySelector('#podium').replaceChildren();
  document.querySelector('#score-list').replaceChildren();
  standings.hidden = false;
  const winnerPick = document.querySelector('#winner-pick');
  if (round.series.anonymousPicks) winnerPick.textContent = 'Anonymous pick';
  else displayPlayerName(winnerPick, song.owner, true);
  winnerPick.append(' · Round ' + song.roundNumber);
  document.querySelector('#winner-score').textContent = '★ ' + song.score;
  winnerSong.append(listening);
  rating.hidden = true;
  winnerSong.hidden = listening.hidden = false;
  playback.show(song, { clipSeconds: song.clipSeconds });
}

function resultsVoteKey(id) {
  return 'aux-skip-results-' + round.id + '-' + id;
}

skipResults.onclick = playBest.onclick = () => {
  const deadline = round?.nextAt || round?.encoreAt;
  if (!deadline || gameNow() < round.revealAt || gameNow() >= deadline || readRoom()?.id !== round.id) return;
  const key = resultsVoteKey(playerId);
  if (roomStore.getItem(key)) roomStore.removeItem(key);
  else roomStore.setItem(key, 'skip');
  updateResultsVotes();
};

function updateResultsVotes() {
  if ((!round?.nextAt && !round?.encoreAt) || gameNow() < round.revealAt) return;
  const players = activePlayers();
  const needed = round.encoreAt ? Math.floor(players.length / 2) + 1 : Math.ceil(players.length * voteFraction);
  const votes = players.filter(({ id }) => roomStore.getItem(resultsVoteKey(id))).length;
  const button = round.encoreAt ? playBest : skipResults;
  button.setAttribute('aria-pressed', Boolean(roomStore.getItem(resultsVoteKey(playerId))));
  button.querySelector('span').textContent = votes + ' / ' + needed;
  button.title = round.encoreAt ? 'A majority starts the encore early'
    : 'Skip to the next ' + (round.track ? 'song' : 'prompt') + ' with 60% of players';
  if (votes >= needed) finishResultsVote();
}

function updateResultsClock() {
  const seconds = Math.max(0, Math.ceil(((round.nextAt || round.encoreAt) - gameNow()) / 1000));
  if (round.encoreAt) encoreCountdown.textContent = 'Auto-play in ' + seconds + 's';
  else countdown.textContent = 'Next round in ' + seconds + 's';
  if (seconds) return;
  clearTimeout(timer);
  finishResultsVote();
}

function finishResultsVote() {
  if (!hosting || readRoom()?.id !== round.id) return;
  if (round.nextAt) return advanceRound();
  if (!round.encoreAt) return;
  delete round.encoreAt;
  round.encore = true;
  publishRound();
}

roundView.onclick = () => renderScores(false);
totalView.onclick = () => renderScores(true);

function renderScores(overall) {
  const finale = !round.nextAt;
  game.classList.toggle('finale', finale);
  roundView.setAttribute('aria-pressed', !overall);
  totalView.setAttribute('aria-pressed', overall);
  const scores = overall ? round.series.scores.map(entry => {
    if (finale) {
      const pick = entry.best;
      return { ...entry, id: pick?.id, promptText: pick?.promptText, title: pick?.title || 'No pick', artist: pick?.artist || '' };
    }
    const pick = round.songs.find(song => song.owner.id === entry.owner.id);
    return { ...entry, id: pick?.id, title: '+' + (pick?.score || 0) + ' this round', artist: pick?.promptText || pick?.title || 'No pick' };
  }) : round.songs;
  const ranked = [...scores].sort((a, b) => b.score - a.score);
  const best = ranked[0]?.score;
  const winners = best ? ranked.filter(song => song.score === best) : [];
  const podium = document.querySelector('#podium');
  const list = document.querySelector('#score-list');
  podium.replaceChildren();
  list.replaceChildren();
  title.dataset.progress = '';
  title.textContent = finale ? 'Final podium' : overall ? 'Overall scores' : 'Round results';
  if (!finale && round.series) title.textContent += ' · ' + round.series.number + '/' + round.series.total;
  document.title = title.textContent + ' · AUX CLASH';
  if (!best) {
    statusText.textContent = overall ? 'No points scored' : ranked.length ? 'No ratings this round'
      : round.track ? 'No prompts submitted' : 'No songs submitted';
  } else {
    const accent = document.createElement('span');
    accent.textContent = winners.length > 1 ? 'tie!' : overall && round.nextAt ? 'leads!' : 'wins!';
    if (winners.length > 1) statusText.textContent = 'It’s a';
    else displayPlayerName(statusText, winners[0].owner);
    statusText.append(' ', accent);
  }
  document.querySelector('#result-prompt').textContent = finale
    ? (round.track ? 'Personal best prompts' : 'Personal best picks') + ' · Ranked by total stars' : round.prompt;
  standings.hidden = false;

  // Keep tied players together, even if the group crosses the podium cutoff.
  let podiumSize = Math.min(3, ranked.filter(song => song.score > 0).length);
  while (podiumSize && ranked[podiumSize - 1].score === ranked[podiumSize]?.score) podiumSize--;
  let rank = 0;
  ranked.forEach((song, i) => {
    if (i === 0 || song.score !== ranked[i - 1].score) rank = i + 1;
    const target = i < podiumSize ? podium : list;
    const row = resultEntry(song, best ? rank : 0, target === podium);
    if (finale && song.best) {
      const badge = document.createElement('span');
      badge.className = 'best-rating';
      badge.textContent = '★ ' + song.best.score;
      badge.title = 'Best pick · Round ' + song.best.roundNumber;
      row.querySelector('.record-sleeve').append(badge);
    }
    if (!overall && round.series?.total > 1) {
      const total = round.series.scores.find(entry => entry.owner.id === song.owner.id);
      const label = document.createElement('small');
      label.textContent = total.score + ' total';
      row.querySelector('.result-score').append(label);
    }
    target.append(row);
  });
}

document.querySelector('#versions').onclick = () => {
  if (!hosting || !round?.songs) return;
  playback.stop();
  title.textContent = 'Other versions';
  listening.hidden = true;
  next.hidden = true;
  pickMeta.hidden = true;
  picker.hidden = false;
  search.hidden = false;
  backToPlayer.hidden = false;
  query.value = songSearchTerm(round.songs[round.index]);
  findSongs();
  query.focus();
};

backToPlayer.onclick = displayLobby;

function replaceVersion(song) {
  const current = readRoom();
  if (!hosting || !round?.songs || current?.id !== round.id || current.index !== round.index) return;
  const pick = current.songs[current.index];
  // The replacement recording can have a different runtime.
  delete pick.duration;
  Object.assign(pick, song);
  roomStore.setItem(lobbyKey, JSON.stringify(current));
  displayLobby();
}

function publishRound() {
  roomStore.setItem(lobbyKey, JSON.stringify(round));
  displayLobby();
}

function imposterSeats() {
  return [playerId, ...guestSeats.map(i => roomStore.getItem(seatPrefix + i)).filter(Boolean)];
}

function rosterPresent() {
  const seats = new Set(imposterSeats());
  return (round.outcome?.survivors ?? round.raters).every(id => seats.has(id));
}

function rolePrompt(state, id) {
  return id === state.imposterId ? 'Hint · ' + state.hint : state.prompt;
}

function playerBadge(badge, owner) {
  badge.textContent = Array.from(owner.name)[0]?.toUpperCase() || '?';
  if (owner.avatar) {
    const photo = new Image();
    photo.alt = '';
    photo.onload = () => badge.replaceChildren(photo);
    photo.src = owner.avatar;
  }
}

function revealCard(label, headline, detail, until, kind, owner) {
  title.textContent = label;
  statusText.textContent = '';
  roleCard.dataset.kind = kind;
  const center = roleCard.querySelector('.disc-label');
  // A fresh label also prevents a late portrait load from covering the role.
  const face = document.createElement('span');
  if (owner) playerBadge(face, owner);
  else if (kind === 'sealed' || kind === 'skip') face.textContent = kind === 'sealed' ? '?' : '»';
  else {
    const mark = { caught: 'bluff', miss: 'innocent', victory: 'victory' }[kind] || kind;
    face.innerHTML = '<svg viewBox="0 0 64 64"><use href="#mark-' + mark + '"/></svg>';
  }
  center.replaceChildren(face);
  roleCard.querySelector('strong').textContent = headline;
  roleCard.querySelector('p').textContent = detail;
  roleCard.hidden = false;
  if (kind === 'victory') {
    showGameEnd();
    return;
  }
  revealTimer = setTimeout(() => {
    if (round?.outcome && (round.outcome.winner || gameNow() < round.outcome.winnerAt)) showDeduction();
    else if (round && !round.songs && gameNow() < round.pickStartsAt) showIntro();
    else displayLobby();
  }, Math.max(0, until - gameNow()));
}

// A suspended tab may resume with the previous reveal timer still throttled.
window.addEventListener('visibilitychange', () => {
  if (!document.hidden && !roleCard.hidden && round?.imposterId && !round.songs && !round.ballotEnds && !round.outcome) {
    displayLobby();
  }
});

function showIntro() {
  const bluff = playerId === round.imposterId;
  const clueAt = round.pickStartsAt - 3500;
  if (gameNow() < clueAt - 2200) {
    revealCard('Your role', 'Who are you?', 'Keep your role secret', clueAt - 2200, 'sealed');
  } else if (gameNow() < clueAt) {
    revealCard('Your role', bluff ? 'Impostor' : 'Innocent',
      bluff ? 'Blend in. Only you get a hint.' : 'Find the player who only gets a hint.',
      clueAt, bluff ? 'bluff' : 'innocent');
  } else {
    revealCard(bluff ? 'Your hint' : 'Your prompt', bluff ? round.hint : round.prompt,
      'Get ready to pick a song', round.pickStartsAt, 'clue');
  }
}

function ballotKey(id) {
  return 'aux-ballot-' + round.id + '-' + id;
}

function ballotWinner(votes) {
  const counts = new Map();
  for (const id of votes) counts.set(id, (counts.get(id) || 0) + 1);
  const highest = Math.max(...counts.values());
  const leaders = [...counts.keys()].filter(id => counts.get(id) === highest);
  return leaders.length === 1 ? leaders[0] : 'skip';
}

function beginBallot() {
  round.ballotEnds = gameNow() + 45000;
  publishRound();
}

function updateBallotClock() {
  const left = Math.max(0, round.ballotEnds - gameNow());
  ballotTime.value = left;
  document.querySelector('#ballot-clock').textContent = formatTime(Math.ceil(left / 1000));
  if (!left) updateBallot();
}

function updateBallot() {
  if (!round?.ballotEnds) return;
  const votes = round.raters.map(id => roomStore.getItem(ballotKey(id)))
    .filter(id => id === 'skip' || round.raters.includes(id));
  const seconds = Math.max(0, Math.ceil((round.ballotEnds - gameNow()) / 1000));
  const mine = roomStore.getItem(ballotKey(playerId));
  for (const button of suspects.children) {
    button.setAttribute('aria-pressed', button.value === mine);
    button.disabled = !seconds || !round.raters.includes(playerId);
  }
  const progress = votes.length + ' / ' + round.raters.length + ' voted';
  if (ballotProgress.textContent !== progress) ballotProgress.textContent = progress;
  if (!hosting || (seconds && votes.length < round.raters.length)) return;
  if (!rosterPresent()) return;
  delete round.ballotEnds;
  const elected = ballotWinner(votes);
  const survivors = round.raters.filter(id => id !== elected);
  const winner = elected === round.imposterId ? 'Innocents'
    : survivors.length <= 2 || round.series.number >= round.series.total ? 'Impostor' : null;
  const revealAt = gameNow();
  const winnerAt = revealAt + (elected === 'skip' ? 2400 : 4000);
  round.outcome = { elected, votes, survivors, winner, revealAt, winnerAt };
  if (winner) accountSession.queueResults(round, playerId, preferences.streamer && seatAccount);
  publishRound();
}

function showDeduction() {
  const { series, outcome, raters, imposterId } = round;
  const players = series.scores.filter(entry => raters.includes(entry.owner.id));
  const player = id => players.find(entry => entry.owner.id === id).owner;
  const name = id => player(id).name;
  const spectator = !raters.includes(playerId);
  const skipped = outcome?.elected === 'skip';
  const now = gameNow();
  if (outcome && (outcome.winner || now < outcome.winnerAt)) {
    const { winner, elected, revealAt, winnerAt } = outcome;
    if (winner && now >= winnerAt) {
      const caught = winner === 'Innocents';
      return revealCard('Game over', caught ? 'Innocents win!' : 'Impostor wins!',
        caught ? name(imposterId) + ' was caught.'
          : name(imposterId) + (outcome.survivors.length === 2 ? ' made it to the final two.' : ' survived every round.'),
        null, 'victory');
    }
    if (skipped) return revealCard('Vote skipped', 'Nobody out', 'Everyone stays in', winnerAt, 'skip');
    if (now < revealAt + 1750) {
      const count = outcome.votes.filter(id => id === elected).length;
      stopDrumroll ??= playDrumroll(1750, revealAt + 1750 - now, elected === imposterId ? 'correct' : 'miss');
      return revealCard('Voted out', name(elected), count + (count === 1 ? ' vote' : ' votes'),
        revealAt + 1750, 'ejected', player(elected));
    }
    const caught = outcome.elected === imposterId;
    return revealCard('Role revealed', name(elected), caught ? 'was the Impostor' : 'was Innocent',
      winnerAt, caught ? 'caught' : 'miss');
  }
  deduction.hidden = false;
  deduction.dataset.phase = outcome ? 'results' : 'voting';
  ballotTime.hidden = Boolean(outcome);
  suspects.replaceChildren();
  title.textContent = spectator ? 'Spectating' : 'Cast your vote';
  statusText.textContent = 'Who is the Impostor?';
  verdict.textContent = spectator ? 'Voting in progress' : rolePrompt(round, playerId);
  if (outcome) {
    const { survivors, elected } = outcome;
    title.textContent = survivors.length + ' players left';
    statusText.textContent = skipped ? 'Vote skipped' : name(elected) + ' was Innocent';
    verdict.textContent = skipped ? 'Same prompt next round. The Impostor gets a new hint.'
      : 'The Impostor is still in. A new prompt is coming.';
    next.hidden = !hosting;
    next.textContent = 'Next round';
    ballotProgress.textContent = !survivors.includes(playerId) ? 'You’re spectating'
      : hosting ? '' : 'Waiting for the host';
  }
  for (const { owner } of [...players, { owner: { id: 'skip', name: 'Skip' } }]) {
    const skipRow = owner.id === 'skip';
    const row = document.createElement(outcome ? 'div' : 'button');
    const badge = document.createElement('span');
    const label = document.createElement('strong');
    const detail = document.createElement('small');
    row.className = skipRow ? 'skip-row' : 'suspect';
    badge.className = 'ballot-avatar';
    if (skipRow) badge.textContent = '»';
    else playerBadge(badge, owner);
    label.textContent = owner.name;
    if (owner.id === playerId) {
      const tag = document.createElement('em');
      tag.textContent = 'You';
      label.append(tag);
    }
    if (outcome) {
      const count = outcome.votes.filter(id => id === owner.id).length;
      row.style.setProperty('--share', (100 * count / Math.max(1, outcome.votes.length)) + '%');
      detail.textContent = count + (count === 1 ? ' vote' : ' votes');
      if (outcome.elected === owner.id) row.classList.add('elected');
    } else {
      const song = round.songs.find(song => song.owner.id === owner.id);
      detail.textContent = skipRow ? 'No elimination · Ties also skip' : song ? song.title : 'No pick';
      detail.title = detail.textContent;
      row.value = owner.id;
      row.onclick = () => {
        const current = readRoom();
        if (spectator || current?.id !== round.id || !(current.ballotEnds > gameNow())) return;
        roomStore.setItem(ballotKey(playerId), owner.id);
        updateBallot();
      };
    }
    row.append(badge, label, detail);
    suspects.append(row);
  }
  if (!outcome) {
    scheduleClock(updateBallotClock, round.ballotEnds, 500);
    updateBallotClock();
    updateBallot();
  }
}

function advanceRound({ skipped = false } = {}) {
  if (!hosting) return;
  clearPicks();
  const intro = skipped || reduceEffects() ? 0 : wipeDuration;
  const continuing = round?.outcome && !round.outcome.winner;
  const retry = continuing && round.outcome.elected === 'skip';
  const series = skipped || round?.nextAt || continuing
    ? round.series
    : {
        number: 1, total: Number(roundCount.value), scores: [],
        imposter: gameMode.value === 'imposter',
        reverse: gameMode.value === 'reverse',
        againstBot: soloLobby(),
        anonymousPicks: document.querySelector('#anonymous-picks').value === 'on'
      };
  if (series.imposter && (imposterSeats().length < 3 || (retry && !rosterPresent()))) return returnToLobby();
  if (!skipped && (round?.nextAt || continuing)) series.number++;
  let track, prompt;
  if (retry) {
    prompt = round.prompt;
  } else if (series.reverse) {
    track = drawReverseSong(series, round?.track?.id);
    prompt = track.title + ' · ' + track.artist;
  } else {
    if (!remaining.length) remaining = prompts.filter(prompt => prompt !== round?.prompt);
    prompt = remaining.splice(Math.floor(Math.random() * remaining.length), 1)[0];
  }
  const previous = continuing ? round : null;
  round = {
    series,
    id: crypto.randomUUID(), hostId: playerId, prompt, track,
    voteEnds: gameNow() + intro + voteDuration, pickSeconds: Number(durationSelect.value),
    clipSeconds: track ? 30 : Number(clipDurationSelect.value)
  };
  if (series.imposter) {
    delete round.voteEnds;
    round.raters = previous?.outcome?.survivors ?? imposterSeats();
    round.imposterId = previous?.imposterId ?? round.raters[Math.floor(Math.random() * round.raters.length)];
    round.hint = drawClue(prompt);
    round.pickStartsAt = gameNow() + 6500;
    round.deadline = round.pickStartsAt + round.pickSeconds * 1000;
  }
  publishRound();
}

next.onclick = () => {
  if (!hosting || next.hidden) return;
  if (round.outcome && !round.outcome.winner) advanceRound();
  else if (!round.imposterId) finishSong();
};
start.onclick = () => {
  if (hosting && readRoom() === 'waiting') advanceRound();
  else displayLobby();
};

window.addEventListener('storage', event => {
  if (!seat) return;
  if (event.key === lobbyKey) {
    if (event.newValue) {
      displayLobby();
      return;
    }
    // Let the host reload the page without dropping the other tabs' seats.
    setTimeout(() => {
        if (seat && !readRoom()) {
        releaseSeat();
        displayLobby();
      }
    }, 1200);
  } else if (lobbySettings.some(setting => setting.key === event.key)) {
    syncLobbySettings();
  } else if (event.key?.startsWith(namePrefix)) {
    renderPlayers();
  } else if (event.key?.startsWith(seatPrefix)) {
    renderPlayers();
    updateStartLabel(readRoom());
    if (round?.outcome?.winner && !gameEnd.hidden) showGameEnd();
    updateVote();
    // A guest reloading the tab briefly vacates their seat.
    setTimeout(() => {
      if (hosting && round?.imposterId && !round.outcome?.winner && !rosterPresent()) {
        return returnToLobby();
      }
      updateResultsVotes();
      if (round?.ballotEnds) updateBallot();
      updateCount();
      updateRatings();
    }, event.newValue ? 0 : 1200);
  }
  else if (votingOnClip(round) && event.key?.startsWith(clipVoteKey(''))) updateClipVotes();
  else if (round?.ballotEnds && event.key?.startsWith(ballotKey(''))) updateBallot();
  else if (round?.voteEnds && event.key?.startsWith(voteKey(''))) updateVote();
  else if ((round?.nextAt || round?.encoreAt) && event.key?.startsWith(resultsVoteKey(''))) updateResultsVotes();
  else if (round?.songs && event.key?.startsWith(ratingKey(''))) updateRatings();
  else if (round && !round.songs && event.key?.startsWith('aux-pick-' + round.id + '-')) updateCount();
});

function returnToLobby() {
  if (hosting) {
    clearVotes();
    clearPicks();
    roomStore.setItem(lobbyKey, 'waiting');
    displayLobby();
  } else {
    showPage(false);
    resetRound();
  }
}

backToLobby.onclick = () => {
  if (hosting && !gameEnd.hidden) returnToLobby();
};
playAgain.onclick = () => {
  if (hosting && !gameEnd.hidden && !playAgain.disabled) advanceRound();
};

function connect(profile) {
  if (!enterLobby(profile)) return;
  if (hosting) {
    const saved = JSON.parse(sessionStorage.getItem('aux-last-round'));
    sessionStorage.removeItem('aux-last-round');
    if (saved?.code === code && performance.getEntriesByType('navigation')[0]?.type === 'reload') {
      for (const [key, value] of saved.picks) roomStore.setItem(key, value);
      roomStore.setItem(lobbyKey, JSON.stringify(saved.round));
    }
  }
  displayLobby();
}

let connection = 0;
async function connectLobby() {
  const current = ++connection;
  const profile = await accountSession.ready;
  if (current !== connection) return;
  if (onlineRooms) return enterOnline(profile, current);
  const join = () => {
    if (current === connection) connect(profile);
  };
  // Serialize simultaneous joins so two tabs cannot claim the last slot.
  withLobbyLock(join);
}

connectLobby();
window.addEventListener('pageshow', event => {
  if (event.persisted) connectLobby();
});

window.addEventListener('pagehide', () => {
  connection++;
  if (!onlineRooms && hosting && round) {
    const keys = round.voteEnds ? Object.keys(roomStore).filter(key => key.startsWith(voteKey(''))) : submissionKeys();
    const picks = keys.map(key => [key, roomStore.getItem(key)]);
    sessionStorage.setItem('aux-last-round', JSON.stringify({ code, round, picks }));
    clearPicks();
    clearVotes();
  }
  releaseSeat();
  resetRound();
});
