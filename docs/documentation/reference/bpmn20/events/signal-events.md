---

title: 'Signal Events'
sidebar_position: 60
description: "Signal events broadcast a named signal to every process that listens for it, or react to such a broadcast."

---

![Signal start event symbol](../../../../assets/documentation/reference/bpmn20/signal_start_event.svg)
![Signal intermediate catching event symbol](../../../../assets/documentation/reference/bpmn20/signal_intermediate_catch_event.svg)
![Non-interrupting signal boundary event symbol](../../../../assets/documentation/reference/bpmn20/signal_intermediate_non_interrupting_catch_event.svg)
![Signal intermediate throwing event symbol](../../../../assets/documentation/reference/bpmn20/signal_intermediate_throw_event.svg)
![Signal end event symbol](../../../../assets/documentation/reference/bpmn20/signal_throw_end_event.svg)

A **signal event** references a named signal, which is a broadcast: it is delivered to **all** active handlers, in every process instance and every process definition that listens for it.

## When to use it

- One occurrence concerns many process instances: *Product recalled* affects every open order.
- The sender does not know, and should not need to know, who reacts.
- A signal should start new process instances and reach running ones at the same time.

A signal is like a radio announcement: everyone who listens at that moment hears it. If exactly one process instance should react, use a [message event](./message-events.md), which is like a letter to one recipient. For problems inside one process instance, use an [error](./error-events.md) or [escalation](./escalation-events.md) event.

## Example

<div data-bpmn-diagram="./bpmn/order-signal-events"></div>

When product management recalls a product, its process ends with the signal end event *Product recalled*. Every order that is being packed at that moment catches the signal with an interrupting boundary event, stops packing and refunds the payment. One thrown signal can cancel many orders, and the recall process does not know any of them.

## How the engine executes it

1. A catching signal event creates a **signal event subscription** for the signal name: at deployment for a start event, and when the token (the marker for the current position of a process instance) arrives for an intermediate or boundary event.
2. When a signal is thrown, by a throwing event or through the API, the engine looks up all subscriptions for that name.
3. It triggers every one of them: process definitions with a matching signal start event get a new process instance, and waiting executions continue.

A signal is not consumed when it is caught. If two boundary events are waiting for the same signal, both are triggered, also when they belong to different process instances. A signal is not stored either: a handler that subscribes after the signal was thrown does not receive it.

## Signal event definition

A `signal` element, a child of `definitions`, declares the signal name. A `signalEventDefinition` inside an event references it with `signalRef`.

```xml
<definitions>
  <signal id="productRecalledSignal" name="productRecalled" />

  <process id="productRecall">
    <!-- ... -->
    <endEvent id="productRecalled" name="Product recalled">
      <signalEventDefinition signalRef="productRecalledSignal" />
    </endEvent>
  </process>

  <process id="order">
    <!-- ... -->
    <boundaryEvent id="recallSignal" attachedToRef="packParcel" cancelActivity="true">
      <signalEventDefinition signalRef="productRecalledSignal" />
    </boundaryEvent>
    <!-- ... -->
  </process>
</definitions>
```

Throwing and catching events find each other by the signal **name**, so they can be in different process definitions and deployments.

### Expressions

The signal name can contain an expression. The engine resolves it when the process instance reaches the scope of the signal event, for example when the token arrives at an intermediate catching event. This narrows a broadcast to the instances that share a value, for example to interrupt parallel branches of one process instance:

```xml
<signal id="productRecalledSignal" name="productRecalled-${productId}" />
```

## Catching signal events

### Signal start event

Starts a process instance when a signal with the given name is thrown, by a process instance or through the API.

- Within one process definition, each signal start event needs a different signal name. Otherwise the engine throws an exception at deployment.
- Unlike message start events, several process definitions can have a signal start event with the same signal name. One thrown signal then starts a process instance of each of them.
- When you deploy a new version of a process definition, the engine cancels the signal subscriptions of the previous version. This also applies to signal events that no longer exist in the new version.

```xml
<startEvent id="recallReceived">
  <signalEventDefinition signalRef="productRecalledSignal" />
</startEvent>
```

### Signal intermediate catching event

The token waits at the event until a signal with the given name is thrown.

```xml
<intermediateCatchEvent id="warehouseReopened" name="Warehouse reopened">
  <signalEventDefinition signalRef="warehouseReopenedSignal" />
</intermediateCatchEvent>
```

### Signal boundary event

Catches a signal with the given name while the activity it is attached to is running. It is interrupting by default and non-interrupting with `cancelActivity="false"`.

Unlike an error boundary event, a signal boundary event does not only catch signals thrown inside the activity it is attached to. A signal has global scope, so it can come from anywhere, including another process instance.

```xml
<boundaryEvent id="recallSignal" attachedToRef="packParcel" cancelActivity="true">
  <signalEventDefinition signalRef="productRecalledSignal" />
</boundaryEvent>
```

## Throwing signal events

### Signal intermediate throwing event

Broadcasts the signal to all active handlers, then continues.

- **Synchronous (default)**: the throwing process instance waits until the signal is delivered to all catching process instances. Everything happens in one transaction. If one of the catching instances throws an exception, the transaction rolls back and all involved instances fail.
- **Asynchronous** (`operaton:async="true"` on the `signalEventDefinition`): the engine determines which handlers are active when the token reaches the throwing event. For each of them it stores a job, which the [job executor](../../../user-guide/process-engine/the-job-executor.md) delivers later in its own transaction.

```xml
<intermediateThrowEvent id="productRecalled" name="Product recalled">
  <signalEventDefinition signalRef="productRecalledSignal" />
</intermediateThrowEvent>

<!-- asynchronous delivery -->
<intermediateThrowEvent id="productRecalled" name="Product recalled">
  <signalEventDefinition signalRef="productRecalledSignal" operaton:async="true" />
</intermediateThrowEvent>
```

### Signal end event

Throws the signal and ends the current path of execution. Apart from that it behaves like the signal intermediate throwing event.

```xml
<endEvent id="productRecalled" name="Product recalled">
  <signalEventDefinition signalRef="productRecalledSignal" />
</endEvent>
```

### Passing variables

A throwing signal event can pass variables to all catching process instances with `operaton:in` elements. The engine copies the data into a catching process instance when the signal starts it at a signal start event, or before the instance leaves the wait state at a signal intermediate catching event. The variables are set in the highest possible variable scope of the catching process instance.

```xml
<signalEventDefinition signalRef="productRecalledSignal">
  <extensionElements>
    <!-- copy a variable under a new name -->
    <operaton:in source="productId" target="recalledProductId" />
    <!-- pass the result of an expression -->
    <operaton:in sourceExpression="${quantity + 5}" target="blockedQuantity" />
  </extensionElements>
</signalEventDefinition>
```

To pass all process variables of the throwing process instance, use `variables="all"`. With `local="true"`, only the local variables of the execution that executes the throwing event are passed. These are the variables you can declare as input parameters of the event.

```xml
<operaton:in variables="all" />
<operaton:in variables="all" local="true" />
```

You can combine these options, for example all local variables plus one variable and one expression from a higher scope:

```xml
<signalEventDefinition signalRef="productRecalledSignal">
  <extensionElements>
    <operaton:in variables="all" local="true" />
    <operaton:in source="productId" target="recalledProductId" />
    <operaton:in sourceExpression="${quantity + 5}" target="blockedQuantity" />
  </extensionElements>
</signalEventDefinition>
```

### Passing a business key

A throwing signal event can also pass a business key. It is only applied to process instances that the signal starts at a signal start event. You can combine it with the `operaton:in` elements for variables.

```xml
<signalEventDefinition signalRef="productRecalledSignal">
  <extensionElements>
    <operaton:in businessKey="${execution.processBusinessKey}" />
  </extensionElements>
</signalEventDefinition>
```

## Signal API {#signal-api}

### Triggering (throwing) signals

Besides a throwing event in a process, you can throw a signal through the REST API (<RestRef operation="throwSignal" text="Throw a signal" tag="Signal" />) or the Java API. The `RuntimeService` has a fluent builder:

```java
// broadcast the signal to all handlers
runtimeService
  .createSignalEvent("productRecalled")
  .setVariables(variables)
  .send();

// deliver the signal to a single execution
runtimeService
  .createSignalEvent("productRecalled")
  .executionId(executionId)
  .setVariables(variables)
  .send();
```

and these methods:

```java
void signalEventReceived(String signalName);
void signalEventReceived(String signalName, Map<String, Object> processVariables);
void signalEventReceived(String signalName, String executionId);
```

With an execution ID, the engine delivers the signal to that execution only. Without one, it broadcasts the signal to all subscribed handlers.

:::note[No correlation]
A signal is never correlated to one process instance. A throwing signal event always broadcasts. To deliver a signal to one process instance only, query for the execution and pass its ID to the API.
:::

### Querying for signal event subscriptions

To find all executions that are subscribed to a signal:

```java
List<Execution> executions = runtimeService.createExecutionQuery()
  .signalEventSubscriptionName("productRecalled")
  .list();
```

You can then deliver the signal to these executions with the API above.

## Operaton extensions

### Signal intermediate catching event

| Type | Extensions |
|---|---|
| Attributes | – |
| Extension elements | [`operaton:inputOutput`](../custom-extensions/extension-elements.md#inputoutput) |
| Constraints | – |

### Signal intermediate throwing event and signal end event

| Type | Extensions |
|---|---|
| Attributes | – |
| Extension elements | [`operaton:in`](../custom-extensions/extension-elements.md#in), [`operaton:failedJobRetryTimeCycle`](../custom-extensions/extension-elements.md#failedjobretrytimecycle), [`operaton:inputOutput`](../custom-extensions/extension-elements.md#inputoutput) |
| Constraints | – |

## Tips and pitfalls

- **A signal reaches everyone.** Every subscribed instance of every process definition reacts. If you mean one instance, use a message, or put a distinguishing value into the signal name with an expression.
- **Synchronous delivery couples all receivers.** One failing receiver rolls back the thrower and all other receivers. Use `operaton:async="true"` when the receivers are independent.
- **Signals are not stored.** Only handlers that are subscribed at the moment of the throw receive the signal.
- **Signal start events multiply.** One signal starts an instance of every process definition with a matching signal start event.
- **Name the signal after the fact.** *Product recalled* tells receivers what happened and leaves the reaction to them.

## Related

- [Message Events](./message-events.md): addressed to exactly one recipient
- [Escalation Events](./escalation-events.md) and [Error Events](./error-events.md): communication within one process instance
- [Send a signal for a tenant](../../../user-guide/process-engine/multi-tenancy.md#send-a-signal)
