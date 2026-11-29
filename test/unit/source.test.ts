import postcss, { type Node } from 'postcss';
import { describe, expect, it } from 'vitest';
import sketchify from '../../src/index';

// PostCSS plugin guideline 2.4: every node the plugin writes carries the source of the CSS it came
// from, so source maps and later plugins point at a line the author wrote.
const css = [
  '@sketchify base;',
  ':root { --ink: #1d2433; }',
  '.card { padding: 8px;',
  '  border: 2px solid var(--ink); }',
  '.card:hover { border-color: #2563eb; }',
  '.card.card--wide { border-radius: 8px; }',
  'a.more { text-decoration: underline; }',
  '.box { width: 120px; height: 80px; border: 2px solid #111111; background-color: #ffd23f; --sketch-fill: hatch; }',
  '@media (min-width: 600px) { .card { border-width: 3px; } }',
].join('\n');

const run = async () => postcss([sketchify()]).process(css, { from: '/project/card.css', to: '/project/out.css', map: { inline: false, annotation: false } });

const lineOf = (node: Node): number | undefined => node.source?.start?.line;

describe('source of written nodes', () => {
  it('gives every node in the output a source in the input file', async () => {
    const result = await run();
    const missing: Array<string> = [];
    result.root.walk((node) => {
      if (node.source?.input.file !== '/project/card.css' || lineOf(node) === undefined) missing.push(node.toString().slice(0, 60));
    });
    expect(missing).toEqual([]);
  });

  it('points a drawing written into a rule at the border it draws', async () => {
    const result = await run();
    const card = result.root.nodes.find((node) => node.type === 'rule' && node.selector === '.card');
    if (card?.type !== 'rule') throw new Error('no .card');
    const image = card.nodes.find((node) => node.type === 'decl' && node.prop === 'border-image');
    expect(image && lineOf(image)).toBe(4);
  });

  it('points a combination rule at the rule that needs it, and base styles at the @sketchify line', async () => {
    const result = await run();
    const rules: Array<readonly [string, number | undefined]> = [];
    result.root.walkRules((rule) => {
      rules.push([rule.selector, lineOf(rule)]);
    });
    const added = rules.filter(([selector]) => selector.includes('.card--wide') && selector.includes(':hover'));
    expect(added.length).toBeGreaterThan(0);
    // Made by the hover, modifier or media rule (a combination comes from one of them).
    added.forEach(([, line]) => expect([5, 6, 9]).toContain(line));
    expect(rules.filter(([selector]) => selector.includes(':where(input')).every(([, line]) => line === 1)).toBe(true);
  });

  it('maps the output back to the input', async () => {
    const result = await run();
    expect(result.map.toJSON().sources).toEqual(['card.css']);
  });
});
