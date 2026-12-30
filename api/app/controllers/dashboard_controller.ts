import { getDashboard } from '#services/dashboard'
import { io } from '#start/socket'

export default class DashboardController {
  /**
   * GET /api/dashboard (admin) : l'état actuel, au chargement de la page.
   * Ensuite, les changements arrivent par SSE (événement "dashboard").
   * Même idée que la slide 74 : le nouvel arrivant reçoit d'abord l'état actuel.
   */
  async show() {
    return getDashboard(io)
  }
}
