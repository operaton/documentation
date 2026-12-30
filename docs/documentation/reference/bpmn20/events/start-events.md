---

title: 'Start Events'
sidebar_position: 10
description: "Start events define where a process or subprocess begins and what triggers it."

---

![None start event symbol](../../../../assets/documentation/reference/bpmn20/none_start_event.svg)
![Message start event symbol](../../../../assets/documentation/reference/bpmn20/message_start_event.svg)
![Timer start event symbol](../../../../assets/documentation/reference/bpmn20/timer_start_event.svg)
![Signal start event symbol](../../../../assets/documentation/reference/bpmn20/signal_start_event.svg)
![Conditional start event symbol](../../../../assets/documentation/reference/bpmn20/conditional_start_event.svg)

A **start event** defines where a process or subprocess begins and what triggers it.

## When to use it

Every process needs at least one start event. Choose the type by what starts the process:

| Start event | The process starts when ... |
|---|---|
| [None](./none-events.md#none-start-event) | someone starts it through the API or a start form |
| [Message](./message-events.md#message-start-event) | a named message arrives |
| [Timer](./timer-events.md#timer-start-event) | a date is reached, or on a repeating schedule |
| [Signal](./signal-events.md#signal-start-event) | a named signal is broadcast |
| [Conditional](./conditional-events.md) | a condition on variables becomes true |

Start events of an [event subprocess](../subprocesses/event-subprocess.md) follow their own rules, described on that page.

## Example

<div data-bpmn-diagram="./bpmn/order-start-events"></div>

The order process can start in two ways. An order from the web shop arrives as a message and starts the process at the message start event. An order taken by phone is entered by an employee, who starts the process at the none start event. Both paths continue with the same stock check.

## How the engine executes it

1. When you deploy the process definition, the engine registers its start events: it creates a subscription for each message, signal and conditional start event and schedules a job for a timer start event.
2. When the trigger occurs, or when you call a `startProcessInstanceBy...` method, the engine creates a process instance and places a token (the marker for the current position) on the start event.
3. The token leaves the start event at once, and the engine executes the process up to the first wait state in the same transaction.

Rules that the engine checks at deployment:

- A process definition needs at least one start event to be instantiated.
- A process definition can have at most one none **or** timer start event in total.
- A process definition can have several message start events and several signal start events.
- An embedded subprocess has exactly one start event, and it is a none start event.

`startProcessInstanceByKey(...)` and `startProcessInstanceById(...)` use the none start event. If the process has no none start event but exactly one start event of another type, they use that one.

## XML

```xml
<startEvent id="phoneOrderEntered" name="Phone order entered" />

<startEvent id="webOrderReceived" name="Web order received">
  <messageEventDefinition messageRef="orderReceivedMessage" />
</startEvent>
```

## Asynchronous instantiation {#asynchronous-instantiation}

Declare a start event as asynchronous with `operaton:asyncBefore="true"`:

```xml
<startEvent id="orderReceived" operaton:asyncBefore="true" />
```

The engine then creates the process instance and returns to the caller, but does not execute the first activities in the same transaction. It creates a job instead, and the [job executor](../../../user-guide/process-engine/the-job-executor.md) continues the process instance. An error in the first activities then no longer rolls back the start of the process instance. See [Asynchronous Continuations](../../../user-guide/process-engine/transactions-in-processes.md#asynchronous-continuations) for background.

## Start forms and the initiator

- `operaton:formKey`, `operaton:formRef` or `operaton:formData` attach a form that a user fills in to start the process, for example in Tasklist. See [Forms](../../../user-guide/task-forms/index.md).
- `operaton:initiator="starter"` stores the ID of the user who started the process instance in the process variable `starter`.

```xml
<startEvent id="phoneOrderEntered" operaton:formKey="embedded:app:forms/enter-order.html" operaton:initiator="starter" />
```

## Operaton extensions

| Type | Extensions |
|---|---|
| Attributes | [`operaton:asyncBefore`](../custom-extensions/extension-attributes.md#asyncbefore), [`operaton:asyncAfter`](../custom-extensions/extension-attributes.md#asyncafter), [`operaton:exclusive`](../custom-extensions/extension-attributes.md#exclusive), [`operaton:formHandlerClass`](../custom-extensions/extension-attributes.md#formhandlerclass), [`operaton:formKey`](../custom-extensions/extension-attributes.md#formkey), [`operaton:formRef`](../custom-extensions/extension-attributes.md#formref), [`operaton:formRefBinding`](../custom-extensions/extension-attributes.md#formrefbinding), [`operaton:formRefVersion`](../custom-extensions/extension-attributes.md#formrefversion), [`operaton:initiator`](../custom-extensions/extension-attributes.md#initiator), [`operaton:jobPriority`](../custom-extensions/extension-attributes.md#jobpriority) |
| Extension elements | [`operaton:failedJobRetryTimeCycle`](../custom-extensions/extension-elements.md#failedjobretrytimecycle), [`operaton:formData`](../custom-extensions/extension-elements.md#formdata), [`operaton:formProperty`](../custom-extensions/extension-elements.md#formproperty) |
| Constraints | `operaton:exclusive` is only evaluated if `operaton:asyncBefore` or `operaton:asyncAfter` is `true`.<br/>`operaton:asyncBefore` and `operaton:initiator` are only available for start events of a process.<br/>Only one `operaton:formData` extension element is allowed.<br/>`operaton:formHandlerClass` and `operaton:formKey` are only available for the initial start event of a process. |

## Tips and pitfalls

- **Name the start event after what has happened.** *Order received* says more than *Start*.
- **Prefer one start event per trigger.** Several start events are fine when the process really has several entry points. Let the paths join early so that the rest of the process stays the same.
- **Deploying a new version moves the triggers.** Message and signal subscriptions and timer start jobs of the previous version are removed. Only the latest version starts on these triggers.
- **Use `operaton:asyncBefore` when the caller must not wait.** Without it, the call that starts the process returns only when the process reaches its first wait state.

## Related

- [None Events](./none-events.md), [Message Events](./message-events.md), [Timer Events](./timer-events.md), [Signal Events](./signal-events.md), [Conditional Events](./conditional-events.md): the start event types in detail
- [Event Subprocess](../subprocesses/event-subprocess.md): start events that react while a scope is active
- [Start a Process Instance](../../../user-guide/process-engine/process-engine-concepts.md#start-a-process-instance): the API
