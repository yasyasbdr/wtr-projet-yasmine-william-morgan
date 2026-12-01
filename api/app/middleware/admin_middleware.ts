import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

/**
 * Lets the request through only for users with the "admin" role.
 * Must be placed after the "auth" middleware.
 */
export default class AdminMiddleware {
  async handle({ auth, response }: HttpContext, next: NextFn) {
    if (!auth.getUserOrFail().isAdmin) {
      return response.forbidden({ message: 'Réservé aux administrateurs' })
    }
    return next()
  }
}
