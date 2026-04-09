const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME     || 'innovalens_db',
  process.env.DB_USER     || 'root',
  process.env.DB_PASSWORD || '1234',
  {
    host:    process.env.DB_HOST || 'localhost',
    dialect: 'mysql',
    logging: false,
    pool: { max: 10, min: 0, acquire: 30000, idle: 10000 },
    define: { charset: 'utf8mb4', timestamps: true },
    timezone: '-06:00'
  }
);

module.exports = { sequelize };
