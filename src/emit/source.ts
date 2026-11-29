// Every node the plugin writes points back at the CSS that caused it (PostCSS plugin guideline 2.4),
// so source maps and later plugins' messages lead to a line the author wrote.
import type { ChildNode, Source } from 'postcss';

/** Gives a new node, and everything inside it, the source of the node it was made from. */
export const withSource = <T extends ChildNode>(node: T, source: Source | undefined): T => {
  if (!source) return node;
  node.source = source;
  if ('walk' in node) {
    node.walk((child) => {
      child.source = source;
    });
  }
  return node;
};
