'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('access_logs', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('uuid_generate_v4()'),
        primaryKey: true
      },
      user_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id'
        },
        onDelete: 'SET NULL'
      },
      resource: {
        type: Sequelize.STRING(255),
        allowNull: false
      },
      action: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      timestamp: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      ip_address: {
        type: Sequelize.STRING,
        allowNull: true
      },
      device_fingerprint: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      location: {
        type: Sequelize.JSONB,
        allowNull: true
      },
      risk_score: {
        type: Sequelize.DECIMAL(5, 4),
        allowNull: true
      },
      decision: {
        type: Sequelize.STRING(50),
        allowNull: false
      },
      reason: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      context_snapshot: {
        type: Sequelize.JSONB,
        allowNull: true
      },
      created_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    });

    await queryInterface.addIndex('access_logs', ['user_id']);
    await queryInterface.addIndex('access_logs', ['timestamp']);
    await queryInterface.addIndex('access_logs', ['decision']);
    await queryInterface.addIndex('access_logs', ['risk_score']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('access_logs');
  }
};



