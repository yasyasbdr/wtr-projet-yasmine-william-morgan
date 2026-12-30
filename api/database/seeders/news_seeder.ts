import News from '#models/news'
import { BaseSeeder } from '@adonisjs/lucid/seeders'

// Docker relance les fixtures à chaque démarrage : fetchOrCreateMany
// ne crée une actualité que si son titre n'existe pas encore
export default class extends BaseSeeder {
  async run() {
    await News.fetchOrCreateMany('title', [
      {
        title: 'Bienvenue sur Échecs en ligne',
        content: 'Créez une partie, invitez un ami et discutez pendant que vous jouez.',
      },
      {
        title: 'Premier tournoi samedi',
        content: 'Rendez-vous samedi à 14 h : les parties seront ouvertes aux spectateurs.',
      },
    ])
  }
}
