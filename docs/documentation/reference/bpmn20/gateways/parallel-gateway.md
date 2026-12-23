---

title: 'Parallel Gateway'
sidebar_position: 30
description: "Split the process into paths that all run at the same time, and wait for all of them to finish."

---

![Parallel gateway symbol](../../../../assets/documentation/reference/bpmn20/and_gateway.svg)

A **parallel gateway** (AND gateway) splits the process into paths that **all** run at the same time, or waits until all incoming paths have arrived.

## When to use it

- Several things must happen and their order does not matter: pack the parcel while accounting creates the invoice.
- The process may only continue when all of these parallel paths are finished.

If only some of the paths apply, use an [inclusive gateway](./inclusive-gateway.md). If exactly one path applies, use an [exclusive gateway](./exclusive-gateway.md). To repeat the same activity for every item of a list, use a [multi-instance activity](../tasks/task-markers.md#multiple-instance).

## Example

<div data-bpmn-diagram="./bpmn/order-parallel-gateway"></div>

Once the order is paid, the warehouse packs the parcel and accounting creates the invoice. Neither waits for the other. The second gateway waits for both, then the parcel is shipped with the invoice.

## How the engine executes it

A **token** marks the position at which a process instance currently is. The engine represents every parallel token as a concurrent execution.

**Splitting** (fork): one token leaves on **every** outgoing sequence flow. The gateway does not evaluate conditions. Conditions on its outgoing sequence flows are ignored.

**Merging** (join): a token that arrives waits at the gateway. When the number of waiting tokens equals the number of incoming sequence flows, the gateway triggers and the process continues.

:::note[Limitation]
The join counts tokens, not flows. It triggers as soon as the number of arrived tokens equals the number of incoming sequence flows. It is not required that a token arrives on *every* incoming flow.
:::

A gateway with several incoming **and** several outgoing flows first joins, then forks.

"In parallel" describes the process logic: no path waits for another. It does not mean that the engine runs the paths in several threads. See [Transactions in Processes](../../../user-guide/process-engine/transactions-in-processes.md) for how to control that with asynchronous continuations.

## XML

The gateway is one element. The connected sequence flows determine whether it forks, joins or both.

```xml
<parallelGateway id="fork" />
<sequenceFlow id="flowToPack" sourceRef="fork" targetRef="packParcel" />
<sequenceFlow id="flowToInvoice" sourceRef="fork" targetRef="createInvoice" />

<userTask id="packParcel" name="Pack parcel" />
<sequenceFlow id="flowPacked" sourceRef="packParcel" targetRef="join" />

<userTask id="createInvoice" name="Create invoice" />
<sequenceFlow id="flowInvoiced" sourceRef="createInvoice" targetRef="join" />

<parallelGateway id="join" />
<sequenceFlow id="flowToShip" sourceRef="join" targetRef="shipParcel" />

<userTask id="shipParcel" name="Ship parcel" />
```

After the instance passes the fork, two tasks exist:

```java
ProcessInstance pi = runtimeService.startProcessInstanceByKey("order");

List<Task> tasks = taskService.createTaskQuery()
    .processInstanceId(pi.getId())
    .orderByTaskName()
    .asc()
    .list();

assertEquals(2, tasks.size());
assertEquals("Create invoice", tasks.get(0).getName());
assertEquals("Pack parcel", tasks.get(1).getName());
```

When both tasks are completed, the join triggers. It has one outgoing sequence flow, so one token continues and only `Ship parcel` is active.

## Unbalanced gateways

Parallel gateways do not have to be balanced: a fork does not need a join with the same number of flows. Each gateway waits for a token per incoming sequence flow and creates a token per outgoing sequence flow, independent of other elements in the model. The following process is valid BPMN 2.0:

<div data-bpmn-diagram="./bpmn/parallel-gateway-unbalanced"></div>

## Operaton extensions

| Type | Extensions |
|---|---|
| Attributes | [`operaton:asyncBefore`](../custom-extensions/extension-attributes.md#asyncbefore), [`operaton:asyncAfter`](../custom-extensions/extension-attributes.md#asyncafter), [`operaton:exclusive`](../custom-extensions/extension-attributes.md#exclusive), [`operaton:jobPriority`](../custom-extensions/extension-attributes.md#jobpriority) |
| Extension elements | [`operaton:failedJobRetryTimeCycle`](../custom-extensions/extension-elements.md#failedjobretrytimecycle), [`operaton:executionListener`](../custom-extensions/extension-elements.md#executionlistener) |
| Constraints | `operaton:exclusive` is only evaluated if `operaton:asyncBefore` or `operaton:asyncAfter` is `true`. |

## Tips and pitfalls

- **Do not join paths that were split by an exclusive gateway.** Only one token arrives, the join waits for the others, and the process instance is stuck.
- **Do not put conditions on the outgoing flows.** The engine ignores them, and readers of the diagram are misled.
- **Do not send a second token down one path while another path is still open.** Because the join counts tokens, two tokens from the same flow trigger a join with two incoming flows.
- **Use one gateway for one purpose.** A separate join and fork are easier to read than one gateway that does both.

## Related

- [Inclusive Gateway](./inclusive-gateway.md): parallel paths that depend on conditions
- [Sequence Flow](./sequence-flow.md): an activity with several outgoing flows also forks
- [Transactions in Processes](../../../user-guide/process-engine/transactions-in-processes.md): asynchronous continuations and parallel paths
