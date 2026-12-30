/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import { middleware } from '#start/kernel'
import router from '@adonisjs/core/services/router'
import { controllers } from '#generated/controllers'

router
  .group(() => {
    router.get('health', () => ({ status: 'ok' }))

    router.post('session', [controllers.Session, 'store'])

    router
      .group(() => {
        router.get('session', [controllers.Session, 'show'])
        router.delete('session', [controllers.Session, 'destroy'])

        router.get('events', [controllers.Events, 'stream'])

        router.get('news', [controllers.News, 'index'])
        router.post('news', [controllers.News, 'store']).use(middleware.admin())

        router.get('dashboard', [controllers.Dashboard, 'show']).use(middleware.admin())
      })
      .use(middleware.auth())
  })
  .prefix('/api')
