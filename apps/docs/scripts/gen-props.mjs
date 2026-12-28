// Reads prop tables out of packages/react, so that the docs cannot drift from the code.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import ts from 'typescript';
import { densities, heights, presses, themes } from '@presso-ui/tokens';

const read = (path) => ts.createSourceFile(path, readFileSync(new URL(path, import.meta.url), 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
const files = ['../../../packages/react/src/index.tsx', '../../../packages/react/src/words.ts', '../../../packages/core/src/index.ts'].map(read);
const interfaces = {};
const defaults = {};
const aliases = {};
const union = (table) => Object.keys(table).map((key) => `'${key}'`).join(' | ');
const blend = { theme: `'auto' | ${union(themes)}`, press: union(presses), height: union(heights), density: union(densities) };
const text = (node) => node.getText().replace(/\s+/g, ' ');

const visit = (node) => {
  if (ts.isTypeAliasDeclaration(node) && ts.isUnionTypeNode(node.type) && !node.typeParameters) aliases[node.name.text] = text(node.type);
  if (ts.isInterfaceDeclaration(node)) {
    interfaces[node.name.text] = {
      bases: (node.heritageClauses ?? []).flatMap((h) => h.types.map((t) => t.expression.getText())),
      props: node.members.filter(ts.isPropertySignature).map((m) => ({
        name: m.name.getText().replace(/'/g, ''),
        type: text(m.type),
        required: !m.questionToken,
        doc: (m.jsDoc?.[0]?.comment ?? '').toString().replace(/\s+/g, ' '),
      })),
    };
  }
  if (ts.isParameter(node) && ts.isObjectBindingPattern(node.name)) {
    const call = node.parent.parent;
    const type = node.type?.getText() ?? (ts.isCallExpression(call) ? call.typeArguments?.[1]?.getText() : undefined);
    if (type) {
      const row = (defaults[type.replace(/<.*/, '')] ??= {});
      for (const el of node.name.elements) if (el.initializer) row[(el.propertyName ?? el.name).getText()] = el.initializer.getText();
    }
  }
  ts.forEachChild(node, visit);
};
files.forEach(visit);

const out = {};
for (const [name, { bases, props }] of Object.entries(interfaces)) {
  const spelled = (p) => ({ ...p, type: aliases[p.type] ?? p.type.replace(/Blend\['(\w+)'\]/g, (_, key) => blend[key]) });
  const all = [...props, ...bases.flatMap((base) => interfaces[base]?.props ?? [])];
  out[name] = all.map(spelled).map((p) => ({ ...p, default: defaults[name]?.[p.name] }));
}
mkdirSync(new URL('../generated', import.meta.url), { recursive: true });
writeFileSync(new URL('../generated/props.json', import.meta.url), JSON.stringify(out, null, 1));
console.log(`props: ${Object.keys(out).length} interfaces`);
