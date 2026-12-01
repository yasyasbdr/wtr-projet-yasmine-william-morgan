import User from '#models/user'
import { BaseSeeder } from '@adonisjs/lucid/seeders'

/**
 * Test accounts (also listed in the README).
 * updateOrCreateMany makes the seeder idempotent: running it again
 * updates the accounts instead of failing on the unique email.
 */
export default class extends BaseSeeder {
  async run() {
    await User.updateOrCreateMany('email', [
      { fullName: 'Admin', email: 'admin@chess.test', password: 'admin1234', role: 'admin' },
      { fullName: 'Alice', email: 'alice@chess.test', password: 'user1234', role: 'user' },
      { fullName: 'Bob', email: 'bob@chess.test', password: 'user1234', role: 'user' },
      { fullName: 'Charlie', email: 'charlie@chess.test', password: 'user1234', role: 'user' },
    ])
  }
}
