// Teams: real code, name, conference, and the codes the Arena sends.
export const TEAMS = {
  ATL: 'Atlanta Hawks', BOS: 'Boston Celtics', BKN: 'Brooklyn Nets', CHA: 'Charlotte Hornets', CHI: 'Chicago Bulls', CLE: 'Cleveland Cavaliers',
  DAL: 'Dallas Mavericks', DEN: 'Denver Nuggets', DET: 'Detroit Pistons', GSW: 'Golden State Warriors', HOU: 'Houston Rockets', IND: 'Indiana Pacers',
  LAC: 'LA Clippers', LAL: 'Los Angeles Lakers', MEM: 'Memphis Grizzlies', MIA: 'Miami Heat', MIL: 'Milwaukee Bucks', MIN: 'Minnesota Timberwolves',
  NOP: 'New Orleans Pelicans', NYK: 'New York Knicks', OKC: 'Oklahoma City Thunder', ORL: 'Orlando Magic', PHI: 'Philadelphia 76ers', PHX: 'Phoenix Suns',
  POR: 'Portland Trail Blazers', SAC: 'Sacramento Kings', SAS: 'San Antonio Spurs', TOR: 'Toronto Raptors', UTAH: 'Utah Jazz', WAS: 'Washington Wizards',
};
// What the same teams are called inside the Arena. Searching works with either name.
export const ARENA_NAMES = {
  ATL: 'Atlanta Flight', BOS: 'Boston Guardians', BKN: 'Brooklyn Royals', CHA: 'Charlotte Swarm', CHI: 'Chicago Blaze', CLE: 'Cleveland Knights',
  DAL: 'Dallas Outlaws', DEN: 'Denver Summit', DET: 'Detroit Motors', GSW: 'Golden State Dynasty', HOU: 'Houston Orbit', IND: 'Indiana Velocity',
  LAC: 'Los Angeles Reign', LAL: 'Los Angeles Legends', MEM: 'Memphis Phantoms', MIA: 'Miami Inferno', MIL: 'Milwaukee Stags', MIN: 'Minnesota Frost',
  NOP: 'New Orleans Crescent', NYK: 'New York Empire', OKC: 'Oklahoma City Tempest', ORL: 'Orlando Eclipse', PHI: 'Philadelphia Revolution', PHX: 'Phoenix Sol',
  POR: 'Portland Pioneers', SAC: 'Sacramento Monarchs', SAS: 'San Antonio Wranglers', TOR: 'Toronto Titans', UTAH: 'Utah Altitude', WAS: 'Washington Federals',
};
const EVENTS = { EAST: 'East All-Stars', WEST: 'West All-Stars', USA: 'Team USA', WRLD: 'Team World', HOM: 'Home', AWY: 'Away' };
const ARENA = {
  TIT: 'TOR', BLZ: 'CHI', STG: 'MIL', MOT: 'DET', LEG: 'LAL', ORB: 'HOU', RGN: 'LAC', OUT: 'DAL', BKR: 'BKN', ALT: 'UTAH', DYN: 'GSW', PIO: 'POR',
  SWM: 'CHA', INF: 'MIA', PHM: 'MEM', WRN: 'SAS', FRO: 'MIN', CRE: 'NOP', TMP: 'OKC', SUM: 'DEN', VEL: 'IND', REV: 'PHI', FED: 'WAS', MON: 'SAC',
  GRD: 'BOS', FLT: 'ATL', ECL: 'ORL', SOL: 'PHX', CLK: 'CLE',
  BRK: 'BKN', CHO: 'CHA', GS: 'GSW', NO: 'NOP', NY: 'NYK', PHO: 'PHX', SA: 'SAS', UTA: 'UTAH', WSH: 'WAS',
};
export const EAST = new Set(['ATL', 'BOS', 'BKN', 'CHA', 'CHI', 'CLE', 'DET', 'IND', 'MIA', 'MIL', 'NYK', 'ORL', 'PHI', 'TOR', 'WAS']);
const ART = { GSW: 'gs', NOP: 'no', NYK: 'ny', SAS: 'sa', WAS: 'wsh' };
const LOOK = {};
for (const [code, name] of Object.entries(TEAMS)) { LOOK[code] = code; LOOK[name.toUpperCase()] = code; LOOK[name.split(' ').slice(-1)[0].toUpperCase()] = code; LOOK[ARENA_NAMES[code].toUpperCase()] = code; }
LOOK.BLAZERS = LOOK['TRAIL BLAZERS'] = 'POR'; LOOK['LOS ANGELES CLIPPERS'] = 'LAC'; LOOK['SEVENTY SIXERS'] = LOOK.SIXERS = 'PHI';
// Any spelling of a team -> its real code, or '' when it is not a team.
export const code = t => { const k = String(t ?? '').trim().toUpperCase(); return Object.hasOwn(LOOK, k) ? LOOK[k] : Object.hasOwn(ARENA, k) ? ARENA[k] : ''; };
export const teamName = t => TEAMS[code(t)] || EVENTS[String(t ?? '').toUpperCase()] || String(t ?? '');
export const shortName = t => { const c = code(t); return c === 'POR' ? 'Trail Blazers' : c ? TEAMS[c].split(' ').slice(-1)[0] : teamName(t); };
export const logo = t => { const c = code(t); return c ? `https://a.espncdn.com/combiner/i?img=/i/teamlogos/nba/500/${ART[c] || c.toLowerCase()}.png&w=96&h=96` : ''; };
export const conference = t => { const c = code(t); return c ? (EAST.has(c) ? 'East' : 'West') : ''; };
export const cityName = t => { const c = code(t); return c ? TEAMS[c].slice(0, -shortName(c).length).trim() : ''; };
// True when the search text matches the team's code, name, or Arena code or name.
export const teamMatches = (t, q) => { const c = code(t), n = String(q).trim().toLowerCase(); return !n || [t, c, teamName(t), ARENA_NAMES[c]].some(v => String(v || '').toLowerCase().includes(n)); };
// How a game ended, in words. Works for Standings rows and for History rows.
export function ending(g) {
  const ot = String(g.ot || g.quarter || '').match(/^OT(\d*)$/i), early = /^(1ST|2ND|HT|3RD)$/i.test(g.quarter || '');
  const winner = g.winner ?? g.winnerABB;
  if (g.voided) return ['Voided', 'bad'];
  if (g.status === 'incomplete') return ['No result', ''];
  if (!winner) return ['Tied, needs review', 'warn'];
  if (g.status === 'forfeit') return ['Forfeit', 'warn'];
  if (g.mercy || (early && Math.abs(g.homeScore - g.awayScore) >= 50)) return ['Final, mercy rule', ''];
  return [ot ? `Final, ${ot[1] > 1 ? ot[1] : ''}OT` : 'Final', ''];
}
// Notes from the Arena use its own codes (FLT). Swap them for the names used here.
export const plainNote = n => String(n || '').replace(/\b[A-Z]{3,4}\b/g, w => (ARENA[w] ? teamName(w) : w));
// The short id Discord shows for a match.
export const matchId = g => (/^[0-9a-f]{8}-/i.test(g.gameId || g.id || '') ? String(g.gameId || g.id).slice(0, 8).toUpperCase() : '');
