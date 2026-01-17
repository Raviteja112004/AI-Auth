require('dotenv').config();

// Ensure password is always a string (even if empty or undefined)
const getPassword = () => {
  const password = process.env.DB_PASSWORD;
  if (password === undefined || password === null) {
    return '';
  }
  return String(password);
};

module.exports = {
  development: {
    username: process.env.DB_USER || 'postgres',
    password: getPassword(),
    database: process.env.DB_NAME || 'auth_framework',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 5432,
    dialect: 'postgres',
    logging: console.log,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  },
  test: {
    username: process.env.DB_USER || 'postgres',
    password: getPassword(),
    database: (process.env.DB_NAME || 'auth_framework') + '_test',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 5432,
    dialect: 'postgres',
    logging: false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  },
  production: {
    username: process.env.DB_USER || '',
    password: getPassword(),
    database: process.env.DB_NAME || '',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 5432,
    dialect: 'postgres',
    logging: false,
    pool: {
      max: 20,
      min: 5,
      acquire: 60000,
      idle: 10000
    },
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    }
  }
};



