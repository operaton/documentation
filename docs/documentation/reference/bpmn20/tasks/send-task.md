---

title: 'Send Task'
sidebar_position: 20
description: "Send a message to a participant outside the process."

---

![Send task symbol](../../../../assets/documentation/reference/bpmn20/send_task.svg)

A **send task** sends a message to somebody or something outside the process, such as a customer or another system.

## When to use it

- The purpose of the step is to send something: an order confirmation, an invoice, a request to a partner.
- You want the diagram to show the communication, not only *"some service call"*.

A [message intermediate throwing event](../events/message-events.md#message-intermediate-throwing-event) expresses the same and is executed the same way. If the step does more than send, use a [service task](./service-task.md).

## Example

<div data-bpmn-diagram="./bpmn/order-send-task"></div>

After the credit card is charged, the shop sends an order confirmation to the customer by e-mail. The process does not wait for an answer and continues with packing.

## How the engine executes it

A send task behaves exactly like a [service task](./service-task.md). The engine does not send anything by itself: you provide the implementation that sends the message, as Java code, an expression, a connector or an [external task](./service-task.md#external-tasks).

With Java code, the engine calls the implementation synchronously and continues when it returns. If it throws an exception, the transaction rolls back and the process instance returns to its last wait state.

## XML

```xml
<sendTask id="sendConfirmation" name="Send order confirmation"
          operaton:class="org.example.shop.SendConfirmationDelegate" />
```

To deliver a message to another process in the same engine, correlate it in the delegate:

```java
public class SendConfirmationDelegate implements JavaDelegate {
  public void execute(DelegateExecution execution) {
    execution.getProcessEngineServices().getRuntimeService()
      .createMessageCorrelation("orderConfirmedMessage")
      .processInstanceBusinessKey(execution.getProcessBusinessKey())
      .correlate();
  }
}
```

## Operaton extensions

| Type | Extensions |
|---|---|
| Attributes | [`operaton:asyncBefore`](../custom-extensions/extension-attributes.md#asyncbefore), [`operaton:asyncAfter`](../custom-extensions/extension-attributes.md#asyncafter), [`operaton:class`](../custom-extensions/extension-attributes.md#class), [`operaton:delegateExpression`](../custom-extensions/extension-attributes.md#delegateexpression), [`operaton:exclusive`](../custom-extensions/extension-attributes.md#exclusive), [`operaton:expression`](../custom-extensions/extension-attributes.md#expression), [`operaton:jobPriority`](../custom-extensions/extension-attributes.md#jobpriority), [`operaton:resultVariable`](../custom-extensions/extension-attributes.md#resultvariable), [`operaton:topic`](../custom-extensions/extension-attributes.md#topic), [`operaton:type`](../custom-extensions/extension-attributes.md#type), [`operaton:taskPriority`](../custom-extensions/extension-attributes.md#taskpriority) |
| Extension elements | [`operaton:failedJobRetryTimeCycle`](../custom-extensions/extension-elements.md#failedjobretrytimecycle), [`operaton:field`](../custom-extensions/extension-elements.md#field), [`operaton:connector`](../custom-extensions/extension-elements.md#connector), [`operaton:inputOutput`](../custom-extensions/extension-elements.md#inputoutput) |
| Constraints | One of the attributes `operaton:class`, `operaton:delegateExpression`, `operaton:type` or `operaton:expression` is mandatory.<br/>`operaton:resultVariable` can only be used in combination with `operaton:expression`.<br/>`operaton:exclusive` is only evaluated if `operaton:asyncBefore` or `operaton:asyncAfter` is `true`.<br/>`operaton:topic` can only be used when `operaton:type` is `external`.<br/>`operaton:taskPriority` can only be used when `operaton:type` is `external`. |

## Tips and pitfalls

- **A send task needs an implementation.** A message reference alone does nothing; without an implementation the engine rejects the deployment.
- **Sending does not wait.** To wait for the reply, add a [receive task](./receive-task.md) or a message catching event behind it.
- **Make sending repeatable.** If a later step in the same transaction fails, the transaction rolls back and the send task runs again on retry. Set `operaton:asyncAfter` to commit after sending, or make the receiver tolerate duplicates.

## Related

- [Service Task](./service-task.md): all implementation options in detail
- [Message Events](../events/message-events.md): messages, correlation and throwing events
- [Receive Task](./receive-task.md): wait for a message
