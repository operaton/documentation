---

title: 'Exclusive Gateway (XOR)'
sidebar_position: 10
description: "Route the process down exactly one of several paths, based on data."

---

![Exclusive gateway symbol](../../../../assets/documentation/reference/bpmn20/xor_gateway.svg)

An **exclusive gateway** (XOR gateway) is a decision point: of all outgoing paths, the process continues on **exactly one**.

## When to use it

- The process must choose one path out of several, based on data that is already known: *"Are the items available?"*
- Several alternative paths come back together and you want to show the merge explicitly.

If more than one path may be taken at once, use an [inclusive gateway](./inclusive-gateway.md). If all paths are always taken, use a [parallel gateway](./parallel-gateway.md). If the choice depends on which event happens first, use an [event-based gateway](./event-based-gateway.md).

## Example

<div data-bpmn-diagram="./bpmn/order-exclusive-gateway"></div>

After the stock check, the order takes one of three paths. If the items are in stock, they are reserved. If not, but they can be reordered, they are ordered from the supplier. In every other case the order is rejected. The path marked with a slash is the **default flow**.

## How the engine executes it

**Splitting** (one incoming, several outgoing sequence flows):

1. A token arrives at the gateway.
2. The engine evaluates the conditions of the outgoing sequence flows in the order in which the flows are defined in the XML.
3. The token leaves on the **first** flow whose condition is `true`. The remaining conditions are not evaluated. A flow without a condition counts as `true`.
4. If no condition is `true`, the token takes the default flow.
5. If no condition is `true` and there is no default flow, the engine throws an exception.

**Merging** (several incoming sequence flows): the gateway does not wait. Every token that arrives passes through immediately.

## XML

The gateway itself is one element. The decision logic lives in the conditions of the outgoing sequence flows. The optional default flow is an attribute of the gateway.

```xml
<exclusiveGateway id="itemsAvailable" name="Items available?" default="flowOtherwise" />

<sequenceFlow id="flowInStock" name="in stock" sourceRef="itemsAvailable" targetRef="reserveItems">
  <conditionExpression xsi:type="tFormalExpression">${stock >= quantity}</conditionExpression>
</sequenceFlow>

<sequenceFlow id="flowReorder" name="can be reordered" sourceRef="itemsAvailable" targetRef="orderFromSupplier">
  <conditionExpression xsi:type="tFormalExpression">${reorderable}</conditionExpression>
</sequenceFlow>

<sequenceFlow id="flowOtherwise" name="otherwise" sourceRef="itemsAvailable" targetRef="rejectOrder" />
```

The `name` of a sequence flow is the label people read in the diagram. The `conditionExpression` is what the engine evaluates. They do not have to match. See [Sequence Flow](./sequence-flow.md) for the ways to write a condition.

## Operaton extensions

| Type | Extensions |
|---|---|
| Attributes | [`operaton:asyncBefore`](../custom-extensions/extension-attributes.md#asyncbefore), [`operaton:asyncAfter`](../custom-extensions/extension-attributes.md#asyncafter), [`operaton:exclusive`](../custom-extensions/extension-attributes.md#exclusive), [`operaton:jobPriority`](../custom-extensions/extension-attributes.md#jobpriority) |
| Extension elements | [`operaton:failedJobRetryTimeCycle`](../custom-extensions/extension-elements.md#failedjobretrytimecycle), [`operaton:executionListener`](../custom-extensions/extension-elements.md#executionlistener) |
| Constraints | `operaton:exclusive` is only evaluated if `operaton:asyncBefore` or `operaton:asyncAfter` is `true`. |

## Tips and pitfalls

- **Always model a default flow.** Without one, unexpected data stops the process instance with an exception at the gateway.
- **Make conditions mutually exclusive.** If two conditions are `true`, the order of the flows in the XML decides, and that order is not visible in the diagram.
- **Label the gateway with a question and the flows with the answers.** *"Items available?"* with *"in stock"* and *"otherwise"* reads faster than expressions.
- **The gateway does not decide anything itself.** It only routes on existing data. Put the work that produces the data (a check, a calculation, a [business rule task](../tasks/business-rule-task.md)) in front of it.
- **Draw the X.** A gateway without a marker is also an exclusive gateway, but the X leaves no doubt.

## Related

- [Sequence Flow](./sequence-flow.md): conditional and default flows
- [Inclusive Gateway](./inclusive-gateway.md): one or more paths
- [Event-based Gateway](./event-based-gateway.md): a choice made by events instead of data
