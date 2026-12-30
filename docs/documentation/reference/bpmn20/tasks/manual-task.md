---

title: 'Manual Task'
sidebar_position: 70
description: "Document work that a person does without the engine knowing or tracking it."

---

![Manual task symbol](../../../../assets/documentation/reference/bpmn20/manual_task.svg)

A **manual task** is work that a person does without any software the engine knows of.

## When to use it

- The step belongs in the diagram so that people understand the process, but the engine does not need to track it: *"Pack parcel"*, *"Hand parcel to carrier"*.
- You document a process before you automate it.

If the engine must know when the work is done, or who does it, use a [user task](./user-task.md).

## Example

<div data-bpmn-diagram="./bpmn/order-manual-task"></div>

Packing the parcel and handing it to the carrier happen in the warehouse, away from any screen. Both are manual tasks, so the engine passes through them at once. The process waits at the user task *"Confirm shipment"*, where an employee confirms that the parcel has left.

## How the engine executes it

The engine treats a manual task as a **pass-through activity**: when the token (the marker for the current position of the process instance) arrives, it leaves again immediately. The engine creates no task for a task list and does not wait.

## XML

```xml
<manualTask id="packParcel" name="Pack parcel" />
```

## Operaton extensions

| Type | Extensions |
|---|---|
| Attributes | [`operaton:asyncBefore`](../custom-extensions/extension-attributes.md#asyncbefore), [`operaton:asyncAfter`](../custom-extensions/extension-attributes.md#asyncafter), [`operaton:exclusive`](../custom-extensions/extension-attributes.md#exclusive), [`operaton:jobPriority`](../custom-extensions/extension-attributes.md#jobpriority) |
| Extension elements | [`operaton:failedJobRetryTimeCycle`](../custom-extensions/extension-elements.md#failedjobretrytimecycle), [`operaton:inputOutput`](../custom-extensions/extension-elements.md#inputoutput) |
| Constraints | `operaton:exclusive` is only evaluated if `operaton:asyncBefore` or `operaton:asyncAfter` is `true`. |

## Tips and pitfalls

- **A manual task does not wait.** The process continues at once, whether or not the work is done. If later steps depend on the work, use a user task.
- **Use it for documentation.** A manual task makes the diagram complete for readers and costs nothing at runtime.
- **Do not expect it in a task list.** Nobody is notified or assigned.

## Related

- [User Task](./user-task.md): human work that the engine tracks
- [Tasks](./index.md): all task types compared
