// Shots for docs/documentation/webapps/admin/
//
// Not here, and why:
//   admin-system-audit.png, admin-audit-entity.png (auditing.md)
//       The Operation Log page is a Camunda 7 EE feature; preflight proves it
//       is not in Operaton. Recorded in operaton/documentation#285.
//   admin-initial-user-setup.png (user-management.md)
//       The setup screen appears only while an engine has no administrator.
//       The capture stack ships the demo administrator, so the screen cannot
//       be reached here without a second, differently configured engine.
//
// Most authorization pictures show a rule while it is being entered. In
// Operaton every authorization page already lists the operaton-admin rule, so
// those crops show the table header, that rule and the rule being entered.

import { get } from "../lib/env.mjs";

const ADMIN = "/operaton/app/admin/default/#";
const AUTHORIZATIONS = (resource) => `${ADMIN}/authorization?resource=${resource}`;
// Resource type numbers, as Admin's own authorization menu uses them.
const RESOURCE = { application: 0, user: 1, authorization: 4, filter: 5, processDefinition: 6, task: 7, processInstance: 8 };

const TABLE = "table tbody tr";
const NEW_ROW = "table tbody tr:last-child";
const NEW = { click: 'a:has-text("Create new authorization")', waitFor: `${NEW_ROW} input[ng-model="authorization.identityId"]` };

/** Enter a rule in the new row: identity, then the resource ID. */
const rule = ({ user = false, identity, resource, permissions }) => [
  NEW,
  ...(user ? [{ click: `${NEW_ROW} a.input-group-addon` }] : []),
  { fill: `${NEW_ROW} input[ng-model="authorization.identityId"]`, value: identity },
  ...(permissions ? choose(permissions) : []),
  { fill: `${NEW_ROW} input[ng-model="authorization.resourceId"]`, value: resource },
  { blur: `${NEW_ROW} input[ng-model="authorization.resourceId"]` },
];

const UNSELECT_ALL = `${NEW_ROW} .dropdown-menu span[ng-click^="addNonePermissionsTo"]`;

/** Narrow the new row's permissions from ALL to the given ones. */
const choose = (permissions) => [
  { click: `${NEW_ROW} button.dropdown-toggle`, waitFor: UNSELECT_ALL },
  { click: UNSELECT_ALL },
  ...permissions.map((p) => ({ click: `${NEW_ROW} .dropdown-menu label:text-is("${p}")` })),
  { click: `${NEW_ROW} button.dropdown-toggle` },
];

const page = (over) => ({ width: 1200, height: 700, ...over });
// A crop of the authorization table: the full window, cut to the table.
const crop = (over) => ({ viewport: { width: 1200, height: 700 }, ...over });

const invoicesFilterId = async () => (await get("/engine-rest/filter?name=Invoices"))[0].id;
// The oldest Order Fulfillment instance: the Cockpit picture lists it, so the
// ID typed into the rule is one the reader can find in the picture before it.
const orderInstanceId = async () => (await get("/engine-rest/process-instance?businessKey=ORD-1001"))[0].id;

export default [
  // user-management.md, group-management.md, tenant-management.md
  page({ asset: "documentation/webapps/admin/admin-users.png", url: `${ADMIN}/users`, waitFor: `${TABLE} a:text-is("ozzy")` }),
  page({ asset: "documentation/webapps/admin/admin-groups.png", url: `${ADMIN}/groups`, waitFor: `${TABLE} a:text-is("support")` }),
  page({ asset: "documentation/webapps/admin/admin-tenants.png", url: `${ADMIN}/tenants`, waitFor: `${TABLE} a:text-is("tenantOne")` }),

  // plugins.md
  page({ asset: "documentation/webapps/admin/admin-start-page-view.png", url: `${ADMIN}/`, waitFor: 'a:has-text("Manage Authorizations")' }),

  // system-management.md
  page({
    asset: "documentation/webapps/admin/admin-system-management.png",
    url: `${ADMIN}/system?section=system-settings-general`,
    waitFor: ':text("is up and running")',
  }),
  page({
    asset: "documentation/webapps/admin/admin-diagnostics.png",
    url: `${ADMIN}/system?section=diagnostics-system-settings`,
    waitFor: ':text("Diagnostics Data")',
  }),
  {
    asset: "documentation/webapps/admin/admin-execution-metrics.png",
    url: `${ADMIN}/system?section=system-settings-metrics`,
    waitFor: ':text("Annual usage metrics by subscription term")',
    width: 1200,
    height: 1200,
    // The chart grows its bars in an animation timed by the (frozen) clock.
    steps: [{ tick: 2000 }],
  },

  // authorization-management.md
  page({ asset: "documentation/webapps/admin/admin-authorization.png", url: AUTHORIZATIONS(RESOURCE.application), waitFor: TABLE }),
  crop({
    asset: "documentation/webapps/admin/admin-authorization-application-new-group.png",
    url: AUTHORIZATIONS(RESOURCE.application),
    waitFor: TABLE,
    clipX: 255,
    clipY: 229,
    width: 930,
    height: 65,
    steps: rule({ identity: "support", resource: "tasklist" }),
  }),
  crop({
    asset: "documentation/webapps/admin/admin-authorization-application-new-user.png",
    url: AUTHORIZATIONS(RESOURCE.application),
    waitFor: TABLE,
    clipX: 255,
    clipY: 229,
    width: 930,
    height: 65,
    steps: rule({ user: true, identity: "lemmy", resource: "cockpit" }),
  }),
  crop({
    asset: "documentation/webapps/admin/admin-access.png",
    url: AUTHORIZATIONS(RESOURCE.application),
    waitFor: TABLE,
    clipX: 1015,
    clipY: 14,
    width: 185,
    height: 102,
    steps: [{ click: ".navbar li.app-switch > a", waitFor: '.navbar li.app-switch a:has-text("Tasklist")' }],
  }),
  crop({
    asset: "documentation/webapps/admin/admin-authorization-filter.png",
    url: AUTHORIZATIONS(RESOURCE.filter),
    waitFor: TABLE,
    clipX: 255,
    clipY: 161,
    width: 930,
    height: 107,
    steps: rule({ identity: "support", permissions: ["READ"], resource: invoicesFilterId }),
  }),
  crop({
    asset: "documentation/webapps/admin/admin-authorization-users.png",
    url: AUTHORIZATIONS(RESOURCE.user),
    waitFor: TABLE,
    clipX: 255,
    clipY: 230,
    width: 930,
    height: 45,
    steps: rule({ identity: "support", permissions: ["READ"], resource: "ozzy" }),
  }),
  ...[
    ["admin_cockpit_access_group.png", RESOURCE.application, { identity: "support", resource: "cockpit" }],
    ["admin_proc_def_group_read_access.png", RESOURCE.processDefinition, { identity: "support", permissions: ["READ"], resource: "*" }],
    ["admin_proc_def_group_full_access.png", RESOURCE.processDefinition, { identity: "accounting", resource: "invoice" }],
    ["admin_tasklist_access_group.png", RESOURCE.application, { identity: "accounting", resource: "tasklist" }, 180],
    [
      "admin_proc_def_acc_read_create_inst_access.png",
      RESOURCE.processDefinition,
      { identity: "accounting", permissions: ["READ", "CREATE_INSTANCE"], resource: "invoice" },
    ],
    ["admin_proc_inst_acc_create.png", RESOURCE.processInstance, { identity: "accounting", permissions: ["CREATE"], resource: "*" }],
    ["admin_proc_def_acc_read.png", RESOURCE.processDefinition, { identity: "accounting", permissions: ["READ"], resource: "OrderProcess" }],
    ["admin_proc_inst_id_acc.png", RESOURCE.processInstance, { identity: "accounting", resource: orderInstanceId }],
    ["admin_filter_acc_read.png", RESOURCE.filter, { identity: "accounting", permissions: ["READ"], resource: "*" }],
  ].map(([name, resource, r, height = 150]) =>
    crop({
      asset: `documentation/webapps/admin/${name}`,
      url: AUTHORIZATIONS(resource),
      waitFor: TABLE,
      clipX: 240,
      clipY: 155,
      width: 960,
      height,
      steps: rule(r),
    }),
  ),
  crop({
    asset: "documentation/webapps/admin/admin_auth_edit_full_access.png",
    url: AUTHORIZATIONS(RESOURCE.authorization),
    waitFor: TABLE,
    clipX: 240,
    clipY: 95,
    width: 960,
    height: 250,
    steps: rule({ identity: "accounting", resource: "*" }),
  }),
  // Saved rather than being entered: Cockpit creates this rule itself when a
  // task is assigned to the group, and the seed stands in for that.
  crop({
    asset: "documentation/webapps/admin/admin_task_acc_edit.png",
    url: AUTHORIZATIONS(RESOURCE.task),
    waitFor: `${TABLE}:has-text("accounting")`,
    clipX: 240,
    clipY: 155,
    width: 960,
    height: 150,
  }),

  // A Cockpit screen on an Admin page: the instance IDs of a process.
  crop({
    asset: "documentation/webapps/admin/admin_cockpit_proc_inst_id.png",
    url: "/operaton/app/cockpit/default/#/processes",
    waitFor: "table.cam-table",
    clipX: 276,
    clipY: 327,
    width: 861,
    height: 350,
    steps: [{ click: 'table.cam-table a:text-is("Order Fulfillment")', waitFor: 'a:text-is("Process Instances")' }],
  }),
];
