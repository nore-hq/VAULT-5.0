const { Sequelize } = require('sequelize');
require('dotenv').config();

// 1. Setup the Connection
const sequelize = new Sequelize(
    process.env.DB_NAME || 'industry5_db',
    process.env.DB_USER || 'postgres',
    process.env.DB_PASS || 'admin123',
    {
        host: process.env.DB_HOST || 'localhost',
        dialect: 'postgres',
        logging: false, // Set to console.log to see raw SQL queries
    });

// 2. Export the Connection Instance
module.exports = sequelize;