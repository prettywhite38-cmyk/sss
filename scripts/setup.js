#!/usr/bin/env node

import { execSync } from 'child_process';
import { existsSync, mkdirSync, copyFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = join(__dirname, '..');

console.log('🚀 Setting up Discord Bot Dashboard...\n');

// Create data directory
const dataDir = join(rootDir, 'data');
if (!existsSync(dataDir)) {
  console.log('📁 Creating data directory...');
  mkdirSync(dataDir, { recursive: true });
}

// Create .env if it doesn't exist
const envPath = join(rootDir, '.env');
const envExamplePath = join(rootDir, '.env.example');
if (!existsSync(envPath) && existsSync(envExamplePath)) {
  console.log('📝 Creating .env file from .env.example...');
  copyFileSync(envExamplePath, envPath);
  console.log('⚠️  Please edit .env file with your Discord credentials!\n');
}

// Install root dependencies
console.log('📦 Installing root dependencies...');
try {
  execSync('npm install', { cwd: rootDir, stdio: 'inherit' });
} catch (error) {
  console.error('Failed to install root dependencies');
  process.exit(1);
}

// Install dashboard dependencies
const dashboardDir = join(rootDir, 'dashboard');
if (existsSync(dashboardDir)) {
  console.log('\n📦 Installing dashboard dependencies...');
  try {
    execSync('npm install', { cwd: dashboardDir, stdio: 'inherit' });
  } catch (error) {
    console.error('Failed to install dashboard dependencies');
    process.exit(1);
  }
}

console.log('\n✅ Setup complete!');
console.log('\n📋 Next steps:');
console.log('1. Edit .env file with your Discord bot token and OAuth credentials');
console.log('2. Set up OAuth2 redirect URI in Discord Developer Portal');
console.log('3. Run "npm run dev" to start all services');
console.log('\n🎉 Happy coding!');
