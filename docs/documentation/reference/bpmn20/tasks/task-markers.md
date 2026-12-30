---

title: 'Task Markers'
sidebar_position: 80
description: "Markers at the bottom of an activity: multi-instance for repetition, loop, and compensation for undoing work."

---

A **marker** is a small symbol at the bottom centre of an activity that changes how the activity is executed. Markers can be combined with every task type.

| Marker | Symbol | Meaning | Engine support |
|---|---|---|---|
| [Multi-instance, parallel](#multiple-instance) | three vertical lines | Run the activity once per item, all at the same time | Yes |
| [Multi-instance, sequential](#multiple-instance) | three horizontal lines | Run the activity once per item, one after the other | Yes |
| [Loop](#loops) | circular arrow | Repeat the activity while a condition holds | No; model the loop with a gateway |
| [Compensation](#compensation) | two triangles pointing left (rewind) | The activity undoes another activity | Yes |

## Example

<div data-bpmn-diagram="./bpmn/order-task-markers"></div>

An order has several items. *"Pick item"* is a parallel multi-instance task: the warehouse team gets one task per item, all at once. *"Request carrier quote"* is a sequential multi-instance task: the shop asks one carrier after the other.

## Multiple Instance

A **multi-instance** activity runs once for each item of a collection, like a `for each` loop in programming. The instances run in parallel or one after the other (sequentially).

### When to use it

- The same step is needed for each item of a list whose length is only known at runtime: each order item, each approver, each supplier.
- Use **parallel** when the instances are independent; use **sequential** when the order matters or only one may be active at a time.

These activities can be multi-instance: service task, send task, user task, business rule task, script task, receive task, manual task, (embedded) subprocess, call activity and transaction subprocess. A gateway or an event cannot. To repeat several steps together, put them in a multi-instance [embedded subprocess](../subprocesses/embedded-subprocess.md).

### How the engine executes it

1. The token arrives. The engine calculates the number of instances **once**, from `loopCardinality` or from the size of the collection.
2. If the number is 0, the activity is skipped. If it is negative, the engine throws an exception.
3. Parallel: the engine creates all instances at once. Sequential: it creates the first instance, and the next one each time an instance completes.
4. Each time an instance completes, the engine evaluates the `completionCondition`, if there is one. If it is `true`, the remaining instances are cancelled and the activity ends.
5. Otherwise the activity ends when all instances are finished. One token leaves it.

The engine sets these variables on the multi-instance activity. Read them with `execution.getVariable(x)`:

| Variable | Content |
|---|---|
| `nrOfInstances` | The total number of instances |
| `nrOfActiveInstances` | The number of instances that are not finished yet. Always 1 for a sequential multi-instance |
| `nrOfCompletedInstances` | The number of completed instances |
| `loopCounter` | The index of the instance in the `for each` loop. Local to each instance: not visible to the other instances and not stored on the process instance |

### XML

Add a `multiInstanceLoopCharacteristics` child element to the activity. `isSequential` selects sequential or parallel execution.

```xml
<multiInstanceLoopCharacteristics isSequential="false|true">
 ...
</multiInstanceLoopCharacteristics>
```

**A fixed number.** `loopCardinality` takes a number or an expression that resolves to a positive number:

```xml
<multiInstanceLoopCharacteristics isSequential="false|true">
  <loopCardinality>5</loopCardinality>
</multiInstanceLoopCharacteristics>
```

```xml
<multiInstanceLoopCharacteristics isSequential="false|true">
  <loopCardinality>${nrOfOrders-nrOfCancellations}</loopCardinality>
</multiInstanceLoopCharacteristics>
```

**A collection, BPMN style.** `loopDataInputRef` names a process variable that holds a collection. One instance is created per item. The optional `inputDataItem` names the variable that receives the item of each instance:

```xml
<userTask id="pickItem" name="Pick item ${loopCounter}" operaton:assignee="${assignee}">
  <multiInstanceLoopCharacteristics isSequential="false">
    <loopDataInputRef>assigneeList</loopDataInputRef>
    <inputDataItem name="assignee" />
  </multiInstanceLoopCharacteristics>
</userTask>
```

If `assigneeList` contains `[kermit, gonzo, fozzie]`, three user tasks are created in parallel. Each instance has its own variable `assignee` with one value of the collection, used here to assign the task.

**A collection, Operaton style.** The BPMN elements have names that are hard to remember, and the BPMN schema does not allow expressions in them. The attributes `operaton:collection` and `operaton:elementVariable` are shorter and accept an expression:

```xml
<userTask id="pickItem" name="Pick item" operaton:assignee="${assignee}">
  <multiInstanceLoopCharacteristics isSequential="true"
     operaton:collection="${myService.resolveUsersForTask()}" operaton:elementVariable="assignee" >
  </multiInstanceLoopCharacteristics>
</userTask>
```

**Ending early.** A `completionCondition` is evaluated every time an instance ends. When it is `true`, all remaining instances are destroyed and the process continues:

```xml
<userTask id="pickItem" name="Pick item" operaton:assignee="${assignee}">
  <multiInstanceLoopCharacteristics isSequential="false"
     operaton:collection="assigneeList" operaton:elementVariable="assignee" >
    <completionCondition>${nrOfCompletedInstances/nrOfInstances >= 0.6 }</completionCondition>
  </multiInstanceLoopCharacteristics>
</userTask>
```

Here one instance is created per element of `assigneeList`. When 60% of the tasks are completed, the other tasks are deleted and the process continues.

### Operaton Extensions

| Type | Extensions |
|---|---|
| Attributes | [`operaton:collection`](../custom-extensions/extension-attributes.md#collection), [`operaton:elementVariable`](../custom-extensions/extension-attributes.md#elementvariable), [`operaton:asyncBefore`](../custom-extensions/extension-attributes.md#asyncbefore), [`operaton:asyncAfter`](../custom-extensions/extension-attributes.md#asyncafter), [`operaton:exclusive`](../custom-extensions/extension-attributes.md#exclusive), [`operaton:jobPriority`](../custom-extensions/extension-attributes.md#jobpriority) |
| Extension elements | – |
| Constraints | `operaton:exclusive` is only evaluated if `operaton:asyncBefore` or `operaton:asyncAfter` is `true`. |

### Boundary Events and Multi-Instance

A multi-instance activity is a regular activity, so it can have boundary events. When an interrupting boundary event fires, **all** instances that are still active are destroyed.

<div data-bpmn-diagram="./bpmn/multiple-instance-boundary"></div>

Here all instances of the subprocess are destroyed when the timer fires, no matter how many instances exist or which inner activities are not completed yet.

### JSON Collections with Multi-Instance Collections

A JSON array created with [Operaton Spin](../../spin/index.md) can be the collection of a multi-instance activity. This JavaScript, for example in a [script task](./script-task.md), initializes the variable `collection`:

```javascript
var collection = S('{ "collection" : ["System 1", "System 3"] }');
execution.setVariable("collection", collection);
```

Use it in `operaton:collection`:

```xml
<multiInstanceLoopCharacteristics
  operaton:collection="${collection.prop('collection').elements()}"
  operaton:elementVariable="collectionElem" />
```

Spin's `.prop()` and `.elements()` return the JSON array. Each instance gets its item in the variable named by `operaton:elementVariable`. Call `.value()` on that variable to get the plain value.

## Loop {#loops}

The **loop** marker (`standardLoopCharacteristics`) repeats an activity while a condition holds. The engine does **not** support it.

Model the loop explicitly instead, with an [exclusive gateway](../gateways/exclusive-gateway.md) and a sequence flow that leads back:

<div data-bpmn-diagram="./bpmn/loop-alternative"></div>

If the number of repetitions is known when the activity starts, use a sequential multi-instance. Its completion condition can also end the repetition early.

## Compensation

An activity with the **compensation** marker is a **compensation handler**: it undoes the effect of another activity, for example *"Refund payment"* for *"Charge credit card"*. It is not part of the normal flow and only runs when a compensation event is thrown.

<div data-bpmn-diagram="./bpmn/compensation-marker"></div>

*"Cancel hotel reservation"* carries the compensation marker. It undoes *"Book hotel"*.

Rules:

- A compensation handler has no incoming and no outgoing sequence flows.
- It is connected to a [compensation boundary event](../events/cancel-and-compensation-events.md#compensation-boundary-event) on the activity it undoes, with a directed association.

Set `isForCompensation` to `true`:

```xml
<serviceTask id="refundPayment" name="Refund payment" isForCompensation="true" operaton:class="..." />
```

## Tips and pitfalls

- **Multi-instance or loop?** Multi-instance fits when the number of repetitions is known when the activity starts. For *"repeat until done"*, model a loop with a gateway.
- **The collection is read once.** Items added to the collection after the activity has started do not create more instances.
- **Be careful with shared variables in parallel instances.** Every instance that writes the same process variable overwrites the others; this includes [`operaton:resultVariable`](../custom-extensions/extension-attributes.md#resultvariable). Collect results in local variables or in the element itself.
- **An empty collection skips the activity.** The process continues without creating an instance.
- **Many parallel instances cost.** Thousands of instances in one transaction are slow. See [asynchronous continuations of multi-instance activities](../../../user-guide/process-engine/transactions-in-processes.md#asynchronous-continuations-of-multi-instance-activities).

## Related

- [Embedded Subprocess](../subprocesses/embedded-subprocess.md): repeat several steps as one multi-instance
- [Cancel and Compensation Events](../events/cancel-and-compensation-events.md): throw and catch compensation
- [Transaction Subprocess](../subprocesses/transaction-subprocess.md): compensation when a transaction is cancelled
- [Tasks](./index.md): the task types that markers combine with
