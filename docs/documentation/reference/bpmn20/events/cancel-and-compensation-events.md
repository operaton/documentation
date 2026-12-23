---

title: 'Cancel and Compensation Events'
sidebar_position: 70
description: "Undo work that has already completed: compensation events run the undo steps, cancel events abort a transaction."

---

![Compensation boundary event symbol](../../../../assets/documentation/reference/bpmn20/compensation_boundary_event.svg)
![Compensation intermediate throw event symbol](../../../../assets/documentation/reference/bpmn20/compensation_intermediate_throw_event.svg)
![Cancel end event symbol](../../../../assets/documentation/reference/bpmn20/cancel_end_event.svg)
![Cancel boundary event symbol](../../../../assets/documentation/reference/bpmn20/cancel_boundary_event.svg)

**Compensation events** undo work that has already completed, by running an undo step for each completed activity. **Cancel events** abort a [transaction subprocess](../subprocesses/transaction-subprocess.md) and trigger that compensation.

## When to use it

- Steps that completed successfully must be reversed later because a following step failed: *"Payment failed, release the reserved items."*
- The undo is real work of its own (a refund, a cancellation call), not a database rollback. A completed step is already committed, so the engine cannot roll it back.
- Several steps belong together as all-or-nothing: put them in a transaction subprocess and abort it with a cancel event.

Compensation only concerns completed work. To stop work that is still running, use an interrupting boundary event such as an [error](./error-events.md), or a [terminate end event](./terminate-event.md).

## Example

<div data-bpmn-diagram="./bpmn/order-cancel-and-compensation-events"></div>

"Reserve items" has a compensation boundary event that points to its undo step, "Release items". The undo step is not part of the normal flow. If "Charge credit card" fails, the process reaches the compensation throw event "Undo reservation". The engine then runs "Release items", because "Reserve items" had completed, and afterwards the order ends as cancelled.

The two sides of compensation:

- A **compensation handler** is the undo step of one activity. A [compensation boundary event](#compensation-boundary-event) or a [compensation start event](#compensation-start-event) attaches it.
- A **throwing** compensation event ([intermediate](#intermediate-throwing-compensation-event) or [end](#compensation-end-event)) or a [cancel event](#cancel-events) triggers the handlers.

## Cancel events

Cancel events exist only together with a [transaction subprocess](../subprocesses/transaction-subprocess.md).

### Cancel end event

When a token (the marker of where the process currently is) reaches a cancel end event inside a transaction subprocess, a cancel event is thrown. It must be caught by a cancel boundary event, which cancels the transaction and triggers compensation.

```xml
<endEvent id="orderCancelled" name="Order cancelled">
  <cancelEventDefinition />
</endEvent>
```

### Cancel boundary event

A cancel boundary event sits on the border of a transaction subprocess and is triggered when the transaction is cancelled. The engine then:

1. Interrupts all active executions in the transaction.
2. Starts compensation for all active compensation boundary events in the scope of the transaction.
3. Waits until compensation has completed. Compensation runs synchronously.
4. Leaves the transaction subprocess on the outgoing sequence flows of the cancel boundary event.

Rules:

- A transaction subprocess can have only one cancel boundary event.
- If the transaction contains nested subprocesses, compensation is triggered only for subprocesses that have completed successfully.
- On a multi-instance transaction subprocess, a cancellation in one instance makes the boundary event cancel all instances.

```xml
<boundaryEvent id="transactionCancelled" attachedToRef="bookOrder">
  <cancelEventDefinition />
</boundaryEvent>
```

The cancel boundary event is always interrupting, so the `cancelActivity` attribute is not needed.

## Compensation events

### Compensation boundary event

A compensation boundary event attaches a compensation handler to an activity or an embedded subprocess. It must reference exactly one handler through a directed association. The handler is an activity marked with `isForCompensation="true"`.

```xml
<serviceTask id="reserveItems" name="Reserve items" operaton:class="..." />

<boundaryEvent id="compensateReserveItems" attachedToRef="reserveItems">
  <compensateEventDefinition />
</boundaryEvent>

<association associationDirection="One" sourceRef="compensateReserveItems" targetRef="releaseItems" />

<serviceTask id="releaseItems" name="Release items" isForCompensation="true" operaton:class="..." />
```

This boundary event becomes active at a different time than other boundary events. Others, such as a signal boundary event, are active while their activity runs. The compensation boundary event is activated when its activity **completes successfully**. At that moment the engine creates a subscription to compensation events. The subscription is removed when compensation is triggered or when the process instance ends. As a result:

- When compensation is triggered, the handler runs once for each time the activity completed successfully.
- On a multi-instance activity, one subscription is created per instance.
- If the activity is inside a loop, one subscription is created each time it is executed.
- If the process instance ends, the subscriptions are cancelled.

Because the event is activated only after the activity has completed, the `cancelActivity` attribute is not supported.

### Intermediate throwing compensation event

An intermediate throwing compensation event triggers compensation, either for the scope that contains the event or for one designated activity. (A scope is the process or a subprocess.)

```xml
<intermediateThrowEvent id="undoReservation" name="Undo reservation">
  <compensateEventDefinition />
</intermediateThrowEvent>
```

The optional `activityRef` restricts compensation to one activity or scope:

```xml
<intermediateThrowEvent id="undoReservation" name="Undo reservation">
  <compensateEventDefinition activityRef="reserveItems" />
</intermediateThrowEvent>
```

How the engine compensates:

- **For one activity:** its handler runs once for each time the activity completed successfully.
- **For the current scope:** all activities in the scope are compensated, including activities on concurrent branches.
- **Downwards, not upwards:** if an activity to be compensated is a subprocess, compensation is triggered for all activities in it, recursively. Compensation is not propagated to activities outside the scope in which it was thrown. The BPMN specification states that compensation is triggered for activities at "the same level of subprocess".
- **Event subprocess consumes:** if a subprocess to be compensated contains an event subprocess with a compensation start event, that event subprocess is triggered instead of the handlers of the activities in the subprocess.
- **Reverse order:** the activity that completed last is compensated first.
- **Transactions:** the event can compensate transaction subprocesses that completed successfully.
- **Multi-instance:** the handler of a multi-instance activity runs only when all instances have ended. The multi-instance activity must have ended before it can be compensated.

**Only completed subprocesses are compensated.** If the scope contains a subprocess that has not completed yet, compensation is not propagated into it, even if activities inside it have completed and have handlers.

<div data-bpmn-diagram="./bpmn/compensation-intermediate-throw-event"></div>

This process has two concurrent executions: one runs the embedded subprocess, the other runs "charge credit card". Assume the first one waits at the user task "review bookings" when "charge credit card" throws an error and the "cancel reservations" event triggers compensation. The subprocess has not completed, so compensation is not propagated into it and "cancel hotel reservation" does not run. If the user task, and with it the subprocess, completes before "cancel reservations" is reached, compensation is propagated into the subprocess.

**Process variables.** When an embedded subprocess is compensated, the handlers see the local variables of the subprocess as they were when the subprocess completed. For this, the engine takes a snapshot of the variables of the scope execution (the execution created for the subprocess). This means:

- The handler has no access to variables that were added to concurrent executions created inside the subprocess.
- Variables of executions higher up, such as variables of the process instance, are not in the snapshot. The handler sees them in their state at the time compensation is thrown.
- A snapshot is taken only for embedded subprocesses, not for other activities.

**Current limitations:**

- `waitForCompletion="false"` is not supported. The throwing event is left only after compensation has completed successfully.
- Compensation is performed by concurrent executions, which are started in reverse order of the completion of the compensated activities.
- Compensation is not propagated to process instances started by call activities.

### Compensation end event

A compensation end event triggers compensation and ends the current path of execution. It has the same behavior and limitations as the [intermediate throwing compensation event](#intermediate-throwing-compensation-event).

```xml
<endEvent id="undoReservationEnd">
  <compensateEventDefinition />
</endEvent>
```

### Compensation start event

A compensation start event starts an [event subprocess](../subprocesses/event-subprocess.md), which is then called a compensation event subprocess. It cannot start a process instance. The compensation event subprocess is the compensation handler of the embedded subprocess that contains it.

```xml
<subProcess id="undoBooking" triggeredByEvent="true">
  <startEvent id="compensationStart">
    <compensateEventDefinition />
  </startEvent>
  <!-- ... -->
</subProcess>
```

Like a compensation boundary event on a subprocess, it is invoked by a thrown compensation event only if the subprocess has completed successfully, once for each time the subprocess completed.

Unlike a compensation boundary event, it *consumes* the compensation event: the activities in the subprocess are not compensated by default. The compensation event subprocess can trigger compensation for the activities of its parent itself.

<div data-bpmn-diagram="./bpmn/compensation-event-subprocess"></div>

This compensation event subprocess deviates from default compensation in two ways: it triggers the compensation activities in a specific order, independent of the order of execution, and it contains an additional activity with logic that cannot be derived from the body of the subprocess.

Deployment rules:

- A compensation event subprocess is supported only in an embedded subprocess, not at process level, because compensation is not propagated to process instances started by call activities.
- There can be only one compensation event subprocess at the same level of subprocess.
- A subprocess cannot have both a compensation event subprocess and a compensation boundary event. Both serve the same purpose, so choose one.

## Operaton extensions

The extensions apply to the throwing compensation events (intermediate and end).

| Type | Extensions |
|---|---|
| Attributes | [`operaton:asyncBefore`](../custom-extensions/extension-attributes.md#asyncbefore), [`operaton:asyncAfter`](../custom-extensions/extension-attributes.md#asyncafter), [`operaton:exclusive`](../custom-extensions/extension-attributes.md#exclusive), [`operaton:jobPriority`](../custom-extensions/extension-attributes.md#jobpriority) |
| Extension elements | [`operaton:inputOutput`](../custom-extensions/extension-elements.md#inputoutput) |
| Constraints | – |

## Tips and pitfalls

- **Compensation is not a rollback.** The engine does not restore anything. It runs the undo steps you model, and each one must really reverse its activity (refund, release, cancellation mail).
- **Only completed activities are compensated.** An activity that failed or is still running has no subscription, so its handler does not run.
- **Handlers stay outside the normal flow.** A compensation handler has no incoming or outgoing sequence flow. It is connected to its boundary event by an association only.
- **Called processes are not compensated.** Compensation does not reach process instances started by a call activity. Model the undo as an explicit step or a second call.
- **Make undo steps safe to run more than once.** In loops and multi-instance activities a handler runs once per completed execution.

## Related

- [Transaction Subprocess](../subprocesses/transaction-subprocess.md): all-or-nothing groups of activities
- [Task Markers](../tasks/task-markers.md): the compensation marker of handler activities
- [Error Events](./error-events.md): the usual trigger for throwing compensation
- [Event Subprocess](../subprocesses/event-subprocess.md): compensation event subprocess
