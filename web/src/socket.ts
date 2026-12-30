import { io, type Socket } from 'socket.io-client'

// Un seul socket pour toute l'application, comme events.ts pour SSE :
// chaque page s'en sert au lieu d'ouvrir sa propre connexion.
export let socket: Socket | undefined

export function openSocket() {
  // cours, slide 50. Seulement le WebSocket : par défaut socket.io commence
  // en long polling, interdit par le sujet. Le cookie de session part tout seul (même origine).
  socket = io({ transports: ['websocket'] })

  socket.on('connect', () => {
    console.log('Connecté :', socket?.id)
  })

  // cours, slide 67 : le serveur refuse au handshake, le message arrive ici
  socket.on('connect_error', (err) => {
    console.error(err.message)
  })
}

export function closeSocket() {
  socket?.disconnect()
  socket = undefined
}
