import { addClient } from '#services/sse'
import type { HttpContext } from '@adonisjs/core/http'

export default class EventsController {
  /**
   * GET /api/events : ouvre la connexion SSE de l'utilisateur connecté
   */
  async stream({ auth, response }: HttpContext) {
    const res = response.response

    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      // sinon nginx garde les événements en mémoire au lieu de les transmettre aussitôt
      'X-Accel-Buffering': 'no',
    })
    res.flushHeaders()

    addClient(auth.getUserOrFail(), res)
  }
}
