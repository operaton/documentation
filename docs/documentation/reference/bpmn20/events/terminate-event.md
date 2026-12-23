---

title: 'Terminate Events'
sidebar_position: 90
description: "End a process or subprocess at once, including everything that is still running in it."

---

![Terminate end event symbol](../../../../assets/documentation/reference/bpmn20/termination_end_event.svg)

A **terminate end event** ends the whole scope it is in: every path that is still active in that process or subprocess is cancelled immediately.

## When to use it

- Parallel paths are running and one of them finds out that the rest is pointless: *"Fraud detected, stop packing."*
- A process should end as soon as one outcome is reached, without waiting for other open tasks, timers or messages.

A [none end event](./none-events.md) only ends its own path; other paths keep running. If the surrounding process must react to the outcome, throw an [error](./error-events.md) instead. If work that is already done must be undone, use [compensation](./cancel-and-compensation-events.md).

## Example

<div data-bpmn-diagram="./bpmn/order-terminate-event"></div>

The warehouse packs the parcel while the shop checks the order for fraud. If fraud is suspected, the terminate end event "Order rejected" ends the process instance. The open task "Pack parcel" is cancelled and the parcel is never shipped.

## How the engine executes it

A scope is the process itself or a subprocess. A token marks a point where the process instance is currently active.

1. A token arrives at the terminate end event.
2. The engine cancels all other tokens in the same scope and in all scopes nested in it: open tasks, waiting events, embedded subprocesses and process instances started by call activities in that scope.
3. The scope ends.

What happens next depends on where the event is:

- **At process level** the complete process instance ends.
- **In a subprocess** only the subprocess and everything in it ends. The surrounding process continues on the outgoing sequence flow of the subprocess.

## XML

A terminate end event is an end event with a `terminateEventDefinition`:

```xml
<endEvent id="orderRejected" name="Order rejected">
  <terminateEventDefinition />
</endEvent>
```

## Operaton extensions

| Type | Extensions |
|---|---|
| Attributes | [`operaton:asyncBefore`](../custom-extensions/extension-attributes.md#asyncbefore), [`operaton:asyncAfter`](../custom-extensions/extension-attributes.md#asyncafter), [`operaton:exclusive`](../custom-extensions/extension-attributes.md#exclusive), [`operaton:jobPriority`](../custom-extensions/extension-attributes.md#jobpriority) |
| Extension elements | [`operaton:inputOutput`](../custom-extensions/extension-elements.md#inputoutput) |
| Constraints | – |

## Tips and pitfalls

- **Use it only where other paths can still be active.** In a process with a single path, a none end event does the same and is easier to read.
- **Terminating does not undo anything.** Tasks that already completed stay completed. If the card was charged, it stays charged unless you model [compensation](./cancel-and-compensation-events.md).
- **In a subprocess it ends only the subprocess.** The parent process continues normally and cannot tell that the subprocess was terminated. Use an [error end event](./error-events.md#error-end-event) if the parent must take another path.
- **Name the event after the outcome.** "Order rejected" explains why everything stops.

## Related

- [None Events](./none-events.md): the none end event, which ends one path only
- [Error Events](./error-events.md): end a scope and let the parent react
- [Parallel Gateway](../gateways/parallel-gateway.md): where parallel paths come from
