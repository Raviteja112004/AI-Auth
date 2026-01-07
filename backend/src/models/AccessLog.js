const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const AccessLog = sequelize.define('AccessLog', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    resource: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    action: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    timestamp: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    ip_address: {
      type: DataTypes.STRING,
      allowNull: true
    },
    device_fingerprint: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    location: {
      type: DataTypes.JSONB,
      allowNull: true
    },
    risk_score: {
      type: DataTypes.DECIMAL(5, 4),
      allowNull: true
    },
    decision: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    reason: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    context_snapshot: {
      type: DataTypes.JSONB,
      allowNull: true
    }
  }, {
    tableName: 'access_logs',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false
  });

  AccessLog.associate = (models) => {
    AccessLog.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
  };

  return AccessLog;
};



