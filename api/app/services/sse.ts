import type User from '#models/user'
import type { ServerResponse } from 'node:http'

// Set de connexions, une map par user
const clients = new Map<number, Set<ServerResponse>>()

// sauvegarde des admins
const adminIds = new Set<number>()

export function addClient(user: User, res: ServerResponse) {
  const connections = clients.get(user.id) ?? new Set()
  connections.add(res)
  clients.set(user.id, connections)
  if (user.isAdmin) adminIds.add(user.id)

  // nginx coupe une connexion restée 60s sans données, donc on envoie un ping
  const ping = setInterval(() => res.write(': ping\n\n'), 25_000)

  res.on('close', () => {
    clearInterval(ping)
    connections.delete(res)
    if (connections.size === 0) clients.delete(user.id)
  })
}

export function sendToUser(userId: number, event: string, data: unknown) {
  const msg = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`
  for (const res of clients.get(userId) ?? []) res.write(msg)
}

export function sendToAll(event: string, data: unknown) {
  for (const userId of clients.keys()) sendToUser(userId, event, data)
}

export function sendToAdmins(event: string, data: unknown) {
  for (const userId of adminIds) sendToUser(userId, event, data)
}
