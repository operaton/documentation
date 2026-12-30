// Shots for docs/documentation/webapps/cockpit/bpmn/dashboard.md
//
// cockpit-export-result.png is not here: it is a spreadsheet window, not a
// webapp screenshot, and carries no Camunda branding.

const PROCESSES = "/operaton/app/cockpit/default/#/processes";
const DEFINITIONS_TABLE = "table.cam-table";

// Typing a search pill into the deployed-processes search: click the field,
// pick the property, type the value.
const namePill = (value) => [
  { click: ".search-field input.main-field", waitFor: '.search-field ul.dropdown-menu li a:has-text("Name")' },
  { click: '.search-field ul.dropdown-menu li a:has-text("Name")' },
  { fill: ".search-field input.form-control:not(.main-field)", value, press: "Enter" },
];

export default [
  {
    asset: "documentation/webapps/cockpit/bpmn/cockpit-process-definition-state.png",
    url: PROCESSES,
    waitFor: DEFINITIONS_TABLE,
    width: 1200,
    height: 700,
  },
  {
    asset: "documentation/webapps/cockpit/bpmn/cockpit-deployed-processes-search.png",
    url: PROCESSES,
    waitFor: DEFINITIONS_TABLE,
    width: 1200,
    height: 672,
    clipY: 28,
    steps: [
      ...namePill("Review"),
      // Re-open the property drop-down, which is what the picture shows.
      { click: ".search-field input.main-field", waitFor: '.search-field ul.dropdown-menu li a:has-text("Key")' },
    ],
  },
  {
    asset: "documentation/webapps/cockpit/bpmn/cockpit-deployed-processes.png",
    url: PROCESSES,
    waitFor: DEFINITIONS_TABLE,
    width: 1200,
    height: 800,
    steps: [{ click: 'a:has-text("Previews")', waitFor: ".djs-container" }],
  },

  // The remaining seven pictures on this page — the whole "Search process
  // instances" panel (search, CSV export, IN operator) and the delete action
  // in the definitions table — are Camunda 7 EE features. Preflight proves
  // they are not in Operaton 2.3.0-M1, so they are not captured and not faked.
  // They are recorded in https://github.com/operaton/documentation/issues/285
  // and keep their inherited pictures until that issue is resolved.
];
