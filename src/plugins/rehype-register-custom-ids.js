/**
 * Rehype plugin that makes ids of raw HTML elements known to Docusaurus' broken anchor check.
 *
 * Docusaurus only collects anchors from elements that its own components render (e.g. headings).
 * Raw HTML such as <tr id="foo"> is not rendered through MDX components, so links to #foo are
 * reported as broken although they work. This plugin collects those ids and appends a
 * <RegisterAnchors ids="foo bar" /> element, which reports them and renders nothing.
 */
export default function rehypeRegisterCustomIds() {
  return (tree) => {
    const ids = new Set();

    function visit(node) {
      const isJsx = node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement';
      // Only plain HTML elements: components decide themselves what happens to an id prop
      if (isJsx && /^[a-z]/.test(node.name ?? '')) {
        const id = node.attributes.find(
          (attribute) => attribute.type === 'mdxJsxAttribute' && attribute.name === 'id',
        )?.value;
        if (typeof id === 'string' && id) {
          ids.add(id);
        }
      }
      node.children?.forEach(visit);
    }

    visit(tree);

    if (ids.size > 0) {
      tree.children.push({
        type: 'mdxJsxFlowElement',
        name: 'RegisterAnchors',
        attributes: [{ type: 'mdxJsxAttribute', name: 'ids', value: [...ids].join(' ') }],
        children: [],
      });
    }
  };
}
