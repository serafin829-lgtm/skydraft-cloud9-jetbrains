/**
 * Competitive Pro-Meta Champion Database (48 Champions across Top, Jungle, Mid, Bot, Support)
 * Attributes calibrated for pro tournament draft evaluation (Damage profile, Engage, Peel, Early Tempo, Scaling, Flex).
 */
export const ROLES = ["TOP", "JNG", "MID", "BOT", "SUP"];

export const CHAMPIONS = [
  // TOP (10)
  { id: "ksante", name: "K'Sante", role: "TOP", flex: ["TOP"], dmg: "AD", engage: 78, peel: 88, early: 62, scaling: 86, baseWr: 52.1, tags: ["warden", "frontline", "side-lane"], synergies: ["orianna", "azir", "jinx", "sejuani"], counters: ["renekton", "gnar"] },
  { id: "rumble", name: "Rumble", role: "TOP", flex: ["TOP", "MID"], dmg: "AP", engage: 82, peel: 35, early: 88, scaling: 76, baseWr: 53.0, tags: ["aoe", "lane-bully", "objective-control"], synergies: ["jarvaniv", "vi", "maokai", "rell"], counters: ["ksante", "ornn"] },
  { id: "renekton", name: "Renekton", role: "TOP", flex: ["TOP"], dmg: "AD", engage: 76, peel: 40, early: 92, scaling: 55, baseWr: 50.8, tags: ["dive", "early-skirmish", "point-click-cc"], synergies: ["nidalee", "taliyah", "elise", "vi"], counters: ["jax", "aatrox"] },
  { id: "gnar", name: "Gnar", role: "TOP", flex: ["TOP"], dmg: "AD", engage: 86, peel: 60, early: 72, scaling: 78, baseWr: 51.4, tags: ["teamfight", "splitpush", "flex-blind"], synergies: ["orianna", "maokai", "jinx"], counters: ["ksante", "sion"] },
  { id: "jax", name: "Jax", role: "TOP", flex: ["TOP", "JNG"], dmg: "MIXED", engage: 72, peel: 42, early: 65, scaling: 92, baseWr: 51.6, tags: ["duelist", "side-lane", "scaling"], synergies: ["orianna", "lulu", "sejuani"], counters: ["gnar", "aatrox"] },
  { id: "aatrox", name: "Aatrox", role: "TOP", flex: ["TOP"], dmg: "AD", engage: 70, peel: 45, early: 78, scaling: 76, baseWr: 50.9, tags: ["bruiser", "drain-tank", "skirmish"], synergies: ["sejuani", "rell", "orianna"], counters: ["rumble", "ornn"] },
  { id: "ornn", name: "Ornn", role: "TOP", flex: ["TOP"], dmg: "MIXED", engage: 92, peel: 78, early: 58, scaling: 94, baseWr: 51.9, tags: ["tank", "engage", "scaling-items"], synergies: ["azir", "jinx", "kaisa", "aphelios"], counters: ["renekton", "gnar"] },
  { id: "ambessa", name: "Ambessa", role: "TOP", flex: ["TOP", "MID"], dmg: "AD", engage: 84, peel: 35, early: 74, scaling: 84, baseWr: 52.4, tags: ["dive", "skirmish", "backline-access"], synergies: ["orianna", "sejuani", "rell"], counters: ["rumble", "gnar"] },
  { id: "gwen", name: "Gwen", role: "TOP", flex: ["TOP"], dmg: "AP", engage: 45, peel: 30, early: 60, scaling: 95, baseWr: 51.7, tags: ["tank-shredder", "side-lane", "ap-carry"], synergies: ["sejuani", "nautilus", "rell"], counters: ["ksante", "ornn", "sion"] },
  { id: "sion", name: "Sion", role: "TOP", flex: ["TOP"], dmg: "AD", engage: 84, peel: 76, early: 55, scaling: 82, baseWr: 50.3, tags: ["tank", "weakside", "frontline"], synergies: ["azir", "jinx", "varus"], counters: ["rumble"] },

  // JUNGLE (10)
  { id: "sejuani", name: "Sejuani", role: "JNG", flex: ["JNG"], dmg: "AP", engage: 94, peel: 82, early: 74, scaling: 76, baseWr: 52.8, tags: ["engage", "melee-synergy", "frontline"], synergies: ["ksante", "jax", "yone", "sylas", "renekton"], counters: ["nidalee", "viego"] },
  { id: "vi", name: "Vi", role: "JNG", flex: ["JNG"], dmg: "AD", engage: 95, peel: 52, early: 80, scaling: 68, baseWr: 52.5, tags: ["lockdown", "dive", "pick"], synergies: ["ahri", "taliyah", "rumble", "kaisa"], counters: ["jinx", "zeri", "varus"] },
  { id: "maokai", name: "Maokai", role: "JNG", flex: ["JNG", "SUP"], dmg: "AP", engage: 88, peel: 84, early: 68, scaling: 82, baseWr: 52.2, tags: ["vision-control", "objective-setup", "tank"], synergies: ["rumble", "varus", "jayce", "ezreal"], counters: ["vi", "viego"] },
  { id: "viego", name: "Viego", role: "JNG", flex: ["JNG"], dmg: "AD", engage: 62, peel: 35, early: 76, scaling: 84, baseWr: 51.3, tags: ["reset", "skirmish", "carry"], synergies: ["nautilus", "rell", "lissandra", "galio"], counters: ["maokai", "ivern"] },
  { id: "xinzhao", name: "Xin Zhao", role: "JNG", flex: ["JNG"], dmg: "AD", engage: 84, peel: 58, early: 90, scaling: 60, baseWr: 51.8, tags: ["early-tempo", "grubs-control", "dive"], synergies: ["orianna", "ahri", "kaisa"], counters: ["nidalee", "zyra"] },
  { id: "nidalee", name: "Nidalee", role: "JNG", flex: ["JNG"], dmg: "AP", engage: 30, peel: 38, early: 94, scaling: 64, baseWr: 50.6, tags: ["tempo", "poke", "invade"], synergies: ["renekton", "jayce", "twistedfate", "pantheon"], counters: ["maokai", "ivern"] },
  { id: "jarvaniv", name: "Jarvan IV", role: "JNG", flex: ["JNG"], dmg: "AD", engage: 92, peel: 48, early: 84, scaling: 66, baseWr: 51.5, tags: ["engage", "wombo", "early-gank"], synergies: ["rumble", "orianna", "missfortune", "galio"], counters: ["jinx", "varus"] },
  { id: "zyra", name: "Zyra", role: "JNG", flex: ["JNG", "SUP"], dmg: "AP", engage: 58, peel: 72, early: 82, scaling: 74, baseWr: 51.1, tags: ["fast-clear", "zone-control", "ap-jungle"], synergies: ["varus", "jhin", "ashe", "renekton"], counters: ["sejuani", "maokai"] },
  { id: "skarn", name: "Skarner", role: "JNG", flex: ["JNG", "TOP"], dmg: "AD", engage: 93, peel: 84, early: 76, scaling: 80, baseWr: 53.2, tags: ["tank", "pick", "frontline"], synergies: ["azir", "orianna", "corki", "jinx"], counters: ["vi", "viego"] },
  { id: "ivern", name: "Ivern", role: "JNG", flex: ["JNG"], dmg: "AP", engage: 48, peel: 95, early: 72, scaling: 86, baseWr: 51.4, tags: ["enchanter-jungle", "protect", "tempo"], synergies: ["jinx", "kaisa", "zeri", "tristana"], counters: ["sejuani", "vi"] },

  // MID (10)
  { id: "azir", name: "Azir", role: "MID", flex: ["MID"], dmg: "AP", engage: 82, peel: 70, early: 66, scaling: 95, baseWr: 52.9, tags: ["dps", "playmaker", "lane-prio"], synergies: ["skarn", "sejuani", "ksante", "rell"], counters: ["orianna", "taliyah"] },
  { id: "orianna", name: "Orianna", role: "MID", flex: ["MID"], dmg: "AP", engage: 76, peel: 72, early: 78, scaling: 88, baseWr: 52.3, tags: ["control-mage", "ball-delivery", "teamfight"], synergies: ["jarvaniv", "vi", "xinzhao", "ambessa", "ksante"], counters: ["taliyah", "ahri"] },
  { id: "taliyah", name: "Taliyah", role: "MID", flex: ["MID", "JNG"], dmg: "AP", engage: 68, peel: 80, early: 80, scaling: 82, baseWr: 52.0, tags: ["anti-dash", "roam", "side-control"], synergies: ["vi", "renekton", "nautilus"], counters: ["ahri", "yone", "sylas", "kaisa"] },
  { id: "ahri", name: "Ahri", role: "MID", flex: ["MID"], dmg: "AP", engage: 74, peel: 55, early: 80, scaling: 74, baseWr: 51.7, tags: ["pick", "mobility", "safe-blind"], synergies: ["vi", "xinzhao", "wukong", "kaisa"], counters: ["syndra", "varus"] },
  { id: "yone", name: "Yone", role: "MID", flex: ["MID", "TOP"], dmg: "MIXED", engage: 84, peel: 32, early: 68, scaling: 92, baseWr: 52.6, tags: ["skirmish", "side-lane", "ad-mid"], synergies: ["sejuani", "maokai", "rell", "ivern"], counters: ["azir", "orianna", "syndra"] },
  { id: "sylas", name: "Sylas", role: "MID", flex: ["MID", "TOP"], dmg: "AP", engage: 78, peel: 40, early: 74, scaling: 84, baseWr: 51.5, tags: ["counter-ult", "skirmish", "dive"], synergies: ["sejuani", "vi", "rell"], counters: ["maokai", "gnar", "alistar", "orianna"] },
  { id: "corki", name: "Corki", role: "MID", flex: ["MID", "BOT"], dmg: "AD", engage: 35, peel: 35, early: 84, scaling: 82, baseWr: 51.2, tags: ["ad-mid", "poke", "prio"], synergies: ["skarn", "maokai", "zyra", "rumble"], counters: ["azir", "sylas"] },
  { id: "galio", name: "Galio", role: "MID", flex: ["MID", "SUP"], dmg: "AP", engage: 88, peel: 88, early: 72, scaling: 76, baseWr: 51.8, tags: ["anti-ap", "global", "engage-follow"], synergies: ["jarvaniv", "vi", "viego", "kaisa"], counters: ["rumble", "ahri", "sylas"] },
  { id: "syndra", name: "Syndra", role: "MID", flex: ["MID"], dmg: "AP", engage: 64, peel: 74, early: 82, scaling: 86, baseWr: 51.4, tags: ["burst", "pick", "lane-bully"], synergies: ["jarvaniv", "sejuani", "varus"], counters: ["taliyah", "orianna"] },
  { id: "aurora", name: "Aurora", role: "MID", flex: ["MID", "TOP"], dmg: "AP", engage: 80, peel: 48, early: 80, scaling: 84, baseWr: 52.7, tags: ["teamfight-cage", "flex", "burst"], synergies: ["jarvaniv", "rumble", "missfortune", "rell"], counters: ["ksante", "jinx"] },

  // BOT (9)
  { id: "varus", name: "Varus", role: "BOT", flex: ["BOT"], dmg: "AD", engage: 74, peel: 42, early: 90, scaling: 72, baseWr: 52.4, tags: ["lane-prio", "poke", "pick-ult"], synergies: ["maokai", "zyra", "braum", "renata"], counters: ["kaisa", "zeri"] },
  { id: "kaisa", name: "Kai'Sa", role: "BOT", flex: ["BOT"], dmg: "MIXED", engage: 62, peel: 30, early: 66, scaling: 90, baseWr: 52.1, tags: ["dive-follow", "skirmish", "hypercarry"], synergies: ["nautilus", "rell", "vi", "galio", "ahri"], counters: ["ezreal", "jhin"] },
  { id: "jinx", name: "Jinx", role: "BOT", flex: ["BOT"], dmg: "AD", engage: 32, peel: 38, early: 60, scaling: 96, baseWr: 51.9, tags: ["hypercarry", "reset", "front-to-back"], synergies: ["thresh", "lulu", "braum", "ornn", "skarn"], counters: ["kaisa", "ezreal"] },
  { id: "ezreal", name: "Ezreal", role: "BOT", flex: ["BOT"], dmg: "AD", engage: 28, peel: 45, early: 82, scaling: 78, baseWr: 51.0, tags: ["safe-blind", "poke", "weakside-bot"], synergies: ["karma", "maokai", "leona"], counters: ["varus", "ashe"] },
  { id: "kalista", name: "Kalista", role: "BOT", flex: ["BOT"], dmg: "AD", engage: 78, peel: 68, early: 95, scaling: 56, baseWr: 52.6, tags: ["lane-dominance", "objective-secure", "tempo"], synergies: ["renata", "rell", "alistar", "nautilus"], counters: ["jinx", "zeri", "kaisa"] },
  { id: "ashe", name: "Ashe", role: "BOT", flex: ["BOT"], dmg: "AD", engage: 86, peel: 64, early: 86, scaling: 72, baseWr: 51.7, tags: ["pick", "vision", "lane-prio"], synergies: ["braum", "zyra", "renata", "sejuani"], counters: ["kalista", "kaisa"] },
  { id: "zeri", name: "Zeri", role: "BOT", flex: ["BOT"], dmg: "AD", engage: 40, peel: 35, early: 58, scaling: 95, baseWr: 51.3, tags: ["hypercarry", "mobility", "teamfight"], synergies: ["lulu", "rakan", "ivern", "yuumi"], counters: ["jhin", "ezreal"] },
  { id: "jhin", name: "Jhin", role: "BOT", flex: ["BOT"], dmg: "AD", engage: 68, peel: 45, early: 82, scaling: 76, baseWr: 51.5, tags: ["pick-follow", "utility-adc", "tempo"], synergies: ["zyra", "nautilus", "leona", "xerath"], counters: ["varus", "ashe"] },
  { id: "missfortune", name: "Miss Fortune", role: "BOT", flex: ["BOT"], dmg: "AD", engage: 55, peel: 30, early: 84, scaling: 78, baseWr: 51.2, tags: ["wombo", "lane-prio", "aoe"], synergies: ["rell", "jarvaniv", "aurora", "leona"], counters: ["kalista", "varus"] },

  // SUPPORT (9)
  { id: "rell", name: "Rell", role: "SUP", flex: ["SUP"], dmg: "AP", engage: 96, peel: 74, early: 78, scaling: 78, baseWr: 53.1, tags: ["engage", "aoe-cc", "wombo"], synergies: ["rumble", "kaisa", "missfortune", "aurora", "kalista"], counters: ["nautilus", "leona"] },
  { id: "nautilus", name: "Nautilus", role: "SUP", flex: ["SUP"], dmg: "AP", engage: 94, peel: 76, early: 86, scaling: 66, baseWr: 51.8, tags: ["pick", "dive", "point-click-cc"], synergies: ["kaisa", "kalista", "jhin", "taliyah"], counters: ["lulu", "jinx", "varus"] },
  { id: "rakan", name: "Rakan", role: "SUP", flex: ["SUP"], dmg: "AP", engage: 92, peel: 82, early: 74, scaling: 82, baseWr: 52.3, tags: ["engage", "mobility", "follow-up"], synergies: ["zeri", "kaisa", "xayah", "ori"], counters: ["nautilus", "braum"] },
  { id: "renata", name: "Renata Glasc", role: "SUP", flex: ["SUP"], dmg: "AP", engage: 56, peel: 94, early: 78, scaling: 86, baseWr: 52.0, tags: ["anti-dive", "disengage", "kalista-pair"], synergies: ["kalista", "varus", "ashe", "jinx"], counters: ["rell", "vi", "jarvaniv", "ambessa"] },
  { id: "braum", name: "Braum", role: "SUP", flex: ["SUP"], dmg: "AP", engage: 64, peel: 95, early: 76, scaling: 80, baseWr: 51.9, tags: ["anti-engage", "front-to-back", "shield"], synergies: ["ashe", "varus", "jinx", "lucian"], counters: ["nautilus", "leona", "rell", "missfortune"] },
  { id: "alistar", name: "Alistar", role: "SUP", flex: ["SUP"], dmg: "AP", engage: 90, peel: 88, early: 74, scaling: 76, baseWr: 51.6, tags: ["engage", "tower-dive", "disengage"], synergies: ["kalista", "kaisa", "orianna"], counters: ["rell", "leona"] },
  { id: "leona", name: "Leona", role: "SUP", flex: ["SUP"], dmg: "AP", engage: 95, peel: 72, early: 84, scaling: 70, baseWr: 51.7, tags: ["lockdown", "dive", "skirmish"], synergies: ["missfortune", "jhin", "ezreal", "kaisa"], counters: ["lulu", "karma", "varus"] },
  { id: "lulu", name: "Lulu", role: "SUP", flex: ["SUP"], dmg: "AP", engage: 28, peel: 96, early: 76, scaling: 90, baseWr: 51.4, tags: ["enchanter", "hypercarry-peel", "polymorph"], synergies: ["jinx", "zeri", "jax", "kaisa"], counters: ["vi", "yone", "ambessa"] },
  { id: "poppy", name: "Poppy", role: "SUP", flex: ["SUP", "JNG", "TOP"], dmg: "AD", engage: 76, peel: 92, early: 84, scaling: 72, baseWr: 52.5, tags: ["anti-dash", "flex", "disengage"], synergies: ["varus", "jhin", "taliyah"], counters: ["rell", "rakan", "vi", "kalista", "kaisa"] },
];

export const CHAMPION_BY_ID = Object.fromEntries(CHAMPIONS.map((c) => [c.id, c]));
