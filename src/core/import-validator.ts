import * as fs from 'fs';
import * as path from 'path';
import { ImportStatement, ImportValidationResult } from '../types';
import { NODE_BUILTINS, PYTHON_STDLIB, GO_STDLIB } from '../utils/constants';

export async function validateImports(
  files: string[],
  projectRoot: string
): Promise<ImportValidationResult[]> {
  const results: ImportValidationResult[] = [];

  for (const filePath of files) {
    const fullPath = path.join(projectRoot, filePath);
    if (!fs.existsSync(fullPath)) continue;

    const content = fs.readFileSync(fullPath, 'utf-8');
    let imports: ImportStatement[];

    if (filePath.match(/\.(js|jsx|ts|tsx)$/)) {
      imports = extractJsImports(content, filePath);
      const unresolved = imports.filter(i => !resolveJsImport(i.module, projectRoot, fullPath));
      results.push({ filePath, unresolvedImports: unresolved });
    } else if (filePath.endsWith('.py')) {
      imports = extractPythonImports(content, filePath);
      const unresolved = imports.filter(i => !resolvePythonImport(i.module, projectRoot));
      results.push({ filePath, unresolvedImports: unresolved });
    } else if (filePath.endsWith('.go')) {
      imports = extractGoImports(content, filePath);
      const unresolved = imports.filter(i => !resolveGoImport(i.module, projectRoot));
      results.push({ filePath, unresolvedImports: unresolved });
    }
  }

  return results;
}

// --- JavaScript / TypeScript ---

function extractJsImports(content: string, filePath: string): ImportStatement[] {
  const imports: ImportStatement[] = [];
  const lines = content.split('\n');

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // ES module: import ... from '...'
    const esMatch = line.match(/import\s+.*?\s+from\s+['"]([^'"]+)['"]/);
    if (esMatch) {
      imports.push({ module: esMatch[1], line: i + 1, filePath });
      continue;
    }

    // ES module: import '...' (side-effect)
    const sideEffectMatch = line.match(/^import\s+['"]([^'"]+)['"]/);
    if (sideEffectMatch) {
      imports.push({ module: sideEffectMatch[1], line: i + 1, filePath });
      continue;
    }

    // CommonJS: require('...')
    const requireMatch = line.match(/require\s*\(\s*['"]([^'"]+)['"]\s*\)/);
    if (requireMatch) {
      imports.push({ module: requireMatch[1], line: i + 1, filePath });
    }
  }

  return imports;
}

function resolveJsImport(modulePath: string, projectRoot: string, importingFile: string): boolean {
  // Node builtin
  const cleanModule = modulePath.replace(/^node:/, '');
  if (NODE_BUILTINS.has(cleanModule)) return true;

  // Relative import
  if (modulePath.startsWith('.')) {
    const dir = path.dirname(importingFile);
    const resolved = path.resolve(dir, modulePath);
    const extensions = ['', '.js', '.ts', '.jsx', '.tsx', '/index.js', '/index.ts'];
    return extensions.some(ext => fs.existsSync(resolved + ext));
  }

  // Bare specifier — check node_modules
  const pkgName = modulePath.startsWith('@')
    ? modulePath.split('/').slice(0, 2).join('/')
    : modulePath.split('/')[0];

  return fs.existsSync(path.join(projectRoot, 'node_modules', pkgName));
}

// --- Python ---

function extractPythonImports(content: string, filePath: string): ImportStatement[] {
  const imports: ImportStatement[] = [];
  const lines = content.split('\n');

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // from X import Y
    const fromMatch = line.match(/^from\s+(\S+)\s+import/);
    if (fromMatch && !fromMatch[1].startsWith('.')) {
      imports.push({ module: fromMatch[1], line: i + 1, filePath });
      continue;
    }

    // import X
    const importMatch = line.match(/^import\s+(\S+)/);
    if (importMatch && !importMatch[1].startsWith('.')) {
      // Handle "import X, Y"
      const modules = importMatch[1].split(',').map(m => m.trim());
      for (const mod of modules) {
        imports.push({ module: mod, line: i + 1, filePath });
      }
    }
  }

  return imports;
}

function resolvePythonImport(moduleName: string, projectRoot: string): boolean {
  const topLevel = moduleName.split('.')[0];

  // Standard library
  if (PYTHON_STDLIB.has(topLevel)) return true;

  // Local module (directory or file in project root)
  if (fs.existsSync(path.join(projectRoot, topLevel)) ||
      fs.existsSync(path.join(projectRoot, topLevel + '.py'))) {
    return true;
  }

  // Check requirements.txt
  const reqPath = path.join(projectRoot, 'requirements.txt');
  if (fs.existsSync(reqPath)) {
    const requirements = fs.readFileSync(reqPath, 'utf-8');
    const pkgNames = requirements.split('\n')
      .map(line => line.trim().split(/[=<>!~\[]/)[0].trim().toLowerCase())
      .filter(Boolean);
    // Python package names often use hyphens but import with underscores
    const normalized = topLevel.toLowerCase().replace(/-/g, '_');
    if (pkgNames.some(p => p.replace(/-/g, '_') === normalized)) return true;
  }

  // Check pyproject.toml (basic check)
  const pyprojectPath = path.join(projectRoot, 'pyproject.toml');
  if (fs.existsSync(pyprojectPath)) {
    const content = fs.readFileSync(pyprojectPath, 'utf-8');
    if (content.includes(topLevel)) return true;
  }

  return false;
}

// --- Go ---

function extractGoImports(content: string, filePath: string): ImportStatement[] {
  const imports: ImportStatement[] = [];
  const lines = content.split('\n');

  let inImportBlock = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // Single import: import "fmt"
    const singleMatch = line.match(/^import\s+"([^"]+)"/);
    if (singleMatch) {
      imports.push({ module: singleMatch[1], line: i + 1, filePath });
      continue;
    }

    // Start of import block
    if (line.match(/^import\s*\(/)) {
      inImportBlock = true;
      continue;
    }

    if (inImportBlock) {
      if (line === ')') {
        inImportBlock = false;
        continue;
      }
      const blockMatch = line.match(/"([^"]+)"/);
      if (blockMatch) {
        imports.push({ module: blockMatch[1], line: i + 1, filePath });
      }
    }
  }

  return imports;
}

function resolveGoImport(modulePath: string, projectRoot: string): boolean {
  // Standard library
  if (GO_STDLIB.has(modulePath)) return true;

  // Check go.mod
  const goModPath = path.join(projectRoot, 'go.mod');
  if (fs.existsSync(goModPath)) {
    const goMod = fs.readFileSync(goModPath, 'utf-8');
    // Check if the import matches any module in go.mod require block
    const requireLines = goMod.split('\n');
    for (const line of requireLines) {
      const trimmed = line.trim();
      // Match "require ..." or lines inside require block
      const modMatch = trimmed.match(/^\s*(\S+)\s+v/);
      if (modMatch && modulePath.startsWith(modMatch[1])) {
        return true;
      }
    }

    // Check if it matches the module declaration itself
    const moduleMatch = goMod.match(/^module\s+(\S+)/m);
    if (moduleMatch && modulePath.startsWith(moduleMatch[1])) {
      return true;
    }
  }

  return false;
}
