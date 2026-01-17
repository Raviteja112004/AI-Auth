-- PostgreSQL Database Setup Script
-- Run this script in pgAdmin Query Tool to set up your database

-- Connect to PostgreSQL server first, then run this script
-- Make sure you're connected to the 'postgres' database (or any database)

-- Create the database (if it doesn't exist)
-- Note: You may need to run this separately if you don't have permission
-- CREATE DATABASE auth_framework;

-- Connect to auth_framework database
-- \c auth_framework

-- Enable UUID extension (required for UUID primary keys)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Note: The Sequelize migrations will create all tables
-- This script just ensures the database and UUID extension exist
-- After running this, execute: npx sequelize-cli db:migrate

-- Verify UUID extension
SELECT * FROM pg_extension WHERE extname = 'uuid-ossp';

-- List all databases (to verify auth_framework exists)
SELECT datname FROM pg_database WHERE datistemplate = false;

