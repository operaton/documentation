---

title: 'Data and Artifacts'
sidebar_position: 45
description: "Document the information a process works with, and add notes to a diagram."

---

![Data object symbol](../../../assets/documentation/reference/bpmn20/data_object.svg)
![Data store symbol](../../../assets/documentation/reference/bpmn20/data_store.svg)
![Text annotation symbol](../../../assets/documentation/reference/bpmn20/text_annotation.svg)
![Group symbol](../../../assets/documentation/reference/bpmn20/group_symbol.svg)

**Data objects**, **data stores**, **text annotations** and **groups** add information to a diagram for the people who read it. The engine does not execute them.

| Element | Meaning |
|---|---|
| Data object | Information that exists while the process instance runs, such as a packing list or an invoice. |
| Data store | A place where information lives beyond the process instance, such as a database or an inventory system. |
| Text annotation | A free-text note attached to any element. |
| Group | A frame around elements that belong together. It has no meaning for the flow. |

## When to use them

- A reader needs to see which document or record a task reads or produces.
- A rule or exception matters to people but is too detailed to model as a flow.
- Several steps belong to one topic and you want to highlight that without creating a subprocess.

## Example

<div data-bpmn-diagram="./bpmn/order-data-and-artifacts"></div>

*Pack parcel* reads from the inventory and produces a packing list, which *Ship parcel* uses. The note records a packing rule. The dotted lines are associations: they link the information to the tasks and do not affect the order of execution.

## How the engine executes them

The engine ignores data objects, data stores, data associations, text annotations and groups. A process with or without them runs the same way.

To work with data at runtime, use [process variables](../../user-guide/process-engine/variables.md). To control which variables an activity sees and produces, use [input/output variable mapping](../../user-guide/process-engine/variables.md#inputoutput-variable-mapping).

## Tips and pitfalls

- **A data object is not a process variable.** Drawing a data object does not create, read or check any variable. Keep the names of data objects and the variables that implement them aligned so the diagram stays true.
- **Annotate, do not narrate.** A few annotations that explain a rule help. Many annotations make the flow hard to follow.
- **Prefer a subprocess to a group when the grouping matters at runtime.** A group is only a drawing. An [embedded subprocess](./subprocesses/embedded-subprocess.md) has its own scope and can carry boundary events.

## Related

- [Process Variables](../../user-guide/process-engine/variables.md): the data the engine works with
- [Embedded Subprocess](./subprocesses/embedded-subprocess.md): grouping with runtime meaning
- [Participants](./participants.md): pools, lanes and message flows
