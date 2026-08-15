// Monorepo-aware Metro config so the mobile app can resolve workspace
// packages (e.g. @prepstation/shared-types) that live outside apps/mobile.
const { getDefaultConfig } = require('expo/metro-config');
const path = require('node:path');

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '../..');

const config = getDefaultConfig(projectRoot);

// NOTE: deliberately NOT setting disableHierarchicalLookup — it would skip
// nested node_modules (e.g. react-native's own pinned pretty-format) in favor
// of whatever is hoisted to workspaceRoot/node_modules, which can be a
// different, incompatible version pulled in by another workspace (apps/api's
// Jest). Keeping hierarchical lookup on and only adding the workspace root
// as an extra fallback avoids that clash.
config.watchFolders = [workspaceRoot];
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(workspaceRoot, 'node_modules'),
];

module.exports = config;
