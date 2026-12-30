---

title: 'None Events'
sidebar_position: 20
description: "Events without a trigger or result: the plain start, the milestone marker and the plain end."

---

![None start event symbol](../../../../assets/documentation/reference/bpmn20/none_start_event.svg)
![None intermediate event symbol](../../../../assets/documentation/reference/bpmn20/none_intermediate_event.svg)
![None end event symbol](../../../../assets/documentation/reference/bpmn20/none_end_event.svg)

A **none event** (also called a blank event) is an event without an icon: it has no defined trigger and no defined result.

## When to use it

- **None start event**: the process is started explicitly, through the API or a start form, and not by a message, timer or signal.
- **None intermediate event**: you want to mark a milestone that the process has reached, such as *Order paid*.
- **None end event**: a path of the process ends and nothing else has to happen.

If something specific starts the process, use a [message](./message-events.md), [timer](./timer-events.md), [signal](./signal-events.md) or [conditional](./conditional-events.md) start event. If the end of a path must send or raise something, use a message, signal, [error](./error-events.md) or [terminate](./terminate-event.md) end event.

## Example

<div data-bpmn-diagram="./bpmn/order-none-events"></div>

The process starts when someone starts it through the API. After the credit card is charged, the process passes the milestone *Order paid* without stopping. When the parcel is shipped, the path ends at *Order completed*.

## None start event

The engine cannot know when to start the process, so you start it through the API with one of the `startProcessInstanceBy...` methods:

```java
ProcessInstance processInstance = runtimeService.startProcessInstanceByKey("order");
```

A process definition can have at most one none start event. An embedded subprocess must always have a none start event.

```xml
<startEvent id="orderReceived" name="Order received" />
```

See [Start Events](./start-events.md) for start forms, the initiator variable and asynchronous instantiation.

## None intermediate event (throwing) {#intermediate-none-event-throwing}

The engine does nothing at this event. The token (the marker that shows where a process instance currently is) passes through. This makes the event a good hook for monitoring a milestone or KPI: attach an execution listener that reports the state to your monitoring tool or data warehouse.

```xml
<intermediateThrowEvent id="orderPaid" name="Order paid">
  <extensionElements>
    <operaton:executionListener class="org.example.OrderPaidListener" event="start" />
  </extensionElements>
</intermediateThrowEvent>
```

## None end event

The engine ends the current path of execution and does nothing else. Other paths of the same process instance keep running. The process instance ends when its last path ends.

In XML it is an end event without a child element. All other end event types have a child element that declares the type.

```xml
<endEvent id="orderCompleted" name="Order completed" />
```

## Operaton extensions

| Type | Extensions |
|---|---|
| Attributes | [`operaton:asyncBefore`](../custom-extensions/extension-attributes.md#asyncbefore), [`operaton:asyncAfter`](../custom-extensions/extension-attributes.md#asyncafter), [`operaton:exclusive`](../custom-extensions/extension-attributes.md#exclusive), [`operaton:jobPriority`](../custom-extensions/extension-attributes.md#jobpriority) |
| Extension elements | [`operaton:failedJobRetryTimeCycle`](../custom-extensions/extension-elements.md#failedjobretrytimecycle), [`operaton:inputOutput`](../custom-extensions/extension-elements.md#inputoutput) |
| Constraints | `operaton:exclusive` is only evaluated if `operaton:asyncBefore` or `operaton:asyncAfter` is `true`. |

## Tips and pitfalls

- **Name events as states.** *Order received*, *Order paid*, *Order completed* tell the reader what is true at that point. Tasks are named as actions.
- **Model every end explicitly.** Give each outcome its own named end event (*Order completed*, *Order rejected*), so the result of a process instance is visible in the diagram and in the history.
- **A none end event ends one path only.** To stop all parallel paths at once, use a [terminate end event](./terminate-event.md).
- **A none intermediate event is not a wait state.** The process does not stop there, unless you add `operaton:asyncBefore` or `operaton:asyncAfter`.

## Related

- [Start Events](./start-events.md): all ways to start a process
- [Terminate Event](./terminate-event.md): end the whole scope, not only one path
- [Execution listeners](../../../user-guide/process-engine/delegation-code.md#execution-listener): run code when an event is passed
