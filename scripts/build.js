#!/usr/bin/env node

/**
 * Build script for Moltbook Chrome Extension
 * Creates a production-ready package in build/dist/
 */

const fs = require('fs');
const path = require('path');

// Files/directories to include in the build
const INCLUDE_FILES = [
  'manifest.json',
  'background.js',
  'icons/',
  'content/',
];

// Files/directories to exclude
const EXCLUDE_PATTERNS = [
  '*.test.js',
  '__tests__/',
  'tests/',
  'node_modules/',
  '.git/',
  'build/',
  'scripts/',
  'docs/',
  '*.md',
  '.gitignore',
  '.eslintrc*',
  '.prettierrc*',
  'package*.json',
  'jest.config.js',
  '.DS_Store',
];

const BUILD_DIR = path.join(__dirname, '..', 'build');
const DIST_DIR = path.join(BUILD_DIR, 'dist');

/**
 * Recursively copy a directory
 */
function copyDirectory(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }

  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    // Skip excluded files
    if (shouldExclude(srcPath)) {
      continue;
    }

    if (entry.isDirectory()) {
      copyDirectory(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

/**
 * Copy a single file
 */
function copyFile(src, dest) {
  const destDir = path.dirname(dest);
  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
  }
  fs.copyFileSync(src, dest);
}

/**
 * Check if a path should be excluded
 */
function shouldExclude(filePath) {
  const basename = path.basename(filePath);
  const relativePath = path.relative(__dirname, filePath);

  for (const pattern of EXCLUDE_PATTERNS) {
    if (pattern.includes('/')) {
      // Directory pattern
      if (relativePath.includes(pattern.replace(/\/$/, ''))) {
        return true;
      }
    } else if (pattern.startsWith('*')) {
      // Wildcard pattern
      const ext = pattern.substring(1);
      if (basename.endsWith(ext)) {
        return true;
      }
    } else if (basename === pattern) {
      return true;
    }
  }
  return false;
}

/**
 * Main build process
 */
function build() {
  console.log('🔨 Building Moltbook Extension...\n');

  // Clean build directory
  if (fs.existsSync(DIST_DIR)) {
    fs.rmSync(DIST_DIR, { recursive: true, force: true });
    console.log('🧹 Cleaned previous build\n');
  }

  // Create build directory
  fs.mkdirSync(DIST_DIR, { recursive: true });

  const rootDir = path.join(__dirname, '..');
  const copiedFiles = [];

  // Copy included files
  for (const item of INCLUDE_FILES) {
    const srcPath = path.join(rootDir, item);
    const destPath = path.join(DIST_DIR, item);

    if (!fs.existsSync(srcPath)) {
      console.warn(`⚠️  Warning: ${item} not found, skipping`);
      continue;
    }

    if (fs.statSync(srcPath).isDirectory()) {
      copyDirectory(srcPath, destPath);
      console.log(`📁 Copied directory: ${item}/`);
    } else {
      copyFile(srcPath, destPath);
      console.log(`📄 Copied file: ${item}`);
      copiedFiles.push(item);
    }
  }

  // Verify manifest.json exists
  const manifestPath = path.join(DIST_DIR, 'manifest.json');
  if (fs.existsSync(manifestPath)) {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    console.log(`\n✅ Build complete! Version: ${manifest.version}`);
  } else {
    console.error('\n❌ Error: manifest.json not found in build!');
    process.exit(1);
  }

  console.log(`\n📦 Build output: ${DIST_DIR}`);
  console.log('\n💡 To package for Chrome Web Store:');
  console.log(`   npm run package\n`);

  return DIST_DIR;
}

// Run build
if (require.main === module) {
  try {
    build();
  } catch (error) {
    console.error('\n❌ Build failed:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

module.exports = { build };
