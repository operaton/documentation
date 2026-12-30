---

title: 'Dashboard'
sidebar_position: 10

menu:
  main:
    identifier: "user-guide-cockpit-bpmn-dashboard"
    parent: "user-guide-cockpit-bpmn"
    description: "Entry point for processes monitoring."
    name: "Dashboard"

---

The Cockpit processes dashboard is the entry point for process monitoring. It comes with a pre-installed plugin that lets you see deployed process definitions. Additional [plugins](../extend/plugins.md) can be added to the processes dashboard.


## Deployed Processes

![Example img](../../../../assets/documentation/webapps/cockpit/bpmn/cockpit-process-definition-state.png)Deployed Processes

With this plugin, you can easily observe the state of a process definition. Green and red dots indicate running and [failed jobs][failed-jobs]. At this overview level, a red dot signifies that there is at least one process instance or subprocess instance with an unresolved incident. You can locate the problem by using the [process definition view][process-definition-view].

![Example img](../../../../assets/documentation/webapps/cockpit/bpmn/cockpit-deployed-processes-search.png)Cockpit Search

With the search component above the table, you can search for deployed processes by their name or key.
To do so, click in the search box and select the property.
Both of these search properties support the 'like' operator, which lets you search for process definitions where the entered value is a substring of the property value.

Furthermore, you can copy a link to the current search query to your clipboard by clicking
the <button class="btn btn-xs"><i class="glyphicon glyphicon-link"></i></button> button and you can
save search queries to your local browser storage by clicking
the <button class="btn btn-xs"><i class="glyphicon glyphicon-floppy-disk"></i></button> button and
entering a name in the drop-down menu that appears. You can then retrieve the search query by
clicking the <button class="btn btn-xs"><i class="glyphicon glyphicon-floppy-disk"></i></button>
button and selecting the chosen name in the drop-down menu.

![Example img](../../../../assets/documentation/webapps/cockpit/bpmn/cockpit-deployed-processes.png)Rendered Process Preview

You can also switch to the preview tab, which displays the rendered process model of each deployed process. Additionally, you get information about how many instances of the process are currently running and about the process state. Green and red dots indicate running and [failed jobs][failed-jobs]. Click the model to go to the [process definition view][process-definition-view].

[process-definition-view]: ../bpmn/process-definition-view.md
[failed-jobs]: ../bpmn/failed-jobs.md

<NeoPreview
  src={require("../../../../assets/documentation/webapps/neo/processes.png")}
  alt="The Deployed Process Definitions list in Webapps Neo, showing name, incidents, active and suspended instance counts, key, version and ID for each definition."
/>


## Process Instances Search

![Example img](../../../../assets/documentation/webapps/cockpit/bpmn/cockpit-search.png)Cockpit Search

At the top of the dashboard, you can search for process instances and incidents that match certain search criteria. To do so, click in the search box and select the parameters to search for. You can also begin typing to find the required parameter faster. Depending on the selected property, you have to specify the value of the property. Some properties also allow operators other than equals, e.g., 'like', which lets you search for process instances where the entered value is a substring of the property value. To search for process variables, you also have to enter the variable name you want to search for. You can search for variable values with the type `String`, `Number`, or `Boolean`. To search for a variable of type string, which has a numeric, boolean or null value, you have to wrap the value in single quotes (e.g., `'93288'` or `'NULL'`). You can combine multiple search pills to narrow down the search results.

To add additional columns to the details of the search results, click the 'Add column' button and select the desired details in the drop-down menu that appears.

Furthermore, you can copy a link to the current search query to your clipboard by clicking the <button class="btn btn-xs"><i class="glyphicon glyphicon-link"></i></button> button and you can save search queries to your local browser storage by clicking the <button class="btn btn-xs"><i class="glyphicon glyphicon-floppy-disk"></i></button> button and entering a name in the drop-down menu that appears. You can then retrieve the search query by clicking the <button class="btn btn-xs"><i class="glyphicon glyphicon-floppy-disk"></i></button> button and selecting the chosen name in the drop-down menu.

You can always either search for process instances or for incidents. When you add a parameter for an incident search, you cannot add a second parameter which would search for a process instance and vice versa.

You can perform batch operations on process instances matching search criteria by clicking the "Batch operation" button.

:::note[Heads-up!]
  The process instance search operates on the history endpoint of the engine. In case the requested historic data is not persisted to the database, then the search does not deliver the desired results.
:::

### CSV Export for Process Instances

Sometimes incidents make it necessary for the operations engineer to intervene manually. However, these incidents might
not always be solvable from Cockpit if other services or systems are involved. For this case, Cockpit provides a feature
to export affected process instances and their process variable values as CSV spreadsheets. The export feature helps to
communicate efficiently with other system owners.

![Example img](../../../../assets/documentation/webapps/cockpit/bpmn/cockpit-export.png)CSV Export for Process Instances

To trigger the CSV export, search for process instances and customize which properties you want to export by adding or removing columns. Suppose you are only interested in selecting
specific process instances; you can select the process instances of interest on the left side or select the whole page by selecting
the box on the left side in the table header. You can select process instances across multiple pages. In the next step, you can choose a more coarse-grained process instance selection approach.

When you are satisfied with your configuration of columns, query criteria, and selection of process instances, click <button class="btn btn-xs"><i class="glyphicon glyphicon-save"></i></button>.

![Example img](../../../../assets/documentation/webapps/cockpit/bpmn/cockpit-export-modal-dialog.png)CSV Export for Process Instances: Modal Dialog

Clicking the button opens a modal dialog. You can define if you want to export your previous selection of process instances,
the currently displayed page, or all pages.

Additionally, you can specify process variables by name to enrich the export result with the values of these variables.

:::note[Heads-up!]
* Exporting all pages is more inefficient than exporting a selection or a single page of process instances and can cause extra load on the database and application server. Also, a more complex query that runs against an unbounded number of rows affects the execution time negatively.
* For security reasons, you can limit the maximum number of process instances that can be exported via the [Query Maximum Results Limit](../../../user-guide/process-engine/process-engine-api.md#query-maximum-results-limit).
:::

When you click **Export CSV**, the backend processes the requested data and creates a CSV file. This could take a while, depending on the number of process instances you want to export.

![Example img](../../../../assets/documentation/webapps/cockpit/bpmn/cockpit-export-download-as-csv.png)CSV Export for Process Instances: Modal Dialog – Download as CSV

As soon as the request succeeds, you should see a notification that the CSV creation was successful, and the button changes to **Download as CSV**. When you click the button, the download of the CSV file starts.

### Export Result

The format of the export result is a file of [Comma-separated values (CSV)](https://en.wikipedia.org/wiki/Comma-separated_values) (opens an external link to Wikipedia).

#### Structure of the Spreadsheet

* Each row in the spreadsheet represents a process instance, while each property has its dedicated column.
* The spreadsheet has a dedicated column for each variable property and displays its value in the row that matches the process instance.
* The spreadsheet displays:
  * A `null` value as `<<NULL>>`
  * An unsupported variable value type as `<<UNSUPPORTED TYPE>>`
  * A nonexistent variable as an empty cell.

#### Example

![Example img](../../../../assets/documentation/webapps/cockpit/bpmn/cockpit-export-result.png)CSV Export for Process Instances: Export Result

### Limitations

* You can only export variables with the following value types:
  * `boolean`
  * `string`
  * `date`
  * `double`, `integer`, `long`, `short` (number types)
* You can only export the value property of a variable.

### `IN` operator

![Example img](../../../../assets/documentation/webapps/cockpit/bpmn/cockpit-in-operator.png)IN Operator

Cockpit provides `IN` operator support when filtering for process instances for the following query criteria:

* Process instance ID
* Business key
* Process definition key
* Variable value

By default, the criteria defined in the search are linked together with a logical `AND` ([conjunctive normal form](https://en.wikipedia.org/wiki/Conjunctive_normal_form)).
Occasionally, you may search for multiple query criterion values. The `IN` operator allows searching for multiple values where any of the values match.

To use the `IN` operator, select a query criterion that supports the `IN` operator, and provide the values as a comma-separated list. To adjust the comma-separated list of values,
start editing by clicking the value. You can expand the value in a modal dialog for easier editing by clicking the <button class="btn btn-xs"><i class="glyphicon glyphicon-resize-full"></i></button> button.

![Example img](../../../../assets/documentation/webapps/cockpit/bpmn/cockpit-in-operator-modal.png)IN Operator Modal

## Delete process definitions

![Example img](../../../../assets/documentation/webapps/cockpit/bpmn/cockpit-delete-process-definition.png)Delete Process Definition

Each process definition in the dashboard has a delete action. This action allows you to delete all versions of a process definition.
When proceeding with this action, you can always choose to enable/disable skipping custom listeners. However, if the process definition has process instances running, enabling the cascading flag becomes mandatory.
