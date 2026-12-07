// Esports World Cup editions for the /ewc archive. Every figure here was read off
// Liquipedia's EWC pages (overview, Club Championship standings and the per-game
// prize tables) and the official esportsworldcup.com site on 7 Dec 2026; the
// sources array on each edition lists the exact pages. 2024 is absent on purpose:
// S8UL does not appear on Liquipedia's EWC 2024 pages.
//
// Shared by seed.ts (createIfAbsent) and one-off backfill scripts.

export const EWC_EDITIONS = [
  {
    title: 'Esports World Cup 2026',
    shortTitle: 'EWC 2026',
    year: 2026,
    status: 'completed',
    city: 'Paris',
    country: 'France',
    venue: 'Paris Expo Porte de Versailles',
    startDate: '2026-07-06T00:00:00.000Z',
    endDate: '2026-08-23T00:00:00.000Z',
    prizePool: '$75,000,000',
    summary:
      'The Esports World Cup moved to Paris for its third edition. S8UL was one of two Indian clubs in the Club Program, and its best finish came in Chess, where Nihal Sarin placed 5th–8th for 200 Club Championship points.',
    clubProgram: true,
    clubProgramNote: 'One of two Indian clubs in the program',
    clubPoints: 200,
    results: [
      { game: 'Chess', player: 'Nihal Sarin', placement: '5th–8th', rank: 5, prizeUsd: 72500, points: 200 },
      { game: 'Chess', player: 'Pranesh M', placement: '9th–12th', rank: 9, prizeUsd: 52500 },
      { game: 'Chess', player: 'Aravindh Chithambaram', placement: '21st–22nd', rank: 21, prizeUsd: 23000 },
      { game: 'Apex Legends', placement: 'Outside the top 8', points: 0 },
      { game: 'Fortnite', placement: 'Outside the top 8', points: 0 },
      { game: 'Honor of Kings', placement: 'Outside the top 8', points: 0 },
      { game: 'Tekken 8', placement: 'Outside the top 8', points: 0 },
      { game: 'Trackmania', placement: 'Outside the top 8', points: 0 },
    ],
    lineup: [
      { game: 'Apex Legends' },
      { game: 'Call of Duty: Warzone' },
      { game: 'Chess' },
      { game: 'EA SPORTS FC 26' },
      { game: 'Fatal Fury: City of the Wolves' },
      { game: 'Fortnite' },
      { game: 'Free Fire', team: 'S8UL Elite' },
      { game: 'Honor of Kings' },
      { game: 'League of Legends' },
      { game: 'Mobile Legends: Bang Bang' },
      { game: 'PUBG: Battlegrounds' },
      { game: 'PUBG Mobile', team: 'Team SouL' },
      { game: 'Street Fighter 6' },
      { game: 'Tekken 8' },
      { game: 'Trackmania' },
      { game: 'VALORANT' },
    ],
    sources: [
      { label: 'Liquipedia: Esports World Cup 2026', url: 'https://liquipedia.net/esports/Esports_World_Cup/2026' },
      {
        label: 'Liquipedia: 2026 Club Championship standings',
        url: 'https://liquipedia.net/esports/Esports_World_Cup/2026/Club_Championship_Standings',
      },
      { label: 'Liquipedia: Chess at EWC 2026', url: 'https://liquipedia.net/chess/Esports_World_Cup/2026' },
      {
        label: 'Esports World Cup: EWC 2026 to be hosted in Paris',
        url: 'https://esportsworldcup.com/en/news/ewc26-to-be-hosted-in-paris-france',
      },
    ],
  },
  {
    title: 'Esports World Cup 2025',
    shortTitle: 'EWC 2025',
    year: 2025,
    status: 'completed',
    city: 'Riyadh',
    country: 'Saudi Arabia',
    startDate: '2025-07-08T00:00:00.000Z',
    endDate: '2025-08-24T00:00:00.000Z',
    prizePool: '$70,450,000',
    summary:
      'S8UL went to Riyadh as the only Indian club in the Club Program. Nihal Sarin in Chess and Jonny in EA SPORTS FC 25 both finished 5th–8th, which earned the club 400 Club Championship points.',
    clubProgram: true,
    clubProgramNote: 'The only Indian club in the program',
    clubPoints: 400,
    results: [
      { game: 'Chess', player: 'Nihal Sarin', placement: '5th–8th', rank: 5, prizeUsd: 85000, points: 200 },
      { game: 'EA SPORTS FC 25', player: 'Jonny', placement: '5th–8th', rank: 5, prizeUsd: 40000, points: 200 },
      { game: 'Apex Legends', placement: 'Outside the top 8', points: 0 },
    ],
    lineup: [
      { game: 'Apex Legends' },
      { game: 'Call of Duty: Warzone' },
      { game: 'Chess' },
      { game: 'EA SPORTS FC 25' },
      { game: 'Mobile Legends: Bang Bang' },
      { game: 'PUBG Mobile', team: 'Team SouL' },
      { game: 'StarCraft II' },
      { game: 'Tekken 8' },
      { game: 'VALORANT' },
    ],
    sources: [
      { label: 'Liquipedia: Esports World Cup 2025', url: 'https://liquipedia.net/esports/Esports_World_Cup/2025' },
      {
        label: 'Liquipedia: 2025 Club Championship standings',
        url: 'https://liquipedia.net/esports/Esports_World_Cup/2025/Club_Championship_Standings',
      },
      { label: 'Liquipedia: Chess at EWC 2025', url: 'https://liquipedia.net/chess/Esports_World_Cup/2025' },
      {
        label: 'Liquipedia: FC Pro 25 World Championship',
        url: 'https://liquipedia.net/easportsfc/FC_Pro_25/World_Championship',
      },
    ],
  },
] as const
