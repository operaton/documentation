// Webapps Neo previews, shown beside the legacy pictures they will replace.
// These are new pictures rather than replacements, so they carry `new: true`
// and their declared dimensions are authoritative.

export default [
  {
    asset: "documentation/webapps/neo/processes.png",
    url: "/processes",
    waitFor: 'h1:has-text("Deployed Process Definitions")',
    width: 1200,
    height: 700,
    new: true,
  },
];
