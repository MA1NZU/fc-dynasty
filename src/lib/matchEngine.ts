export type Mentality = 'defensive' | 'balanced' | 'attacking' | 'high_press';

export interface SimPlayer {
  id: string;
  name: string;
  position: 'GK' | 'DEF' | 'MID' | 'FWD';
  overall: number;
  attack: number;
  defense: number;
  passing: number;
  pace: number;
  stamina: number;
  is_starter: boolean;
}

export interface SimTeam {
  id: string;
  name: string;
  color: string;
  mentality: Mentality;
  players: SimPlayer[];
  subsUsed: number;
}

export interface MatchEvent {
  id: number;
  minute: number;
  type: 'goal' | 'shot' | 'yellow_card' | 'sub' | 'commentary' | 'whistle';
  teamId?: string;
  playerName?: string;
  description: string;
  ballX: number; // 0 to 100
  ballY: number; // 0 to 100
}

export interface MatchState {
  minute: number;
  status: 'scheduled' | 'live' | 'halftime' | 'finished';
  home: SimTeam;
  away: SimTeam;
  homeScore: number;
  awayScore: number;
  homePossession: number;
  homeShots: number;
  awayShots: number;
  ballX: number;
  ballY: number;
  events: MatchEvent[];
  nextEventId: number;
}

const MENTALITY_MODS: Record<
  Mentality,
  { attack: number; defense: number; staminaDrain: number; poss: number }
> = {
  defensive: { attack: 0.82, defense: 1.2, staminaDrain: 0.45, poss: -6 },
  balanced: { attack: 1.0, defense: 1.0, staminaDrain: 0.65, poss: 0 },
  attacking: { attack: 1.18, defense: 0.88, staminaDrain: 0.8, poss: 5 },
  high_press: { attack: 1.28, defense: 0.82, staminaDrain: 1.15, poss: 9 },
};

function getStarters(team: SimTeam) {
  return team.players.filter((p) => p.is_starter);
}

function getTeamStrength(team: SimTeam, stat: 'attack' | 'defense' | 'passing') {
  const starters = getStarters(team);
  if (starters.length === 0) return 50;
  const avg =
    starters.reduce((sum, p) => {
      const fatigueFactor = 0.6 + (p.stamina / 100) * 0.4; // tired players drop to 60% effectiveness
      return sum + p[stat] * fatigueFactor;
    }, 0) / starters.length;
  const mod = MENTALITY_MODS[team.mentality];
  if (stat === 'attack') return avg * mod.attack;
  if (stat === 'defense') return avg * mod.defense;
  return avg;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function applySubstitution(
  state: MatchState,
  side: 'home' | 'away',
  outId: string,
  inId: string
): MatchState {
  const team = state[side];
  if (team.subsUsed >= 5) return state;

  const outPlayer = team.players.find((p) => p.id === outId && p.is_starter);
  const inPlayer = team.players.find((p) => p.id === inId && !p.is_starter);
  if (!outPlayer || !inPlayer) return state;

  const updatedPlayers = team.players.map((p) => {
    if (p.id === outId) return { ...p, is_starter: false };
    if (p.id === inId) return { ...p, is_starter: true };
    return p;
  });

  const event: MatchEvent = {
    id: state.nextEventId,
    minute: state.minute,
    type: 'sub',
    teamId: team.id,
    playerName: inPlayer.name,
    description: `${state.minute}' — Substitution (${team.name}): ${inPlayer.name} replaces ${outPlayer.name}.`,
    ballX: 50,
    ballY: 96,
  };

  return {
    ...state,
    [side]: { ...team, players: updatedPlayers, subsUsed: team.subsUsed + 1 },
    events: [event, ...state.events],
    nextEventId: state.nextEventId + 1,
  };
}

export function simulateMinute(state: MatchState): MatchState {
  if (state.status === 'finished') return state;

  const nextMinute = state.minute + 1;
  const events: MatchEvent[] = [];
  let nextEventId = state.nextEventId;

  // Drain stamina for starters based on team mentality
  const drainTeam = (team: SimTeam): SimTeam => ({
    ...team,
    players: team.players.map((p) =>
      p.is_starter
        ? { ...p, stamina: Math.max(15, +(p.stamina - MENTALITY_MODS[team.mentality].staminaDrain).toFixed(1)) }
        : p
    ),
  });

  const home = drainTeam(state.home);
  const away = drainTeam(state.away);

  // Calculate possession bias
  const homePass = getTeamStrength(home, 'passing') + MENTALITY_MODS[home.mentality].poss;
  const awayPass = getTeamStrength(away, 'passing') + MENTALITY_MODS[away.mentality].poss;
  const rawPoss = Math.round((homePass / (homePass + awayPass)) * 100);
  const homePossession = Math.max(30, Math.min(70, Math.round((state.homePossession * 4 + rawPoss) / 5)));

  // Determine attacking side this minute
  const homeAttacks = Math.random() * 100 < homePossession;
  const attacker = homeAttacks ? home : away;
  const defender = homeAttacks ? away : home;

  const atkPower = getTeamStrength(attacker, 'attack');
  const defPower = getTeamStrength(defender, 'defense');
  const chanceRatio = atkPower / Math.max(1, defPower);

  let homeScore = state.homeScore;
  let awayScore = state.awayScore;
  let homeShots = state.homeShots;
  let awayShots = state.awayShots;

  // Default ball position shifts naturally based on who has possession
  let ballX = homeAttacks ? 55 + Math.random() * 30 : 15 + Math.random() * 30;
  let ballY = 18 + Math.random() * 64;

  const roll = Math.random();

  if (nextMinute === 1) {
    ballX = 50;
    ballY = 50;
    events.push({
      id: nextEventId++,
      minute: nextMinute,
      type: 'whistle',
      description: `1' — Kickoff! ${home.name} vs ${away.name} is underway.`,
      ballX,
      ballY,
    });
  } else if (nextMinute === 45) {
    ballX = 50;
    ballY = 50;
    events.push({
      id: nextEventId++,
      minute: 45,
      type: 'whistle',
      description: `45' — Half-time! Score: ${home.name} ${homeScore} - ${awayScore} ${away.name}.`,
      ballX,
      ballY,
    });
  } else if (nextMinute >= 90) {
    ballX = 50;
    ballY = 50;
    events.push({
      id: nextEventId++,
      minute: 90,
      type: 'whistle',
      description: `90' — Full-time! Final score: ${home.name} ${homeScore} - ${awayScore} ${away.name}.`,
      ballX,
      ballY,
    });
  } else if (roll < 0.085 * chanceRatio) {
    // Shot / Goal sequence
    const attackers = getStarters(attacker).filter((p) => p.position === 'FWD' || p.position === 'MID');
    const shooter = attackers.length ? pickRandom(attackers) : pickRandom(getStarters(attacker));

    ballX = homeAttacks ? 91 + Math.random() * 7 : 2 + Math.random() * 7;
    ballY = 38 + Math.random() * 24;

    if (homeAttacks) homeShots++;
    else awayShots++;

    const isGoal = Math.random() < 0.34 * chanceRatio;
    if (isGoal) {
      if (homeAttacks) homeScore++;
      else awayScore++;
      events.push({
        id: nextEventId++,
        minute: nextMinute,
        type: 'goal',
        teamId: attacker.id,
        playerName: shooter.name,
        description: `${nextMinute}' — GOAL! ${shooter.name} finishes calmly for ${attacker.name}! (${homeScore}-${awayScore})`,
        ballX: homeAttacks ? 98 : 2,
        ballY: 50,
      });
    } else {
      events.push({
        id: nextEventId++,
        minute: nextMinute,
        type: 'shot',
        teamId: attacker.id,
        playerName: shooter.name,
        description: `${nextMinute}' — Big chance! ${shooter.name} fires a shot for ${attacker.name}, just wide.`,
        ballX,
        ballY,
      });
    }
  } else if (roll > 0.965) {
    const booked = pickRandom(getStarters(defender));
    events.push({
      id: nextEventId++,
      minute: nextMinute,
      type: 'yellow_card',
      teamId: defender.id,
      playerName: booked.name,
      description: `${nextMinute}' — Yellow card! ${booked.name} (${defender.name}) goes into the book for a late challenge.`,
      ballX,
      ballY,
    });
  } else if (roll > 0.88) {
    const lines = [
      `${attacker.name} build patiently through midfield.`,
      `${defender.name} hold a compact defensive line to shut down the flank.`,
      `Great ball movement from ${attacker.name}, probing for an opening.`,
    ];
    events.push({
      id: nextEventId++,
      minute: nextMinute,
      type: 'commentary',
      teamId: attacker.id,
      description: `${nextMinute}' — ${pickRandom(lines)}`,
      ballX,
      ballY,
    });
  }

  return {
    minute: nextMinute,
    status: nextMinute >= 90 ? 'finished' : nextMinute === 45 ? 'halftime' : 'live',
    home,
    away,
    homeScore,
    awayScore,
    homePossession,
    homeShots,
    awayShots,
    ballX,
    ballY,
    events: [...events, ...state.events],
    nextEventId,
  };
}
