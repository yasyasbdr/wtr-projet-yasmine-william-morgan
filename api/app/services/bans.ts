import GameBan from '#models/game_ban'

export async function isBanned(gameId: number, userId: number) {
  const ban = await GameBan.findBy({ gameId, userId })
  return ban !== null
}
