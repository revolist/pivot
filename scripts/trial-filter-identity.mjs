import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';

// Angular resolves its own compiler at the showcase root.
const requireNative = createRequire(
  new URL('../tools/native-check/package.json', import.meta.url),
);
const { API, ScriptKind } = requireNative('typescript/sync');
const {
  isClassExpression,
  isComputedPropertyName,
  isIdentifier,
  isImportDeclaration,
  isNamedImports,
  isStringLiteral,
} = requireNative('typescript/ast');

function repairParsedFilterIdentity(code, tree) {
  const bindings = {};
  for (const node of tree.statements) {
    if (!isImportDeclaration(node)) continue;
    const named = node.importClause?.namedBindings;
    if (!named || !isNamedImports(named)) continue;
    for (const item of named.elements) {
      bindings[(item.propertyName ?? item.name).text] = item.name.text;
    }
  }
  const edits = [];
  const methodName = (name) => {
    if (isComputedPropertyName(name))
      return isStringLiteral(name.expression)
        ? name.expression.text
        : undefined;
    return isIdentifier(name) || isStringLiteral(name)
      ? name.text
      : undefined;
  };
  let candidates = 0;
  const visit = (node) => {
    if (
      isClassExpression(node) &&
      node.name &&
      node.heritageClauses?.some((clause) =>
        clause.types.some(
          (type) => type.expression.getText(tree) === bindings.FilterPlugin,
        ),
      ) &&
      node.members.some(
        (member) =>
          member.name &&
          ['getQuickFilter', 'getRowFilter'].includes(methodName(member.name)),
      )
    ) {
      candidates++;
      // Corrected obfuscation retains the class binding even if the import shares its name.
      if (node.name.text === bindings.BasePlugin) return;
      const memberCounts = [];
      for (const member of node.members) {
        const references = [];
        const collect = (child) => {
          if (isIdentifier(child) && child.text === bindings.BasePlugin)
            references.push(child);
          child.forEachChild(collect);
        };
        collect(member);
        if (!references.length) continue;
        if (!member.getText(tree).includes('getRowFilter'))
          throw new Error('Unexpected trial filter BasePlugin reference');
        memberCounts.push(references.length);
        for (const reference of references)
          edits.push({
            start: reference.getStart(tree),
            end: reference.end,
            text: node.name.text,
          });
      }
      if (memberCounts.length && memberCounts.sort().join(',') !== '1,2,3') {
        throw new Error(
          'Unexpected trial filter identity shape; review the package before repairing',
        );
      }
      return;
    }
    node.forEachChild(visit);
  };
  visit(tree);
  if (candidates !== 1) throw new Error('Unexpected trial filter class count');
  let repaired = code;
  for (const edit of edits.sort((a, b) => b.start - a.start))
    repaired =
      repaired.slice(0, edit.start) + edit.text + repaired.slice(edit.end);
  return { code: repaired, replacements: edits.length };
}

/** Repair only the six corrupted self-references in the published 2.10.0 class. */
export function repairTrialFilterIdentity(code) {
  const compiler = new API();
  try {
    const lease = compiler.createSourceFile(resolve('trial.js'), code, {
      scriptKind: ScriptKind.JS,
    });
    try {
      return repairParsedFilterIdentity(code, lease.sourceFile);
    } finally {
      lease.dispose();
    }
  } finally {
    compiler.close();
  }
}

/** Temporary build-time compatibility for the exact public trial versions. */
export function trialFilterIdentityPlugin() {
  return {
    name: 'trial-2.10.0-filter-class-identity',
    enforce: 'pre',
    transform(code, id) {
      const file = id.split('?')[0];
      if (!/[/\\]dist[/\\](?:rv-pro-trial|pivot-trial)\.js$/.test(file)) return;
      const manifest = JSON.parse(
        readFileSync(resolve(dirname(file), '../package.json'), 'utf8'),
      );
      if (
        manifest.version !== '2.10.0' ||
        !['@revolist/rv-pro-trial', '@revolist/pivot-trial'].includes(
          manifest.name,
        )
      )
        return;
      const result = repairTrialFilterIdentity(code);
      return result.replacements ? { code: result.code, map: null } : undefined;
    },
  };
}
