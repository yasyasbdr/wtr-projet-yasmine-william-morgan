import User from '#models/user'
import { loginValidator } from '#validators/user'
import type { HttpContext } from '@adonisjs/core/http'
import UserTransformer from '#transformers/user_transformer'

/**
 * Login / logout with a session cookie ("web" guard).
 * The browser then sends this cookie by itself on every request,
 * including the SSE connection (EventSource cannot send custom headers).
 */
export default class SessionController {
  /**
   * POST /api/session : checks email + password, then opens the session
   */
  async store({ request, auth, serialize }: HttpContext) {
    const { email, password } = await request.validateUsing(loginValidator)
    const user = await User.verifyCredentials(email, password)
    await auth.use('web').login(user)

    return serialize(UserTransformer.transform(user))
  }

  /**
   * GET /api/session : the logged-in user (used by the front on page load)
   */
  async show({ auth, serialize }: HttpContext) {
    return serialize(UserTransformer.transform(auth.getUserOrFail()))
  }

  /**
   * DELETE /api/session : logout
   */
  async destroy({ auth, response }: HttpContext) {
    await auth.use('web').logout()
    return response.noContent()
  }
}
