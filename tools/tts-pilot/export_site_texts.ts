import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { BOOK_TOPICS, DACH_FACTS, HAT_CARDS, VOICE_AGENTS } from '../../src/data/bookData';
import { normalizeSpeechText } from '../../src/data/speechAssets';

const texts = new Set<string>();
const add = (value: string) => {
  const text = normalizeSpeechText(value);
  if (text) texts.add(text);
};
BOOK_TOPICS.forEach(topic => topic.sampleWords.forEach(word => add(word.de)));
HAT_CARDS.forEach(card => { add(card.german); if (card.exampleDe) add(card.exampleDe); });
DACH_FACTS.forEach(country => add(country.countryDe));
VOICE_AGENTS.forEach(voice => add(voice.sampleText));

type Scope = Record<string, unknown>;
function value(node: ts.Node, scope: Scope): any {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isIdentifier(node)) return scope[node.text];
  if (ts.isParenthesizedExpression(node)) return value(node.expression, scope);
  if (ts.isArrayLiteralExpression(node)) return node.elements.map(item => value(item, scope));
  if (ts.isObjectLiteralExpression(node)) {
    return Object.fromEntries(node.properties.filter(ts.isPropertyAssignment)
      .map(prop => [prop.name.getText().replace(/^['"]|['"]$/g, ''), value(prop.initializer, scope)]));
  }
  if (ts.isPropertyAccessExpression(node)) return value(node.expression, scope)?.[node.name.text];
  if (ts.isTemplateExpression(node)) {
    let result = node.head.text;
    for (const span of node.templateSpans) {
      const part = value(span.expression, scope);
      if (typeof part !== 'string') return undefined;
      result += part + span.literal.text;
    }
    return result;
  }
  return undefined;
}

// These expressions range over the complete exported datasets collected above,
// or over the page narration assignments collected by the AST visitor below.
const datasetExpressions = new Set([
  'word.de', 'HAT_CARDS[nextIdx].german', 'deWord', 'currentCard.german',
  "currentCard.exampleDe || ''", 'DACH_FACTS[activeDach].countryDe', 'textToRead', 'agent.sampleText',
]);
const unresolved: string[] = [];
function visit(node: ts.Node, source: ts.SourceFile, scope: Scope = {}) {
  if (ts.isPropertyAssignment(node) && node.name.getText(source) === 'de') {
    const text = value(node.initializer, scope);
    if (typeof text === 'string') add(text);
  }
  if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)
      && node.expression.name.text === 'map' && ts.isArrayLiteralExpression(node.expression.expression)) {
    const callback = node.arguments[0];
    if (callback && ts.isArrowFunction(callback) && callback.parameters[0]) {
      const param = callback.parameters[0].name.getText(source);
      for (const item of value(node.expression.expression, scope)) visit(callback.body, source, { ...scope, [param]: item });
      return;
    }
  }
  if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.EqualsToken
      && ts.isIdentifier(node.left) && node.left.text === 'textToRead') {
    const text = value(node.right, scope);
    if (typeof text === 'string') add(text);
  }
  if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'speakGerman') {
    const argument = node.arguments[0];
    const text = argument && value(argument, scope);
    if (typeof text === 'string') add(text);
    else if (!argument || !datasetExpressions.has(argument.getText(source))) {
      const position = source.getLineAndCharacterOfPosition(node.getStart(source));
      unresolved.push(`${source.fileName}:${position.line + 1}: ${argument?.getText(source)}`);
    }
  }
  ts.forEachChild(node, child => visit(child, source, scope));
}

function scan(directory: string) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) scan(file);
    else if (/\.tsx?$/.test(file) && !file.endsWith('speechManifest.ts')) {
      const source = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true,
        file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
      visit(source, source);
    }
  }
}
scan('src');
if (unresolved.length) throw new Error(`Uncovered speech expressions:\n${unresolved.join('\n')}`);
const output = '.local/tts/site-texts.json';
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, JSON.stringify([...texts].sort(), null, 2) + '\n');
console.log(`Collected ${texts.size} unique texts, including all speakGerman() call sites: ${output}`);
