'use strict';
const bcrypt = require('bcrypt');

module.exports = {
  async up(queryInterface, Sequelize) {
    const password_hash = await bcrypt.hash('Admin123!@#', 12);
    
    // Create admin user
    await queryInterface.bulkInsert('users', [
      {
        id: Sequelize.literal("uuid_generate_v4()"),
        name: 'Admin User',
        email: 'admin@example.com',
        password_hash: password_hash,
        role: 'ADMIN',
        is_active: true,
        email_verified: true,
        created_at: new Date(),
        updated_at: new Date()
      }
    ], {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('users', { email: 'admin@example.com' }, {});
  }
};



