---

title: 'Conditional Events'
sidebar_position: 70
description: "React as soon as a condition on process variables becomes true."

---

![Conditional start event symbol](../../../../assets/documentation/reference/bpmn20/conditional_start_event.svg)
![Conditional intermediate catch event symbol](../../../../assets/documentation/reference/bpmn20/conditional_intermediate_catch_event.svg)
![Non-interrupting conditional event symbol](../../../../assets/documentation/reference/bpmn20/conditional_intermediate_non_interrupting_event.svg)

A **conditional event** is triggered when its condition becomes true. In Operaton the condition is an expression on process variables.

## When to use it

- The process must wait until data reaches a certain state: *"Wait until the items are in stock."*
- A running activity must be interrupted or accompanied when data changes: *"The order was cancelled while the parcel is being packed."*
- A process should start when a condition is met: *"Stock falls below 10 pieces."*

A conditional event watches data. If the decision can be made right away from data that is already there, use an [exclusive gateway](../gateways/exclusive-gateway.md). To wait for a point in time, use a [timer event](./timer-events.md). To wait for something another system tells you, use a [message event](./message-events.md).

## Example

<div data-bpmn-diagram="./bpmn/order-conditional-events"></div>

After the stock check, the order waits at the intermediate conditional event "Items in stock" until `${stock >= quantity}` is true. While the parcel is packed, the conditional boundary event watches the variable `cancelled`. When it becomes `true`, "Pack parcel" is interrupted and the items return to stock.

## Condition

Every conditional event needs a `condition` inside its `conditionalEventDefinition`:

```xml
<conditionalEventDefinition>
  <condition type="tFormalExpression">${stock >= quantity}</condition>
</conditionalEventDefinition>
```

The condition is an [expression](../../../user-guide/process-engine/expression-language.md) that can read the process variables. The engine evaluates it when the event becomes active and then every time a variable changes; see [Trigger conditional events](#trigger-conditional-events). A condition that refers to a variable that does not exist counts as not fulfilled.

By default every creation, update or deletion of any variable causes an evaluation. Two extension attributes restrict that. They can be combined:

- `operaton:variableName`: evaluate only when this variable changes.
- `operaton:variableEvents`: evaluate only for these kinds of change. Allowed values are `create`, `update` and `delete`, as a comma-separated list.

```xml
<conditionalEventDefinition operaton:variableName="stock"
                            operaton:variableEvents="create, update">
  <condition type="tFormalExpression">${stock >= quantity}</condition>
</conditionalEventDefinition>
```

This condition is only evaluated when the variable `stock` is created or updated. The attributes matter most on non-interrupting events, because these can trigger more than once.

## Conditional boundary event

A conditional boundary event observes an activity while it is active.

- **Interrupting** (the default): when the condition is fulfilled, the activity is cancelled and the process continues at the boundary event.
- **Non-interrupting** (`cancelActivity="false"`): the activity stays active, and an additional path of execution starts at the boundary event. The event can trigger again as long as the activity is active.

```xml
<boundaryEvent id="orderCancelled" attachedToRef="packParcel" cancelActivity="false">
  <conditionalEventDefinition>
    <condition type="tFormalExpression">${cancelled}</condition>
  </conditionalEventDefinition>
</boundaryEvent>
```

## Intermediate conditional catch event

An intermediate conditional event makes the process wait until the condition is true. When the token (the marker of where the process currently is) arrives, the engine evaluates the condition for the first time. If it is fulfilled, the token moves on immediately. If not, the token waits at the event until the condition is fulfilled.

```xml
<intermediateCatchEvent id="itemsInStock" name="Items in stock">
  <conditionalEventDefinition>
    <condition type="tFormalExpression">${stock >= quantity}</condition>
  </conditionalEventDefinition>
</intermediateCatchEvent>
```

## Conditional start event

A conditional start event starts a process instance when its condition is fulfilled. A process can have several conditional start events.

The engine does not watch data outside of process instances. You ask it to evaluate the start conditions through the `RuntimeService` and provide the variables:

```java
List<ProcessInstance> instances = runtimeService
    .createConditionEvaluation()
    .setVariable("stock", 8)
    .evaluateStartConditions();
// or
List<ProcessInstance> instances = runtimeService
    .createConditionEvaluation()
    .setVariables(variableMap)
    .evaluateStartConditions();
```

The engine evaluates the conditions with these variables and starts one process instance for each fulfilled condition. The variables are passed to the new process instances.

```xml
<startEvent id="stockLow" name="Stock low">
  <conditionalEventDefinition operaton:variableName="stock">
    <condition type="tFormalExpression">${stock < 10}</condition>
  </conditionalEventDefinition>
</startEvent>
```

The optional `operaton:variableName` names the variable on which the condition is evaluated exclusively.

Deployment rules:

- Each conditional start event of a process definition needs a different condition. The engine rejects a deployment in which two or more conditional start events have the same condition.
- When a new version of a process definition is deployed, the conditional subscriptions of the previous version are cancelled. This includes conditional start events that no longer exist in the new version.

## Conditional start event for event subprocess {#conditional-start-event-for-event-sub-process}

A conditional start event can start an [event subprocess](../subprocesses/event-subprocess.md). Like a boundary event it is interrupting by default, or non-interrupting with `isInterrupting="false"`. An event subprocess has exactly one start event.

```xml
<subProcess id="handleCancellation" triggeredByEvent="true">
  <startEvent id="orderCancelled">
    <conditionalEventDefinition>
      <condition type="tFormalExpression">${cancelled}</condition>
    </conditionalEventDefinition>
  </startEvent>
  <!-- ... -->
</subProcess>
```

## Trigger conditional events

A scope is the process instance or an activity that contains other activities, such as a subprocess. Conditions are evaluated at two occasions: when a scope starts, and when a variable changes.

### Triggering on scope instantiation

When a scope is instantiated, the engine evaluates the conditions of the conditional events that are available in this scope.

<div data-bpmn-diagram="./bpmn/event-conditional2" ></div>

When a process instance of this model starts, the condition of the event subprocess is evaluated before the none start event is executed. If it is fulfilled, the event subprocess triggers immediately and the none start event never executes. The same applies to activities with conditional boundary events and to intermediate conditional events.

### Triggering via variable API {#triggering-via-variable-api}

Conditional events are also evaluated when a process variable is created, updated or deleted.

### Set variable from outside

You can change variables from outside with the [variable API](../../../user-guide/process-engine/variables.md), for example on the process instance:

```java
// set variable on process instance
runtimeService.setVariable(processInstance.getId(), "cancelled", true);
```

This call triggers the evaluation of all applicable conditional events. [Top-down evaluation](#top-down-evaluation) and [Scoped evaluation](#scoped-evaluation) describe which events these are and in which order they are evaluated.

### Set variable from delegation code

[Delegation code](../../../user-guide/process-engine/delegation-code.md) inside the process instance can change variables too:

```java
public class CancelOrderDelegate implements JavaDelegate {
  @Override
  public void execute(DelegateExecution execution) throws Exception {
    execution.setVariable("cancelled", true);
  }
}
```

Such a change does not trigger conditional events immediately, so that the remaining code is not disturbed. The engine records the changes and dispatches them together at the end of the current phase of the activity instance lifecycle:

![Phases of an activity instance](../../../../assets/documentation/reference/bpmn20/events/activityInstanceState.png)

- `Starting`: input mappings and execution start listeners are called.
- `Execute`: the activity does its work.
- `Ending`: output mappings and execution end listeners are called.

If a start execution listener sets a variable, conditional events are triggered only after *all* start listeners have run and the activity instance is ready to enter the `Execute` phase.

### Top-down evaluation

A variable change is evaluated from the top down. The engine starts with the conditional events of the scope in which the variable was changed and then descends step by step into the instances of nested scopes, such as embedded subprocesses. It stops when a triggered conditional event interrupts the current scope instance, which cancels all its children, or when there are no deeper scopes.

<div data-bpmn-diagram="./bpmn/conditionalEventScopesHighestFirst" ></div>

If a variable is set on the subprocess instance, the conditional boundary event of the subprocess is evaluated first. If its condition is fulfilled, the subprocess is interrupted. Otherwise the conditional boundary event of `UserTask B` is evaluated and triggers if its condition is fulfilled.

### Scoped evaluation

A variable change can only trigger the conditional events to which the variable is *visible*. Only events that listen in the scope instance where the variable changed, or in its children, are evaluated. Unrelated scope instances are not affected.

<div data-bpmn-diagram="./bpmn/conditionalEventScopes" ></div>

When `UserTask A` and `UserTask B` are active, the [activity instance](../../../user-guide/process-engine/process-engine-concepts.md#activity-instances) hierarchy is:

    ProcessInstance
       UserTask A
       SubProcess
         UserTask B

If a variable is set on the `SubProcess` instance, only the conditional boundary event of `UserTask B` is evaluated. The boundary event of `UserTask A` cannot trigger, because the variable is not visible in its context. See [variable scopes and variable visibility](../../../user-guide/process-engine/variables.md#variable-scopes-and-variable-visibility) for the general concept.

## Operaton extensions

| Type | Extensions |
|---|---|
| Attributes | [`operaton:variableName`](../custom-extensions/extension-attributes.md#variablename), [`operaton:variableEvents`](../custom-extensions/extension-attributes.md#variableevents) |
| Extension elements | – |
| Constraints | – |

## Tips and pitfalls

- **Nothing happens without a variable change.** The engine does not poll. A condition such as "the date has passed" never becomes true by itself; use a [timer event](./timer-events.md) for time.
- **Set `operaton:variableName`.** Otherwise every variable change in the process instance evaluates the condition, and a non-interrupting event may trigger again and again.
- **Mind where the variable is set.** A variable set locally in a nested scope does not trigger conditional events of outer or sibling scopes.
- **A condition that is already true triggers at once.** The event is evaluated when its scope starts, so the activity behind it may never run.
- **Name the event after the state.** "Items in stock" reads better than the expression.

## Related

- [Event Subprocess](../subprocesses/event-subprocess.md): react to a condition during a whole scope
- [Event-based Gateway](../gateways/event-based-gateway.md): wait for a condition or another event, whichever comes first
- [Process Variables](../../../user-guide/process-engine/variables.md) in the user guide: scopes and the variable API
- [Expression Language](../../../user-guide/process-engine/expression-language.md): how to write conditions
