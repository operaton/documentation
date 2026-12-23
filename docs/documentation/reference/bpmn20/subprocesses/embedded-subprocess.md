---

title: 'Embedded Subprocess'
sidebar_position: 10
description: "Group a set of activities inside a process into one activity with its own scope."

---

![Embedded subprocess symbol](../../../../assets/documentation/reference/bpmn20/subprocess.svg)

An **embedded subprocess** is an activity that contains its own small process (activities, gateways, events) and is defined completely inside the parent process.

## When to use it

- Several steps belong together and you want to show them as one step. Modeling tools can collapse the subprocess to a single box with a plus sign.
- One event concerns a whole group of steps: attach a single boundary event to the subprocess instead of one to every task.
- A group of steps needs its own local variables, or must be repeated as a unit with multi-instance.

If the grouped steps are needed in more than one process, use a [call activity](./call-activity.md). If the steps handle an event that can occur at any time, use an [event subprocess](./event-subprocess.md). If the steps must be undone together, use a [transaction](./transaction-subprocess.md).

## Example

<div data-bpmn-diagram="./bpmn/order-embedded-subprocess"></div>

Packing and shipping are grouped in the subprocess *Fulfil order*. The message boundary event listens for a cancellation only while the subprocess is active. If the customer cancels during packing or shipping, the engine cancels whatever is running inside and the process continues at *Order cancelled*. Once the subprocess has completed, a cancellation message is no longer received.

## How the engine executes it

1. A token (the marker for the current position of a process instance) arrives at the subprocess. The engine creates a new **scope** for it: a context with its own local variables and its own event subscriptions.
2. The engine activates the boundary events of the subprocess and the [event subprocesses](./event-subprocess.md) inside it.
3. Execution continues at the none start event inside the subprocess.
4. The subprocess completes when every token inside it has reached an end event. The engine removes the scope with its local variables and event subscriptions, and the token leaves on the outgoing sequence flow.
5. If an interrupting boundary event fires first, the engine cancels all activities inside the subprocess and the token leaves through the boundary event.

The subprocess runs in the same process instance as its parent. Activities inside it can read and write the process variables of the parent. Variables set locally on the subprocess, for example with [`operaton:inputOutput`](../../../user-guide/process-engine/variables.md#inputoutput-variable-mapping), exist only until the subprocess ends.

The engine checks these rules at deployment:

- A subprocess must have exactly one start event, and it must be a none start event. BPMN 2.0 allows a subprocess without start and end events; the engine does not.
- Sequence flows cannot cross the subprocess border.

## XML

All elements of the subprocess are enclosed in the `subProcess` element:

```xml
<subProcess id="fulfilOrder" name="Fulfil order">
  <startEvent id="fulfilmentStarted" />
  <sequenceFlow id="flowToPack" sourceRef="fulfilmentStarted" targetRef="packParcel" />
  <userTask id="packParcel" name="Pack parcel" />
  <sequenceFlow id="flowToShip" sourceRef="packParcel" targetRef="shipParcel" />
  <serviceTask id="shipParcel" name="Ship parcel" operaton:class="org.example.ShipParcel" />
  <sequenceFlow id="flowToDone" sourceRef="shipParcel" targetRef="fulfilmentDone" />
  <endEvent id="fulfilmentDone" />
</subProcess>

<boundaryEvent id="cancellationReceived" attachedToRef="fulfilOrder">
  <messageEventDefinition messageRef="orderCancelledMessage" />
</boundaryEvent>
```

## Operaton extensions

| Type | Extensions |
|---|---|
| Attributes | [`operaton:asyncBefore`](../custom-extensions/extension-attributes.md#asyncbefore), [`operaton:asyncAfter`](../custom-extensions/extension-attributes.md#asyncafter), [`operaton:exclusive`](../custom-extensions/extension-attributes.md#exclusive), [`operaton:jobPriority`](../custom-extensions/extension-attributes.md#jobpriority) |
| Extension elements | [`operaton:failedJobRetryTimeCycle`](../custom-extensions/extension-elements.md#failedjobretrytimecycle), [`operaton:inputOutput`](../custom-extensions/extension-elements.md#inputoutput) |
| Constraints | `operaton:exclusive` is only evaluated if `operaton:asyncBefore` or `operaton:asyncAfter` is `true`. |

## Tips and pitfalls

- **Collapsed or expanded is only a drawing choice.** The engine executes both the same way.
- **Always model a start event and an end event.** Deployment fails without a start event.
- **Use the subprocess as an event scope.** One boundary event on the subprocess replaces the same boundary event on each task inside.
- **Do not use it for reuse.** The content of an embedded subprocess cannot be called from another process. A call activity can.
- **Local variables end with the subprocess.** Map values that are needed later to the parent scope, for example with an output parameter.

## Related

- [Call Activity](./call-activity.md): call a separate, reusable process
- [Event Subprocess](./event-subprocess.md): handle an event inside a scope
- [Task Markers](../tasks/task-markers.md): multi-instance and compensation on activities
- [Variable scopes](../../../user-guide/process-engine/variables.md): how local and process variables work
