import type { Server } from 'socket.io'
import { sendToAdmins } from '#services/sse'

// Messages envoyés dans chaque partie depuis le démarrage du serveur.
// En mémoire : c'est un indicateur d'activité, pas un historique.
const messageCounts = new Map<number, number>()

export function countMessage(gameId: number) {
  messageCounts.set(gameId, (messageCounts.get(gameId) ?? 0) + 1)
}

// Tout est calculé à partir des sockets ouverts : pas de compteur à tenir à jour à la main
export async function getDashboard(io: Server) {
  const sockets = await io.fetchSockets()

  // Des Set de userId : un utilisateur avec deux onglets compte pour un
  const connected = new Set<number>()
  const membersByGame = new Map<number, Set<number>>()

  for (const socket of sockets) {
    connected.add(socket.data.userId)
    for (const room of socket.rooms) {
      if (!room.startsWith('game:')) continue
      const gameId = Number(room.slice('game:'.length))
      const members = membersByGame.get(gameId) ?? new Set<number>()
      members.add(socket.data.userId)
      membersByGame.set(gameId, members)
    }
  }

  const games = [...membersByGame]
    .map(([gameId, members]) => ({
      gameId,
      members: members.size,
      messages: messageCounts.get(gameId) ?? 0,
    }))
    .sort((a, b) => a.gameId - b.gameId)

  return { connectedUsers: connected.size, games }
}

// cours, slide 39 : le serveur pousse l'événement, ici seulement vers les admins (hub SSE de C).
// Appelé à chaque changement : pas de setInterval, l'admin voit tout de suite ce qui bouge.
export async function sendDashboard(io: Server) {
  sendToAdmins('dashboard', await getDashboard(io))
}
