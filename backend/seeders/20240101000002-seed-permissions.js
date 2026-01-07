'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Insert default permissions
    await queryInterface.bulkInsert('permissions', [
      {
        id: Sequelize.literal("uuid_generate_v4()"),
        action: 'read',
        resource: '/admin/users',
        description: 'Read user information',
        created_at: new Date()
      },
      {
        id: Sequelize.literal("uuid_generate_v4()"),
        action: 'update',
        resource: '/admin/users',
        description: 'Update user information',
        created_at: new Date()
      },
      {
        id: Sequelize.literal("uuid_generate_v4()"),
        action: 'delete',
        resource: '/admin/users',
        description: 'Delete users',
        created_at: new Date()
      },
      {
        id: Sequelize.literal("uuid_generate_v4()"),
        action: 'read',
        resource: '/reports',
        description: 'Read reports',
        created_at: new Date()
      },
      {
        id: Sequelize.literal("uuid_generate_v4()"),
        action: 'read',
        resource: '/logs',
        description: 'Read access logs',
        created_at: new Date()
      },
      {
        id: Sequelize.literal("uuid_generate_v4()"),
        action: 'read',
        resource: '/ml/metrics',
        description: 'Read ML metrics',
        created_at: new Date()
      },
      {
        id: Sequelize.literal("uuid_generate_v4()"),
        action: 'read',
        resource: '/user/profile',
        description: 'Read user profile',
        created_at: new Date()
      },
      {
        id: Sequelize.literal("uuid_generate_v4()"),
        action: 'update',
        resource: '/user/profile',
        description: 'Update user profile',
        created_at: new Date()
      }
    ], {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('permissions', null, {});
  }
};



