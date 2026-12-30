// Shots for docs/documentation/webapps/tasklist/
//
// Two pictures under docs/assets/documentation/webapps/tasklist/ are not here,
// because neither is a Tasklist screenshot:
//   tasklist-task-form-modeler.png        a Modeler window (user-assignment.md)
//   tasklist-user-task-state-complete.png a lifecycle diagram (task-lifecycle.md)
//
// The inherited pictures carry hand-drawn marks — callouts, a yellow wash, a
// hatched plugin point — and these shots draw the same marks as annotations.
// The plugin points are the application's own <view> elements, so the hatch
// lands exactly where a plugin renders.

const TASKLIST = "/operaton/app/tasklist/default/#/";
const TASKS = ".column-center ol.tasks-list li.task";
const LIST_SCROLLER = ".column-center .three-cols-layout-cell.content";
const SEARCH = ".column-center .search-field";
const MODAL = ".modal-dialog";
// The expand button of a search pill's value while it is being edited.
const EXPAND = '.cam-widget-inline-field button[ng-click="expandValue()"]';

// Select a task by name and put the list back at its top. The list is sorted
// by creation, newest first, so the first match is the same task every run.
const openTask = (name) => [
  { click: `${TASKS} a:text-is("${name}")`, waitFor: ".column-right .nav-tabs" },
  { scrollTop: LIST_SCROLLER },
  // Park the pointer on the task's title, off the list and its hover style.
  { hover: ".column-right .task-card h2" },
];

// Pick a search property from the drop-down of the task search.
const searchFor = (property) => [
  { click: `${SEARCH} input.main-field`, waitFor: `${SEARCH} ul.dropdown-menu li a:text-is("${property}")` },
  { click: `${SEARCH} ul.dropdown-menu li a:text-is("${property}")` },
];

// A "Process Variable" pill: name, then value.
const variablePill = (name, value) => [
  ...searchFor("Process Variable"),
  { fill: `${SEARCH} .name-field input`, value: name, press: "Enter" },
  { fill: `${SEARCH} .value-field input`, value, press: "Enter" },
];

const page = (over) => ({ url: TASKLIST, waitFor: TASKS, width: 1200, height: 700, ...over });

export default [
  // dashboard.md
  page({
    asset: "documentation/webapps/tasklist/tasklist-dashboard-detail.png",
    // The Invoices filter, so the selected task with its embedded form sits
    // near the top of the list rather than below the fold.
    steps: [
      { click: '.column-left .task-filter a:has-text("Invoices")', waitFor: `${TASKS} a:text-is("Approve Invoice")` },
      ...openTask("Approve Invoice"),
    ],
    annotations: [
      { callout: "Filters", target: ".column-left .task-filter >> nth=1", box: { x: 55, y: 343, width: 113, height: 59 } },
      { callout: "Filter Results", target: TASKS, box: { x: 318, y: 65, width: 168, height: 59 } },
      {
        callout: "Task View",
        target: ".column-right .tab-content",
        box: { x: 821, y: 208, width: 142, height: 59 },
        to: { x: 892, y: 292 },
      },
    ],
  }),
  page({
    asset: "documentation/webapps/tasklist/tasklist-toggle-view.png",
    steps: openTask("Request review"),
    annotations: [
      { callout: "Focus on task form", target: ".column-right button.maximize", box: { x: 681, y: 37, width: 215, height: 58 } },
      { callout: "Toggle view", target: ".column-center button.region-toggle", box: { x: 492, y: 130, width: 157, height: 58 } },
    ],
  }),
  page({
    asset: "documentation/webapps/tasklist/tasklist-start-process.png",
    steps: [{ click: ".navbar li.start-process-action a", waitFor: `${MODAL} :text("Click on the process to start")` }],
  }),
  page({
    asset: "documentation/webapps/tasklist/tasklist-start-task.png",
    steps: [
      { click: ".navbar li.create-task-action a", waitFor: `${MODAL} input[name="taskName"]` },
      { fill: `${MODAL} input[name="taskName"]`, value: "Send Invoice" },
      { fill: `${MODAL} input[name="taskAssignee"]`, value: "demo" },
      { fill: `${MODAL} textarea[name="taskDescription"]`, value: "Invoice to be sent by mail." },
    ],
  }),
  page({
    asset: "documentation/webapps/tasklist/tasklist-filter-results.png",
    steps: [{ click: ".column-center li.new-sort > a.dropdown-toggle", waitFor: '.column-center li.new-sort ul.dropdown-menu a:text-is("Priority")' }],
    annotations: [{ highlight: ".column-center" }],
  }),
  page({
    asset: "documentation/webapps/tasklist/tasklist-task-search.png",
    steps: [
      ...openTask("Approve Invoice"),
      ...variablePill("amount", "999"),
      { click: `${SEARCH} .operator-field`, waitFor: `${SEARCH} .operator-field ul.dropdown-menu li a:text-is("<")` },
      { click: `${SEARCH} .operator-field ul.dropdown-menu li a:text-is("<")` },
      // Re-open the property drop-down, which is what the picture shows.
      { click: `${SEARCH} input.main-field`, waitFor: `${SEARCH} ul.dropdown-menu li a:text-is("Task Variable")` },
    ],
  }),
  page({
    asset: "documentation/webapps/tasklist/tasklist-case-insensitive.png",
    steps: [
      ...variablePill("creditor", "great pizza for everyone inc."),
      { click: `${SEARCH} input[type="checkbox"] >> nth=1` },
      ...openTask("Approve Invoice"),
    ],
  }),
  {
    asset: "documentation/webapps/tasklist/tasklist-in-operator.png",
    url: TASKLIST,
    waitFor: TASKS,
    viewport: { width: 1200, height: 700 },
    clipX: 180,
    clipY: 45,
    width: 440,
    height: 211,
    steps: [
      ...searchFor("Tenant ID"),
      { fill: `${SEARCH} .value-field input`, value: "tenant-one,tenant-two,tenant-three", press: "Enter" },
      { click: `${SEARCH} .value-field .view-value`, waitFor: EXPAND },
    ],
  },
  page({
    asset: "documentation/webapps/tasklist/tasklist-in-operator-modal.png",
    steps: [
      ...searchFor("Tenant ID"),
      { fill: `${SEARCH} .value-field input`, value: "tenant-one,tenant-two,tenant-three", press: "Enter" },
      { click: `${SEARCH} .value-field .view-value`, waitFor: EXPAND },
      { click: EXPAND, waitFor: `${MODAL} textarea` },
    ],
  }),
  page({
    asset: "documentation/webapps/tasklist/tasklist-task-view.png",
    steps: openTask("Request review"),
    annotations: [{ highlight: ".column-right" }],
  }),
  page({
    asset: "documentation/webapps/tasklist/tasklist-task-view-tabs.png",
    steps: openTask("Request review"),
    annotations: [{ highlight: ".column-right .nav-tabs" }],
  }),

  // filters.md
  page({
    asset: "documentation/webapps/tasklist/tasklist-create-filter.png",
    steps: [{ click: '.column-left button:has-text("Create a filter")', waitFor: `${MODAL} input[name="filterName"]` }],
  }),
  page({
    asset: "documentation/webapps/tasklist/tasklist-filter-detail.png",
    steps: [
      { click: '.column-left button:has-text("Create a filter")', waitFor: `${MODAL} input[name="filterName"]` },
      { click: `${MODAL} a.accordion-toggle:has-text("General")` },
      { click: `${MODAL} a.accordion-toggle:has-text("Criteria")`, waitFor: `${MODAL} a:has-text("Add criterion")` },
      { click: `${MODAL} a:has-text("Add criterion")`, waitFor: `${MODAL} select[name="queryParamKey"]` },
      { select: `${MODAL} select[name="queryParamKey"]`, option: "Due After *" },
      { fill: `${MODAL} input[name="queryParamValue"]`, value: "${ now() }" },
    ],
  }),

  // tasklist-plugins.md — one hatch per plugin point, over its <view>.
  page({
    asset: "documentation/webapps/tasklist/tasklist-plugin-navbar-action.png",
    steps: openTask("Request review"),
    annotations: [{ hatch: '.navbar view[provider="actionProvider"]' }],
  }),
  page({
    asset: "documentation/webapps/tasklist/tasklist-plugin-task-action.png",
    steps: openTask("Request review"),
    annotations: [{ hatch: '.column-right view[provider="taskAction"]' }],
  }),
  page({
    asset: "documentation/webapps/tasklist/tasklist-plugin-tasklist-header.png",
    steps: openTask("Request review"),
    annotations: [{ hatch: '.column-center view[provider="tasklistHeaderPlugin"]' }],
  }),
  page({
    asset: "documentation/webapps/tasklist/tasklist-plugin-task-detail.png",
    steps: openTask("Request review"),
    // Every tab is a task detail plugin; the hatch marks the last tab and the
    // area its content renders into, as the original picture did.
    annotations: [
      { hatch: ".column-right .nav-tabs li:last-child" },
      { hatch: '.column-right .tab-content view[provider="selectedTaskDetailTab"]' },
    ],
  }),
  page({
    asset: "documentation/webapps/tasklist/tasklist-plugin-list.png",
    steps: openTask("Request review"),
    annotations: [{ hatch: '.column-center view[provider="tasklistPlugin"]' }],
  }),
  page({
    asset: "documentation/webapps/tasklist/tasklist-plugin-card.png",
    // The card plugin renders the variables a filter declares, so the seeded
    // Invoices filter is selected rather than "All tasks".
    steps: [
      { click: '.column-left .task-filter a:has-text("Invoices")', waitFor: `${TASKS} view.tasklist-card-plugin :text("Creditor")` },
      ...openTask("Approve Invoice"),
    ],
    annotations: [{ hatch: `${TASKS} view.tasklist-card-plugin` }],
  }),
];
