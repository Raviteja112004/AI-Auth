const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const MFAToken = sequelize.define('MFAToken', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    otp_hash: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    expires_at: {
      type: DataTypes.DATE,
      allowNull: false
    },
    used: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    used_at: {
      type: DataTypes.DATE,
      allowNull: true
    }
  }, {
    tableName: 'mfa_tokens',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false
  });

  MFAToken.associate = (models) => {
    MFAToken.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
    MFAToken.belongsTo(models.Session, { foreignKey: 'session_id', as: 'session' });
  };

  return MFAToken;
};



