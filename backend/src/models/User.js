const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true
      }
    },
    password_hash: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    role: {
      type: DataTypes.ENUM('ADMIN', 'MANAGER', 'USER', 'GUEST'),
      allowNull: false,
      defaultValue: 'USER'
    },
    last_login_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    failed_attempts: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    last_ip: {
      type: DataTypes.STRING,
      allowNull: true
    },
    last_device: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    last_location: {
      type: DataTypes.JSONB,
      allowNull: true
    },
    email_verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    email_verification_token: {
      type: DataTypes.STRING(255),
      allowNull: true
    }
  }, {
    tableName: 'users',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  User.associate = (models) => {
    User.hasMany(models.Session, { foreignKey: 'user_id', as: 'sessions' });
    User.hasMany(models.AccessLog, { foreignKey: 'user_id', as: 'accessLogs' });
    User.hasMany(models.MFAToken, { foreignKey: 'user_id', as: 'mfaTokens' });
  };

  return User;
};



