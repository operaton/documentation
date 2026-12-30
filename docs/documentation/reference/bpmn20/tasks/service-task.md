---

title: 'Service Task'
sidebar_position: 10
description: "Let software do a step of the process: Java code, an expression, a connector or an external worker."

---

![Service task symbol](../../../../assets/documentation/reference/bpmn20/service_task.svg)

A **service task** is a step that software performs without human involvement.

## When to use it

- A system does the work: call an API, write to a database, charge a credit card.
- The logic lives in your application (Java code) or in a separate worker process (external task).

If a person does the work, use a [user task](./user-task.md). To evaluate a DMN decision, use a [business rule task](./business-rule-task.md). For a few lines of script, use a [script task](./script-task.md). If the purpose of the step is to send a message, a [send task](./send-task.md) says so in the diagram.

## Example

<div data-bpmn-diagram="./bpmn/order-service-task"></div>

The web shop checks the stock and charges the credit card automatically. Both steps are service tasks. A person then packs the parcel in a user task.

## How the engine executes it

The implementation you choose decides how the task runs:

| Implementation | Attribute | Execution |
|---|---|---|
| Java class | `operaton:class` | Synchronous, in the engine's thread and transaction |
| Delegate expression | `operaton:delegateExpression` | Synchronous |
| Method or value expression | `operaton:expression` | Synchronous |
| Connector | `operaton:connector` extension element | Synchronous |
| External task | `operaton:type="external"` | Asynchronous: the process waits until a worker completes the task |

**Synchronous** means: when the token (the marker for the current position of the process instance) arrives, the engine calls the code and continues when the code returns. If the code throws an exception, the transaction rolls back and the process instance returns to its last wait state. Throw a `BpmnError` instead to trigger an [error boundary event](../events/error-events.md#error-boundary-event).

A service task must have an implementation. Without one, the engine rejects the deployment.

## XML

```xml
<serviceTask id="chargeCreditCard" name="Charge credit card"
             operaton:class="org.example.shop.ChargeCreditCardDelegate" />
```

## Calling Java Code

There are four ways to invoke Java logic:

- a class that implements `JavaDelegate` or `ActivityBehavior`
- an expression that resolves to a delegation object
- a method expression
- a value expression

**Class.** `operaton:class` takes the fully qualified class name. See [Java Delegate](../../../user-guide/process-engine/delegation-code.md#java-delegate) for how to implement it.

```xml
<serviceTask id="chargeCreditCard" name="Charge credit card"
             operaton:class="org.example.shop.ChargeCreditCardDelegate" />
```

**Delegate expression.** The expression resolves to an object, for example a Spring or CDI bean. The object must follow the same rules as an object created through `operaton:class`.

```xml
<serviceTask id="chargeCreditCard" name="Charge credit card"
             operaton:delegateExpression="${chargeCreditCardDelegate}" />
```

**Method or value expression.** The expression calls a method or resolves to a value. See [expression language as delegation code](../../../user-guide/process-engine/expression-language.md#delegation-code).

```xml
<serviceTask id="chargeCreditCard" name="Charge credit card"
             operaton:expression="${paymentService.charge(orderId, amount)}" />
```

**Connector.** The `operaton:connector` extension element calls REST or SOAP APIs directly from the process. See [Connectors](../../../user-guide/process-engine/connectors.md#use-connectors).

### Generic Java Delegates and Field Injection

You can write a generic delegate class and configure it per service task in the BPMN XML. See [Field Injection](../../../user-guide/process-engine/delegation-code.md#field-injection).

### Service Task Results

A service task that uses `operaton:expression` can store the return value in a process variable. Set `operaton:resultVariable` to the variable name (a literal value). An existing variable of that name is overwritten. Without a result variable the return value is ignored.

```xml
<serviceTask id="checkStock" name="Check stock"
             operaton:expression="#{warehouseService.getStock(orderId)}"
             operaton:resultVariable="stock" />
```

Here the return value of `getStock()` is stored in the process variable `stock` when the service call completes.

:::warning[Result variables and multi-instance]
In a multi-instance construct, for example a multi-instance subprocess, the result variable is overwritten every time an instance completes, which can look like random behavior. See [`operaton:resultVariable`](../custom-extensions/extension-attributes.md#resultvariable).
:::

## External Tasks

Java code is called by the engine, synchronously. An external task works the other way round: the engine offers a work item, and workers poll the engine for work, do it, and report the result. This decouples the implementation from the engine and crosses system and technology boundaries. See the [user guide on external tasks](../../../user-guide/process-engine/external-tasks.md) for the concept and the API.

Set `operaton:type` to `external` and name the topic that workers subscribe to with `operaton:topic`:

```xml
<serviceTask id="shipParcel" name="Ship parcel"
             operaton:type="external"
             operaton:topic="ShipmentProcessing" />
```

## Operaton extensions

| Type | Extensions |
|---|---|
| Attributes | [`operaton:asyncBefore`](../custom-extensions/extension-attributes.md#asyncbefore), [`operaton:asyncAfter`](../custom-extensions/extension-attributes.md#asyncafter), [`operaton:class`](../custom-extensions/extension-attributes.md#class), [`operaton:delegateExpression`](../custom-extensions/extension-attributes.md#delegateexpression), [`operaton:exclusive`](../custom-extensions/extension-attributes.md#exclusive), [`operaton:expression`](../custom-extensions/extension-attributes.md#expression), [`operaton:jobPriority`](../custom-extensions/extension-attributes.md#jobpriority), [`operaton:resultVariable`](../custom-extensions/extension-attributes.md#resultvariable), [`operaton:topic`](../custom-extensions/extension-attributes.md#topic), [`operaton:type`](../custom-extensions/extension-attributes.md#type), [`operaton:taskPriority`](../custom-extensions/extension-attributes.md#taskpriority) |
| Extension elements | [`operaton:errorEventDefinition`](../custom-extensions/extension-elements.md#erroreventdefinition), [`operaton:failedJobRetryTimeCycle`](../custom-extensions/extension-elements.md#failedjobretrytimecycle), [`operaton:field`](../custom-extensions/extension-elements.md#field), [`operaton:connector`](../custom-extensions/extension-elements.md#connector), [`operaton:inputOutput`](../custom-extensions/extension-elements.md#inputoutput) |
| Constraints | One of the attributes `operaton:class`, `operaton:delegateExpression`, `operaton:type` or `operaton:expression` is mandatory.<br/>`operaton:resultVariable` can only be used in combination with `operaton:expression`.<br/>`operaton:exclusive` is only evaluated if `operaton:asyncBefore` or `operaton:asyncAfter` is `true`.<br/>`operaton:topic` and `operaton:taskPriority` can only be used when `operaton:type` is `external`.<br/>`operaton:errorEventDefinition` can only be used as a child of `serviceTask` when `operaton:type` is `external`. |

## Tips and pitfalls

- **Name the task with verb and object.** *"Charge credit card"* tells readers what happens; *"Payment service"* does not.
- **Prefer external tasks for remote or slow systems.** The engine thread and the database transaction are not blocked while the worker runs, and the worker can be written in any language.
- **Set `operaton:asyncBefore` on calls with side effects.** It creates a save point in front of the task, so a failure retries only this task and becomes an incident when the retries are used up, instead of rolling back earlier steps.
- **Separate business errors from technical failures.** Throw a `BpmnError` for outcomes the process handles, such as *"card declined"*. Let exceptions through for failures that need a retry.
- **Result variables need an expression.** `operaton:resultVariable` together with `operaton:class` or `operaton:delegateExpression` is a deployment error; set variables in the delegate code instead.

## Related

- [Delegation Code](../../../user-guide/process-engine/delegation-code.md): Java delegates, field injection, throwing BPMN errors
- [External Tasks](../../../user-guide/process-engine/external-tasks.md): the worker pattern and its API
- [Send Task](./send-task.md) and [Business Rule Task](./business-rule-task.md): implemented in the same ways
- [Error Events](../events/error-events.md): handle business errors raised by a service task
