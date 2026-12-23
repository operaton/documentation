---

title: 'Escalation Events'
sidebar_position: 55
description: "Report from a subprocess to the surrounding process that something needs attention, without having to stop the work."

---

![Escalation intermediate throw event symbol](../../../../assets/documentation/reference/bpmn20/escalation_intermediate_throw_event.svg)
![Non-interrupting escalation boundary event symbol](../../../../assets/documentation/reference/bpmn20/escalation_boundary_catch_non_interrupting_event.svg)
![Escalation end event symbol](../../../../assets/documentation/reference/bpmn20/escalation_throw_end_event.svg)

An **escalation event** throws or catches a named escalation: a subprocess tells the process above it that something needs attention.

## When to use it

- A subprocess or called process must inform its parent, and the work goes on: *"The delivery is delayed."*
- A higher level has to decide or help: *"The order value needs a manager's approval."*
- A subprocess ends with a result that the parent treats differently from the normal one.

Escalation and error both travel from the inside to the outside, but they mean different things. An [error](./error-events.md) says *"this failed"* and always cancels the work in which it occurred. An escalation says *"somebody should look at this"*. The catching event decides whether the work continues (non-interrupting) or is cancelled (interrupting), and if nobody catches the escalation, the process continues as if nothing happened. To notify other process instances, use a [signal](./signal-events.md) or a [message](./message-events.md) instead.

## Example

<div data-bpmn-diagram="./bpmn/order-escalation-events"></div>

The supplier announces a delay while the shop procures the items. The escalation throw event inside "Procure items" reports this, and procurement continues with "Receive items". The non-interrupting boundary event (dashed border) catches the escalation and starts a second path that informs the customer.

## Defining escalation

An escalation is declared once, as a child of `definitions`. Events refer to it with `escalationRef`. The engine matches a thrown escalation with a catching event by the `escalationCode`.

```xml
<definitions>
  <escalation id="deliveryDelayed" name="Delivery delayed" escalationCode="DELIVERY_DELAYED" />
  <!-- ... -->
  <process>
    <!-- ... -->
    <intermediateThrowEvent id="reportDelay" name="Delivery delayed">
      <escalationEventDefinition escalationRef="deliveryDelayed" />
    </intermediateThrowEvent>
    <!-- ... -->
  </process>
</definitions>
```

## Catching escalation events

A catching event may set two optional attributes on its `escalationEventDefinition`:

- `escalationRef`: the event catches only escalations with the escalation code of the referenced escalation. If `escalationRef` is missing, or the referenced escalation has no `escalationCode`, the event catches every escalation.
- [`operaton:escalationCodeVariable`](../custom-extensions/extension-attributes.md#escalationcodevariable): the name of a variable that receives the code of the caught escalation.

### Escalation start event

An escalation start event starts an [event subprocess](../subprocesses/event-subprocess.md). It cannot start a process instance. The event subprocess is triggered by an escalation that is thrown in the same scope or in a scope below it, such as a subprocess or a call activity. (A scope is an activity that contains other activities, or the process itself.) If the escalation comes from a call activity, the output variables defined on the call activity are passed to the event subprocess.

<div data-bpmn-diagram="./bpmn/escalation-start-event"></div>

```xml
<subProcess id="handleDelay" triggeredByEvent="true">
  <startEvent id="delayReported" isInterrupting="false">
    <escalationEventDefinition escalationRef="deliveryDelayed"
                               operaton:escalationCodeVariable="escalationCode" />
  </startEvent>
  <!-- ... -->
</subProcess>
```

With `isInterrupting="false"` the scope keeps running next to the event subprocess. Without it, the rest of the scope is cancelled.

:::note[Current limitations]
* The escalation code of the start event must be unique among the event subprocesses of the same scope.
* If a start event has no `escalationRef`, or the referenced escalation has no `escalationCode`, the scope cannot have another event subprocess with an escalation start event.
:::

### Escalation boundary event

An escalation boundary event catches escalations that are thrown inside the activity it is attached to. It can only be attached to an embedded subprocess or a call activity, because only an escalation throw event or escalation end event can throw an escalation. If the escalation comes from a call activity, the output variables defined on the call activity are passed to the scope of the boundary event.

```xml
<boundaryEvent id="delayReported" name="Delivery delayed"
               attachedToRef="procureItems" cancelActivity="false">
  <escalationEventDefinition escalationRef="deliveryDelayed" />
</boundaryEvent>
```

With `cancelActivity="false"` the event is non-interrupting: the activity continues and an additional path starts at the boundary event. Without it, the activity is cancelled and the process continues only at the boundary event.

:::warning[Current limitations]
* The escalation code of the boundary event must be unique among the boundary events of the same activity.
* If a boundary event has no `escalationRef`, or the referenced escalation has no `escalationCode`, the activity cannot have another escalation boundary event.
:::

## Throwing escalation events

### Escalation intermediate throw event

When a token (the marker of where the process currently is) arrives at an escalation intermediate throw event, the engine throws the escalation:

1. Like an error, the escalation travels upwards from scope to scope, also from a called process to its call activity, until an escalation boundary event or an event subprocess with an escalation start event catches it. A catching event matches if it has the same escalation code or none.
2. If the escalation passes a call activity, the output variables defined on the call activity are passed to the upper scope.
3. If the catching event is non-interrupting, or if nothing catches the escalation, the token continues on the outgoing sequence flow of the throw event.

```xml
<intermediateThrowEvent id="reportDelay" name="Delivery delayed">
  <escalationEventDefinition escalationRef="deliveryDelayed" />
</intermediateThrowEvent>
```

### Escalation end event

An escalation end event ends the current path of execution and throws the escalation. Apart from that it behaves like an [escalation intermediate throw event](#escalation-intermediate-throw-event).

```xml
<endEvent id="delayReportedEnd" name="Delivery delayed">
  <escalationEventDefinition escalationRef="deliveryDelayed" />
</endEvent>
```

## Operaton extensions

The extensions apply to the `escalationEventDefinition` of catching events.

| Type | Extensions |
|---|---|
| Attributes | [`operaton:escalationCodeVariable`](../custom-extensions/extension-attributes.md#escalationcodevariable) |
| Extension elements | – |
| Constraints | – |

## Tips and pitfalls

- **An escalation nobody catches is lost.** The process continues without any notice. Check that each thrown escalation has a catching event in a scope above it.
- **Put `cancelActivity` on the boundary event.** The attribute belongs to `boundaryEvent`, not to `escalationEventDefinition`. Without it the boundary event is interrupting.
- **Escalations only travel upwards.** They reach parent scopes of the same process instance and the calling process. They do not reach sibling activities or other process instances.
- **Throw from inside a subprocess or called process.** An escalation thrown at the top level of a process that nobody called has nowhere to go, except to an event subprocess of that process.
- **Do not use an escalation for a failure.** If the work cannot continue, an [error event](./error-events.md) says so more clearly.

## Related

- [Error Events](./error-events.md): the work failed and is cancelled
- [Event Subprocess](../subprocesses/event-subprocess.md): catch an escalation for a whole scope
- [Call Activity](../subprocesses/call-activity.md): escalations from called processes and output variables
