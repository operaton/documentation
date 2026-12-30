---

title: 'Event Subprocess'
sidebar_position: 30
description: "A subprocess that is not reached by a sequence flow but started by an event while its enclosing scope is active."

---

![Event subprocess symbol](../../../../assets/documentation/reference/bpmn20/event_subprocess.svg)

An **event subprocess** is a subprocess with a dotted border that has no incoming or outgoing sequence flows: an event starts it, at any time while the process or subprocess that contains it is active.

## When to use it

- Something can happen at any point of a process and needs the same reaction everywhere: *"the customer cancels the order"*.
- Errors or escalations of a whole process or subprocess are handled in one place.
- The handling needs the local variables of the subprocess in which the event occurred.

If the reaction applies to one activity only, or the process must continue on a different path of the parent, use a [boundary event](../events/index.md). See [Event subprocess or boundary event](#event-subprocess-or-boundary-event).

## Example

<div data-bpmn-diagram="./bpmn/order-event-subprocess"></div>

While the order is being charged, packed or shipped, the customer can cancel it. The message *Cancellation received* starts the event subprocess. Its start event has a solid border, so it is **interrupting**: the engine cancels the task that is currently running, refunds the payment, and the process instance ends at *Order cancelled*.

## How the engine executes it

1. When the enclosing scope (the process instance or an embedded subprocess) starts, the engine creates the subscription for the start event of the event subprocess, for example a message subscription or a timer job. When the scope ends, the engine removes the subscription.
2. When the event occurs, the event subprocess starts. What happens to the rest of the scope depends on the start event:
   - **Interrupting** (solid border, `isInterrupting="true"`): the engine cancels all running activities in the enclosing scope. It can be triggered only once per activation of the scope.
   - **Non-interrupting** (dashed border, `isInterrupting="false"`): the running activities continue, and the event subprocess runs in parallel on a new token. It can be triggered several times.
3. When the event subprocess ends:
   - Interrupting: the enclosing scope ends. If that scope is an embedded subprocess, the process continues on its outgoing sequence flow. If it is the process, the process instance ends.
   - Non-interrupting: only the token of the event subprocess ends.

The engine accepts these start events for an event subprocess: [message](../events/message-events.md), [timer](../events/timer-events.md), [signal](../events/signal-events.md), [conditional](../events/conditional-events.md), [error](../events/error-events.md), [escalation](../events/escalation-events.md) and [compensation](../events/cancel-and-compensation-events.md). A none start event is rejected at deployment. Further rules:

- An error start event must be interrupting.
- A compensation event subprocess is only supported inside an embedded subprocess, not directly on the process level.
- Sequence flows to or from an event subprocess are rejected at deployment.

## XML

An event subprocess is a `subProcess` with `triggeredByEvent="true"`. The start event defines the trigger and whether it interrupts:

```xml
<subProcess id="handleCancellation" name="Handle cancellation" triggeredByEvent="true">
  <startEvent id="cancellationReceived" isInterrupting="true">
    <messageEventDefinition messageRef="orderCancelledMessage" />
  </startEvent>
  <sequenceFlow id="flowToRefund" sourceRef="cancellationReceived" targetRef="refundPayment" />
  <serviceTask id="refundPayment" name="Refund payment" operaton:class="org.example.RefundPayment" />
  <sequenceFlow id="flowToCancelled" sourceRef="refundPayment" targetRef="orderCancelled" />
  <endEvent id="orderCancelled" />
</subProcess>
```

## Event subprocess or boundary event

An event subprocess inside an embedded subprocess is an alternative to a boundary event on that subprocess. In both diagrams below, the embedded subprocess throws an error, and a user task handles it.

With a boundary event:

<div data-bpmn-diagram="./bpmn/event-subprocess-alternative1"></div>

With an event subprocess:

<div data-bpmn-diagram="./bpmn/event-subprocess-alternative2"></div>

The same tasks run, but there are two differences:

- **Variables.** The event subprocess runs inside the embedded subprocess, so it can use the local variables of that subprocess. With a boundary event, the scope of the embedded subprocess is removed when the token leaves through the boundary event, and its local variables are gone.
- **Who handles the event.** With an event subprocess, the subprocess handles the event itself. With a boundary event, the parent process handles it.

## Operaton extensions

| Type | Extensions |
|---|---|
| Attributes | [`operaton:asyncBefore`](../custom-extensions/extension-attributes.md#asyncbefore), [`operaton:asyncAfter`](../custom-extensions/extension-attributes.md#asyncafter), [`operaton:exclusive`](../custom-extensions/extension-attributes.md#exclusive), [`operaton:jobPriority`](../custom-extensions/extension-attributes.md#jobpriority) |
| Extension elements | [`operaton:failedJobRetryTimeCycle`](../custom-extensions/extension-elements.md#failedjobretrytimecycle), [`operaton:inputOutput`](../custom-extensions/extension-elements.md#inputoutput) |
| Constraints | `operaton:exclusive` is only evaluated if `operaton:asyncBefore` or `operaton:asyncAfter` is `true`. |

## Tips and pitfalls

- **Name the start event after what happened.** *"Cancellation received"* tells the reader when the event subprocess starts.
- **Interrupting ends the scope.** After an interrupting event subprocess on the process level, the process instance is over. The main flow does not resume.
- **Set `isInterrupting` explicitly** when you write XML by hand, so the diagram and the behavior match.
- **Non-interrupting can fire many times.** Every occurrence of the event starts another parallel run of the event subprocess.
- **The subscription lives as long as the scope.** A message for the event subprocess can only be correlated while the enclosing scope is active.

## Related

- [Embedded Subprocess](./embedded-subprocess.md): the scope an event subprocess often lives in
- [Error Events](../events/error-events.md): error start events and boundary events
- [Message Events](../events/message-events.md): message correlation
