import News from '#models/news'
import { sendToAll } from '#services/sse'
import { newsValidator } from '#validators/news'
import type { HttpContext } from '@adonisjs/core/http'

export default class NewsController {
  /**
   * GET /api/news : les 20 dernières actualités, la plus récente en premier
   */
  async index() {
    return News.query().orderBy('id', 'desc').limit(20)
  }

  /**
   * POST /api/news (admin) : enregistre l'actualité, puis l'envoie à tous les connectés
   */
  async store({ request, response }: HttpContext) {
    const news = await News.create(await request.validateUsing(newsValidator))

    // cours, slide 39. Enregistrée avant l'envoi : SSE ne garde rien,
    // un utilisateur absent la retrouvera avec GET /api/news
    sendToAll('news', news)

    return response.created(news)
  }
}
