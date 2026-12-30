---

title: 'Conditional and Default Sequence Flows'
sidebar_position: 20
description: "Connect the elements of a process and control, with conditions and a default flow, which paths are taken."

---

A **sequence flow** is the arrow that connects two elements of a process and defines the order in which they are executed. A **conditional** sequence flow is only taken if its condition is true. A **default** sequence flow is taken if no other flow is.

## When to use it

- Every two consecutive elements of a process are connected by a sequence flow.
- Put conditions on the outgoing flows of an [exclusive](./exclusive-gateway.md) or [inclusive gateway](./inclusive-gateway.md) to model a decision.
- Mark one outgoing flow as the default flow so that the process can always continue.

An activity can have conditional and default flows itself, without a gateway. This is compact, but a gateway shows the decision more clearly. Prefer a gateway unless the diagram must stay small.

## Example

<div data-bpmn-diagram="./bpmn/order-sequence-flow"></div>

`Check order` has two outgoing sequence flows and no gateway. The flow with the small diamond is conditional: orders over 1000 go through a fraud check first. The flow with the slash is the default flow: all other orders go straight to payment.

## How the engine executes it

A **token** marks the position at which a process instance currently is. When an activity or event completes, the engine decides which outgoing sequence flows the token takes:

1. Every outgoing flow **without** a condition is taken.
2. Every outgoing flow **with** a condition is taken if the condition evaluates to `true`.
3. If more than one flow is taken, the engine creates one token per flow, and the paths run in parallel. **Two outgoing sequence flows without conditions create two parallel paths**, like a [parallel gateway](./parallel-gateway.md).
4. If no flow is taken, the token takes the default flow.
5. If no flow is taken and there is no default flow, the engine throws an exception.

An element without any outgoing sequence flow ends its path of execution.

Gateways replace these rules with their own. The exclusive gateway takes only the first flow whose condition is `true`, the inclusive gateway behaves as described above and also merges, the parallel gateway ignores conditions, and the event-based gateway does not take its outgoing flows at all.

## Conditional Sequence Flow

A conditional sequence flow is a sequence flow with a `conditionExpression` child element.

```xml
<sequenceFlow id="flowHighAmount" name="amount over 1000" sourceRef="checkOrder" targetRef="runFraudCheck">
  <conditionExpression xsi:type="tFormalExpression">
    <![CDATA[${amount > 1000}]]>
  </conditionExpression>
</sequenceFlow>
```

Only the type `tFormalExpression` is supported. If you omit `xsi:type`, the engine assumes this type.

The condition is a UEL expression or a script. It must resolve to a boolean value, otherwise the engine throws an exception when it evaluates the condition.

An expression can read process variables, including properties of objects through their getters:

```xml
<conditionExpression xsi:type="tFormalExpression">
  <![CDATA[${order.price > 100 && order.price < 250}]]>
</conditionExpression>
```

It can call a method that returns a boolean:

```xml
<conditionExpression xsi:type="tFormalExpression">
  <![CDATA[${order.isStandardOrder()}]]>
</conditionExpression>
```

With the `language` attribute, the condition is a script. This Groovy script checks the process variable `status`:

```xml
<conditionExpression xsi:type="tFormalExpression" language="groovy">
  <![CDATA[status == 'complete']]>
</conditionExpression>
```

As for a script task, the script can be loaded from an external resource. See [script source](../../../user-guide/process-engine/scripting.md#script-source).

```xml
<conditionExpression xsi:type="tFormalExpression" language="groovy"
  operaton:resource="org/operaton/bpm/example/condition.groovy" />
```

## Default Sequence Flow

Activities, exclusive gateways and inclusive gateways can have a default sequence flow. It is taken **only if** none of the other outgoing flows is taken. A condition on a default sequence flow is ignored.

The default flow is set with the `default` attribute of the element that the flow leaves. In the diagram it carries a slash at its start.

```xml
<serviceTask id="checkOrder" name="Check order" default="flowOtherwise" />

<sequenceFlow id="flowHighAmount" name="amount over 1000" sourceRef="checkOrder" targetRef="runFraudCheck">
  <conditionExpression xsi:type="tFormalExpression">${amount > 1000}</conditionExpression>
</sequenceFlow>

<sequenceFlow id="flowOtherwise" name="otherwise" sourceRef="checkOrder" targetRef="chargeCreditCard" />
```

The [exclusive gateway](./exclusive-gateway.md#xml) page shows the same with a gateway.

## Operaton extensions

### Sequence flow

| Type | Extensions |
|---|---|
| Attributes | – |
| Extension elements | [`operaton:executionListener`](../custom-extensions/extension-elements.md#executionlistener) |
| Constraints | – |

### Condition expression {#extensions-for-conditionexpression}

| Type | Extensions |
|---|---|
| Attributes | [`operaton:resource`](../custom-extensions/extension-attributes.md#resource) |
| Extension elements | – |
| Constraints | – |

## Tips and pitfalls

- **Two plain arrows out of a task mean "both".** Readers often expect "either/or". For a choice, add conditions or, better, an exclusive gateway.
- **Give every set of conditional flows a default flow.** Without one, the process instance stops with an exception when no condition is `true`.
- **Label conditional flows in business language.** The `name` is what people read, the `conditionExpression` is what the engine evaluates.
- **Check that the variables exist.** A condition that reads an unknown variable or does not return a boolean fails with an exception.
- **Wrap conditions in `CDATA`** or escape `<` and `&`, otherwise the XML is invalid.

## Related

- [Exclusive Gateway](./exclusive-gateway.md) and [Inclusive Gateway](./inclusive-gateway.md): decisions with conditional flows
- [Expression Language](../../../user-guide/process-engine/expression-language.md#conditions): what you can use in a condition
- [Scripting](../../../user-guide/process-engine/scripting.md): scripts as conditions
