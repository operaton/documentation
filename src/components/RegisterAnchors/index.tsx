import useBrokenLinks from '@docusaurus/useBrokenLinks';

/**
 * Reports ids of raw HTML elements to Docusaurus' broken anchor check. Renders nothing.
 * Inserted automatically by src/plugins/rehype-register-custom-ids.js.
 */
export default function RegisterAnchors({ids}: {ids: string}): null {
  const brokenLinks = useBrokenLinks();
  ids.split(' ').forEach((id) => brokenLinks.collectAnchor(id));
  return null;
}
