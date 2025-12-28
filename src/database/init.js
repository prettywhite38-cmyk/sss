#!/usr/bin/env node

import { config } from 'dotenv';
import { initDatabase } from './index.js';

config();

console.log('🗄️  Initializing database...');
initDatabase();
console.log('✅ Database initialized successfully!');
process.exit(0);
