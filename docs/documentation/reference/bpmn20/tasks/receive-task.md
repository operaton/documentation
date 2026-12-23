---

title: 'Receive Task'
sidebar_position: 60
description: "Wait at a task until a message arrives."

---

![Receive task symbol](../../../../assets/documentation/reference/bpmn20/receive_task.svg)

A **receive task** waits until a certain message arrives and then continues the process.

## When to use it

- The process must wait for something from outside: a payment, a confirmation, a reply.
- You want to show the waiting as a task, for example to attach boundary events such as a timer for a reminder.

A [message intermediate catching event](../events/message-events.md#message-intermediate-catching-event) does the same and is the more common notation. To wait for one of several messages or a timeout, use an [event-based gateway](../gateways/event-based-gateway.md).

## Example

<div data-bpmn-diagram="./bpmn/order-receive-task"></div>

The customer pays by bank transfer. The shop sends the invoice and then waits at the receive task. When accounting reports the payment as a message, the process continues and the parcel is packed.

## How the engine executes it

1. A token (the marker for the current position of the process instance) arrives at the receive task.
2. If the task references a message, the engine creates a message event subscription: a record that this process instance waits for that message.
3. The engine commits the state to the database. The receive task is a wait state: the process instance stays here until it is triggered.
4. When the message is correlated (matched to this waiting process instance), or the execution is signalled, the token leaves the receive task.

## XML

```xml
<definitions ...>
  <message id="paymentReceived" name="paymentReceivedMessage"/>
  <process ...>
    <receiveTask id="waitForPayment" name="Wait for payment" messageRef="paymentReceived" />
  ...
```

## Triggering a receive task

A receive task with a message reference is triggered like a message event. Correlate the message:

```java
runtimeService.createMessageCorrelation("paymentReceivedMessage")
  .processInstanceBusinessKey("AB-123")
  .correlate();
```

Or query for the subscription and trigger it explicitly:

```java
ProcessInstance pi = runtimeService.startProcessInstanceByKey("processWaitingInReceiveTask");

EventSubscription subscription = runtimeService.createEventSubscriptionQuery()
  .processInstanceId(pi.getId()).eventType("message").singleResult();

runtimeService.messageEventReceived(subscription.getEventName(), subscription.getExecutionId());
```

:::note
A message cannot be correlated to a parallel multi-instance receive task, because the subscription cannot be identified unambiguously.
:::

A receive task **without** a message reference waits until you signal its execution:

```xml
<receiveTask id="waitForPayment" name="Wait for payment" />
```

```java
ProcessInstance pi = runtimeService.startProcessInstanceByKey("receiveTask");
Execution execution = runtimeService.createExecutionQuery()
  .processInstanceId(pi.getId()).activityId("waitForPayment").singleResult();

runtimeService.signal(execution.getId());
```

## Operaton extensions

| Type | Extensions |
|---|---|
| Attributes | [`operaton:asyncBefore`](../custom-extensions/extension-attributes.md#asyncbefore), [`operaton:asyncAfter`](../custom-extensions/extension-attributes.md#asyncafter), [`operaton:exclusive`](../custom-extensions/extension-attributes.md#exclusive), [`operaton:jobPriority`](../custom-extensions/extension-attributes.md#jobpriority) |
| Extension elements | [`operaton:failedJobRetryTimeCycle`](../custom-extensions/extension-elements.md#failedjobretrytimecycle), [`operaton:inputOutput`](../custom-extensions/extension-elements.md#inputoutput) |
| Constraints | `operaton:exclusive` is only evaluated if `operaton:asyncBefore` or `operaton:asyncAfter` is `true`. |

## Tips and pitfalls

- **The message must arrive after the process waits.** A message that is correlated before the token reaches the receive task finds no subscription: the correlation fails and the message is not stored.
- **Correlate precisely.** Use the business key or correlation variables so that the message reaches the right process instance.
- **Model what happens if nothing arrives.** Attach a [timer boundary event](../events/timer-events.md), for example for a payment reminder after 7 days.
- **Avoid parallel multi-instance receive tasks** if you correlate by message; see the note above.

## Related

- [Message Events](../events/message-events.md): defining messages and the correlation API
- [Send Task](./send-task.md): the sending counterpart
- [Event-based Gateway](../gateways/event-based-gateway.md): wait for the first of several events
