'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Insert default roles
    await queryInterface.bulkInsert('roles', [
      {
        id: Sequelize.literal("uuid_generate_v4()"),
        name: 'ADMIN',
        description: 'Administrator with full access',
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: Sequelize.literal("uuid_generate_v4()"),
        name: 'MANAGER',
        description: 'Manager with limited administrative access',
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: Sequelize.literal("uuid_generate_v4()"),
        name: 'USER',
        description: 'Regular user with basic access',
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: Sequelize.literal("uuid_generate_v4()"),
        name: 'GUEST',
        description: 'Guest user with read-only access',
        created_at: new Date(),
        updated_at: new Date()
      }
    ], {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('roles', null, {});
  }
};



