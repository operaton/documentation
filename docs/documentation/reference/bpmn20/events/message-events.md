---

title: 'Message Events'
sidebar_position: 30
description: "Message events start a process, wait for, or send a named message that is addressed to a single recipient."

---

![Message start event symbol](../../../../assets/documentation/reference/bpmn20/message_start_event.svg)
![Message intermediate catching event symbol](../../../../assets/documentation/reference/bpmn20/message_intermediate_catch_event.svg)
![Non-interrupting message boundary event symbol](../../../../assets/documentation/reference/bpmn20/message_intermediate_non_interrupting_catch_event.svg)
![Message intermediate throwing event symbol](../../../../assets/documentation/reference/bpmn20/message_intermediate_throw_event.svg)
![Message end event symbol](../../../../assets/documentation/reference/bpmn20/message_throw_end_event.svg)

A **message event** references a named message, which has a name and a payload and is always directed at **one** recipient.

## When to use it

- A process starts when something arrives from outside: *Order received*.
- A process waits for an answer from a person, system or other process: *Payment received*.
- Something from outside may interrupt or accompany a running activity: *Order cancelled* while the parcel is packed.
- A process sends something to another party: *Invoice sent*, *Shipping confirmed*.

If every interested process instance should react, use a [signal event](./signal-events.md), which is broadcast. If you need boundary events on the waiting step, use a [receive task](../tasks/receive-task.md). To wait for the first of several messages or a timeout, use an [event-based gateway](../gateways/event-based-gateway.md).

## Example

<div data-bpmn-diagram="./bpmn/order-message-events"></div>

The message *Order received* starts the process. The process sends the invoice and then waits until the message *Payment received* arrives. If the message *Order cancelled* arrives while the parcel is packed, the boundary event interrupts the task and the payment is refunded. Otherwise the process ends by sending the shipping confirmation.

## Defining a message {#defining-a-message}

A `message` element, a child of `definitions`, declares the message name. A `messageEventDefinition` inside an event references it with `messageRef`.

```xml
<definitions ...>
  <message id="orderReceivedMessage" name="orderReceived" />
  <message id="paymentReceivedMessage" name="paymentReceived" />

  <process id="order">
    <startEvent id="orderReceived">
      <messageEventDefinition messageRef="orderReceivedMessage" />
    </startEvent>
    ...
    <intermediateCatchEvent id="paymentReceived">
      <messageEventDefinition messageRef="paymentReceivedMessage" />
    </intermediateCatchEvent>
    ...
  </process>
</definitions>
```

The value of `name` is the message name that you use in the [Message API](#message-api).

### Expressions

The message name can contain an expression. The engine resolves it when the process instance reaches the scope of the message event, for example when the token arrives at an intermediate catching event. This lets you build the name from process variables:

```xml
<message id="paymentReceivedMessage" name="paymentReceived-${execution.processBusinessKey}" />
```

An expression is not allowed in the message name of a start event of a process: deployment fails. It is allowed for the message start event of an event subprocess.

## Message start event

Starts a process instance when a message with the given name is delivered.

Rules at deployment:

- Within one process definition, each message start event needs a different message name. Otherwise the engine throws an exception.
- Across all deployed process definitions, a message name can belong to the start event of only one process definition. Otherwise the engine throws an exception.
- When you deploy a new version of a process definition, the engine cancels the message subscriptions of the previous version. This also applies to message events that no longer exist in the new version.

Rules at start:

- Message start events are supported in top-level processes and [event subprocesses](../subprocesses/event-subprocess.md), not in embedded subprocesses.
- With several message start events, the message name selects the start event.
- `startProcessInstanceByKey(...)` and `startProcessInstanceById(...)` use the none start event if there is one. If the process has several message start events and no none start event, they throw an exception. If the process has a single message start event and no other start event, they use it.
- A [call activity](../subprocesses/call-activity.md) can only call a process with message start events if that process also has a single none start event, or if it has a single message start event and no other start events.

```xml
<startEvent id="orderReceived" name="Order received">
  <messageEventDefinition messageRef="orderReceivedMessage" />
</startEvent>
```

To start the process, [correlate the message](#message-api) or call `startProcessInstanceByMessage(...)`.

## Message intermediate catching event

The token waits at the event until a message with the given name is delivered to this process instance. Then it continues on the outgoing sequence flow. While waiting, the engine holds a message event subscription for the execution.

```xml
<intermediateCatchEvent id="paymentReceived" name="Payment received">
  <messageEventDefinition messageRef="paymentReceivedMessage" />
</intermediateCatchEvent>
```

## Message boundary event

Listens for a message while the activity it is attached to is running. The subscription exists only as long as the activity is active.

- **Interrupting** (default): the engine cancels the activity and follows the sequence flow that leaves the boundary event.
- **Non-interrupting** (`cancelActivity="false"`): the token stays in the activity, and an additional token follows the sequence flow that leaves the boundary event.

```xml
<boundaryEvent id="orderCancelled" name="Order cancelled" attachedToRef="packParcel" cancelActivity="true">
  <messageEventDefinition messageRef="orderCancelledMessage" />
</boundaryEvent>
```

## Message intermediate throwing event

Sends a message to an external recipient, then continues. The engine does not deliver anything by itself: the event behaves like a [service task](../tasks/service-task.md), so you provide the sending code as a Java delegate, an expression or an external task.

```xml
<intermediateThrowEvent id="invoiceSent" name="Invoice sent">
  <messageEventDefinition operaton:class="org.example.SendInvoiceDelegate" />
</intermediateThrowEvent>
```

## Message end event

Sends a message and ends the current path of execution. Like the throwing event, it behaves like a [service task](../tasks/service-task.md).

```xml
<endEvent id="shippingConfirmed" name="Shipping confirmed">
  <messageEventDefinition operaton:class="org.example.SendShippingConfirmationDelegate" />
</endEvent>
```

## Message API {#message-api}

The engine does not receive messages from the outside world. Receiving them (from a queue, a REST call, an e-mail ...) is the job of your application. Once it has a message, it hands it to the engine through the Java API or the REST API (<RestRef operation="deliverMessage" text="Correlate a message" tag="Message" />). You can let the engine find the recipient (correlation) or address the recipient explicitly.

### Correlating a message {#using-the-runtime-services-correlation-methods}

**Correlation** means finding the recipient of a message: either a process definition to start, or an execution (a path of a running process instance) that waits for it.

```java
MessageCorrelationResult result = runtimeService.createMessageCorrelation("paymentReceived")
  .processInstanceBusinessKey("order-4711")
  .setVariable("paymentType", "creditCard")
  .correlateWithResult();
```

Correlation succeeds if exactly **one** of the following matches. If nothing or more than one matches, the engine throws an exception.

- **Process definition**: it can be started by a message with this name.
- **Execution**: it waits for a message with this name, and its process instance matches the given business key and correlation keys, if you provide them. Correlation keys are matched against process instance variables. The message name is optional: without it, any execution that matches the other criteria is a match. This helps when the sender knows a correlation key but not the message name used in the model.

The `MessageCorrelationResult` tells you what happened. Its type is `execution` if the message went to a waiting execution (`result.getExecution()`), or `processDefinition` if it started a process instance (`result.getProcessInstance()`). On success, the engine sets the variables that you passed on the correlated or new process instance.

To match on variables in the scope of the waiting execution only, ignoring parent scopes, use local variables:

```java
runtimeService.createMessageCorrelation("paymentReceived")
  .localVariableEquals("orderId", "4711")
  .correlateWithResult();
```

To deliver a message to **all** matching executions and to a matching process definition in one call, use `correlateAllWithResult()`. It returns one result per correlation:

```java
List<MessageCorrelationResult> results = runtimeService
  .createMessageCorrelation("orderCancelled")
  .correlateAllWithResult();
```

To get the process variables back after correlation, use `correlateWithResultAndVariables`. The boolean parameter decides whether variable values are deserialized:

```java
MessageCorrelationResultWithVariables result = runtimeService
  .createMessageCorrelation("paymentReceived")
  .setVariable("amount", 59.90)
  .correlateWithResultAndVariables(shouldDeserializeValues);
VariableMap processVariables = result.getVariables();
```

### Explicitly triggering a message {#explicitly-triggering-a-message}

To make sure a message only **starts** a process instance, use the correlation API:

```java
ProcessInstance processInstance = runtimeService
  .createMessageCorrelation("orderReceived")
  .processInstanceBusinessKey("order-4711")
  .setVariable("amount", 59.90)
  .correlateStartMessage();

// or, with the variables in the result

MessageCorrelationResultWithVariables result = runtimeService
  .createMessageCorrelation("orderReceived")
  .processInstanceBusinessKey("order-4711")
  .startMessageOnly()
  .setVariable("amount", 59.90)
  .correlateWithResultAndVariables(shouldDeserializeValues);
ProcessInstance processInstance = result.getProcessInstance();
VariableMap processVariables = result.getVariables();
```

Or use one of these `RuntimeService` methods:

```java
ProcessInstance startProcessInstanceByMessage(String messageName);
ProcessInstance startProcessInstanceByMessage(String messageName, Map<String, Object> processVariables);
ProcessInstance startProcessInstanceByMessage(String messageName, String businessKey, Map<String, Object> processVariables);
```

To deliver a message to a running process instance yourself, first find the waiting execution (see the queries below), then trigger it:

```java
void messageEventReceived(String messageName, String executionId);
void messageEventReceived(String messageName, String executionId, HashMap<String, Object> processVariables);
```

For example, with an event subscription query:

```java
EventSubscription subscription = runtimeService.createEventSubscriptionQuery()
  .processInstanceId(processInstance.getId()).eventType("message").singleResult();

runtimeService.messageEventReceived(subscription.getEventName(), subscription.getExecutionId());
```

To correlate a message asynchronously to many existing process instances, use a [batch operation](../../../user-guide/process-engine/batch-operations.md#correlate-messages-to-process-instances).

### Querying for message event subscriptions

The subscription of a **message start event** belongs to a process definition. Query it with a `ProcessDefinitionQuery`:

```java
ProcessDefinition processDefinition = repositoryService.createProcessDefinitionQuery()
  .messageEventSubscription("orderReceived")
  .singleResult();
```

Only one process definition can subscribe to a given start message, so the query returns zero or one result. Only the latest version of a process definition holds the subscription.

The subscription of an **intermediate catching or boundary event** belongs to an execution. Query it with an `ExecutionQuery`:

```java
Execution execution = runtimeService.createExecutionQuery()
  .messageEventSubscriptionName("paymentReceived")
  .processVariableValueEquals("orderId", message.getOrderId())
  .singleResult();
```

Such a query is a correlation query. It usually relies on knowledge about the process, here that at most one process instance exists for an `orderId`.

## Operaton extensions

### Message events

| Type | Extensions |
|---|---|
| Attributes | [`operaton:asyncBefore`](../custom-extensions/extension-attributes.md#asyncbefore), [`operaton:asyncAfter`](../custom-extensions/extension-attributes.md#asyncafter), [`operaton:exclusive`](../custom-extensions/extension-attributes.md#exclusive), [`operaton:jobPriority`](../custom-extensions/extension-attributes.md#jobpriority) |
| Extension elements | [`operaton:inputOutput`](../custom-extensions/extension-elements.md#inputoutput) |
| Constraints | – |

### `messageEventDefinition` of throwing and end events

| Type | Extensions |
|---|---|
| Attributes | [`operaton:class`](../custom-extensions/extension-attributes.md#class), [`operaton:delegateExpression`](../custom-extensions/extension-attributes.md#delegateexpression), [`operaton:expression`](../custom-extensions/extension-attributes.md#expression), [`operaton:resultVariable`](../custom-extensions/extension-attributes.md#resultvariable), [`operaton:topic`](../custom-extensions/extension-attributes.md#topic), [`operaton:type`](../custom-extensions/extension-attributes.md#type), [`operaton:taskPriority`](../custom-extensions/extension-attributes.md#taskpriority) |
| Extension elements | [`operaton:field`](../custom-extensions/extension-elements.md#field), [`operaton:connector`](../custom-extensions/extension-elements.md#connector) |
| Constraints | One of `operaton:class`, `operaton:delegateExpression`, `operaton:type` or `operaton:expression` is mandatory.<br/>`operaton:resultVariable` can only be used together with `operaton:expression`.<br/>`operaton:type` can only be set to `external`.<br/>`operaton:topic` and `operaton:taskPriority` can only be used when `operaton:type` is `external`. |

## Tips and pitfalls

- **A message is not stored.** If nobody waits for the message when you correlate it, correlation fails and the message is gone. If a message can arrive before the process is ready, retry in the sender, or model the process so that it already listens, for example with an [event subprocess](../subprocesses/event-subprocess.md).
- **Correlate on something unique.** Use the business key or a variable such as `orderId`. If more than one execution matches, `correlateWithResult()` throws an exception.
- **Throwing message events do not talk to catching ones.** A message throw or end event runs your code. To reach another process instance, that code has to call the correlation API.
- **Name the message after what happened.** *Payment received*, not *Wait for payment*.
- **Add a timeout.** A process that waits for a message that never comes waits forever. Combine the event with an [event-based gateway](../gateways/event-based-gateway.md) and a [timer](./timer-events.md), or use a receive task with a timer boundary event.

## Related

- [Receive Task](../tasks/receive-task.md) and [Send Task](../tasks/send-task.md): the same behavior as tasks
- [Event-based Gateway](../gateways/event-based-gateway.md): wait for the first of several events
- [Signal Events](./signal-events.md): broadcast to all listeners
- [Correlate a message for a tenant](../../../user-guide/process-engine/multi-tenancy.md#correlate-a-message)
