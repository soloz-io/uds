#!/usr/bin/env node
/**
 * Template Import Validation
 *
 * components/templates/ is the layer above features: a template is a group of
 * features and nothing else. Every import in a template file must be one of:
 *   - a feature:            "@/components/features" or "@/components/features/<Feature>[/...]"
 *   - its own folder:       "./..." resolving inside the same template's folder
 *   - React:                "react", "react/jsx-runtime"
 *
 * Anything else is a violation: ui/, primitives/, ai-elements/, composites/,
 * blocks/, another template, lib/, hooks/, utils/, and any external package.
 * Static imports, type imports, re-exports, side-effect imports, dynamic
 * import() and require() are all checked. Stories and tests are not template
 * code and are not checked here.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const TEMPLATES_DIR = path.join(__dirname, '../../components/templates');
const REACT = new Set(['react', 'react/jsx-runtime']);
const FEATURE = /^@\/components\/features(\/[A-Za-z0-9_-]+(\/.*)?)?$/;

const RED = '\x1b[31m';
const GREEN = '\x1b[32m';
const YELLOW = '\x1b[33m';
const BOLD = '\x1b[1m';
const RESET = '\x1b[0m';

const SPECIFIERS = [
  /\bimport\s+(?:type\s+)?[^'"`;]*?\s+from\s+['"]([^'"]+)['"]/g, // import X from "p", import type { X } from "p"
  /\bimport\s+['"]([^'"]+)['"]/g, // import "p"
  /\bexport\s+(?:type\s+)?(?:\*(?:\s+as\s+\w+)?|\{[^}]*\})\s+from\s+['"]([^'"]+)['"]/g, // export ... from "p"
  /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g, // import("p")
  /\brequire\s*\(\s*['"]([^'"]+)['"]\s*\)/g, // require("p")
];

function importsOf(content) {
  const found = [];
  for (const pattern of SPECIFIERS) {
    for (const match of content.matchAll(pattern)) {
      found.push([match[1], content.slice(0, match.index).split('\n').length]);
    }
  }
  return found;
}

function allowed(specifier, file, templateDir) {
  if (REACT.has(specifier)) return true;
  if (FEATURE.test(specifier)) return true;
  if (specifier.startsWith('.')) {
    const resolved = path.resolve(path.dirname(file), specifier);
    return resolved === templateDir || resolved.startsWith(templateDir + path.sep);
  }
  return false;
}

function templateFiles(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...templateFiles(full));
    else if (/\.(ts|tsx)$/.test(entry.name) && !/\.(stories|test)\./.test(entry.name)) files.push(full);
  }
  return files;
}

function main() {
  if (!fs.existsSync(TEMPLATES_DIR)) {
    console.log(`${YELLOW}No components/templates directory; nothing to check.${RESET}`);
    return 0;
  }
  const violations = [];
  for (const file of templateFiles(TEMPLATES_DIR)) {
    const rel = path.relative(TEMPLATES_DIR, file);
    // The layer's index re-exports each template: "./<Template>".
    const templateDir = rel.includes(path.sep)
      ? path.join(TEMPLATES_DIR, rel.split(path.sep)[0])
      : TEMPLATES_DIR;
    const content = fs.readFileSync(file, 'utf8');
    for (const [specifier, line] of importsOf(content)) {
      if (!allowed(specifier, file, templateDir)) {
        violations.push(`${path.relative(path.join(__dirname, '../..'), file)}:${line}  "${specifier}"`);
      }
    }
  }
  if (violations.length > 0) {
    console.log(`${RED}${BOLD}✗ Templates may import only features, their own folder, and React:${RESET}`);
    for (const v of violations) console.log(`${RED}  ${v}${RESET}`);
    console.log(`${YELLOW}A template is a group of features. Compose what you need from @/components/features;`);
    console.log(`if a feature lacks something, add it to that feature.${RESET}`);
    return 1;
  }
  console.log(`${GREEN}${BOLD}✓ Templates import only features${RESET}`);
  return 0;
}

process.exit(main());
