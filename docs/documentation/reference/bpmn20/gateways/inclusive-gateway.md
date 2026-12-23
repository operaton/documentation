---

title: 'Inclusive Gateway'
sidebar_position: 40
description: "Route the process down one or more of several paths, based on data, and merge exactly the paths that were taken."

---

![Inclusive gateway symbol](../../../../assets/documentation/reference/bpmn20/or_gateway.svg)

An **inclusive gateway** (OR gateway) is a decision point where the process continues on **every** outgoing path whose condition is true, and a merge point that waits only for the paths that are active.

## When to use it

- Several optional paths can apply at the same time: *"Which extras did the customer order?"*
- Paths that were opened by an inclusive gateway come back together. The merging gateway waits only for the paths that were taken.

If exactly one path is taken, use an [exclusive gateway](./exclusive-gateway.md). If all paths are always taken, use a [parallel gateway](./parallel-gateway.md).

## Example

<div data-bpmn-diagram="./bpmn/order-inclusive-gateway"></div>

A paid order can include gift wrapping, a greeting card, both, or neither. The first gateway starts one path per extra that was ordered. If no extra was ordered, the order takes the **default flow**, marked with a slash. The second gateway waits until every started path has arrived, then the parcel is packed once.

## How the engine executes it

A **token** marks the position at which a process instance currently is. Parallel paths have one token each. The engine represents every token as a concurrent execution.

**Splitting** (several outgoing sequence flows):

1. The engine evaluates the conditions of all outgoing sequence flows except the default flow. A flow without a condition counts as `true`.
2. One token leaves on **each** flow whose condition is `true`. These paths run in parallel.
3. If no condition is `true`, one token takes the default flow.
4. If no condition is `true` and there is no default flow, the engine throws an exception.

**Merging** (several incoming sequence flows): a token that arrives waits at the gateway. The gateway triggers and one token continues as soon as one of these holds:

- The number of waiting tokens is greater than or equal to the number of incoming sequence flows. The tokens do not have to arrive on different flows.
- Fewer tokens are waiting, and no other token of the same scope can still reach the gateway by following the sequence flows of the model.

A gateway with several incoming **and** several outgoing flows first merges, then splits.

Inclusive gateways do not have to be balanced: the number of outgoing flows of a splitting gateway does not have to match the number of incoming flows of a merging gateway.

## XML

The behavior (split, merge or both) results from the connected sequence flows. The optional default flow is an attribute of the gateway.

```xml
<inclusiveGateway id="extrasOrdered" name="Extras ordered?" default="flowNoExtras" />

<sequenceFlow id="flowGiftWrap" name="gift wrapping" sourceRef="extrasOrdered" targetRef="wrapAsGift">
  <conditionExpression xsi:type="tFormalExpression">${giftWrap}</conditionExpression>
</sequenceFlow>

<sequenceFlow id="flowGreetingCard" name="greeting card" sourceRef="extrasOrdered" targetRef="addGreetingCard">
  <conditionExpression xsi:type="tFormalExpression">${greetingCard}</conditionExpression>
</sequenceFlow>

<sequenceFlow id="flowNoExtras" name="no extras" sourceRef="extrasOrdered" targetRef="extrasDone" />

<userTask id="wrapAsGift" name="Wrap as gift" />
<sequenceFlow id="flowWrapped" sourceRef="wrapAsGift" targetRef="extrasDone" />

<userTask id="addGreetingCard" name="Add greeting card" />
<sequenceFlow id="flowCardAdded" sourceRef="addGreetingCard" targetRef="extrasDone" />

<inclusiveGateway id="extrasDone" />
```

If the instance starts with `giftWrap = true` and `greetingCard = false`, only one task is created:

```java
Map<String, Object> variables = new HashMap<>();
variables.put("giftWrap", true);
variables.put("greetingCard", false);

ProcessInstance pi = runtimeService.startProcessInstanceByKey("order", variables);

List<Task> tasks = taskService.createTaskQuery()
    .processInstanceId(pi.getId())
    .list();

assertEquals(1, tasks.size());
assertEquals("Wrap as gift", tasks.get(0).getName());
```

When this task is completed, the second gateway triggers, because no other token can arrive.

## Merge behavior in detail {#operaton-specific-behavior}

The merge rules of the engine have consequences that the following four models show.

**A token that leaves its path.** If the gateway waits for a token and that token can no longer reach it because it takes a different turn (for example, an interrupting boundary event fires), the gateway does not trigger.

**Scenario 1: fewer tokens than incoming flows.** `Parallel Gateway 1` creates three tokens, but only two sequence flows lead into the inclusive gateway, because `Parallel Gateway 2` merges the tokens from `Task 1` and `Task 2` into one. The inclusive gateway **triggers** with two tokens.

<div data-bpmn-diagram="./bpmn/inclusive_gateway_scenario_1"></div>

**Scenario 2: more tokens than were created at the first split.** `Parallel Gateway 1` creates two tokens, and three sequence flows lead into the inclusive gateway, because `Parallel Gateway 2` splits the token from `Task 1` into two tokens for `Task 3` and `Task 4`. The inclusive gateway **triggers** with three tokens.

<div data-bpmn-diagram="./bpmn/inclusive_gateway_scenario_2"></div>

**Scenario 3: two tokens on the same flow.** The parallel gateway creates two tokens. The first waits at `User Task 1`, the second reaches the `Inclusive Gateway`. The inclusive gateway triggers immediately for that token, and a second time when the other token arrives, because both tokens arrive on the same sequence flow. `User Task 2` is created **twice**.

<div data-bpmn-diagram="./bpmn/inclusive_gateway_scenario_3"></div>

**Scenario 4: a waiting token is merged.** The parallel gateway creates two tokens. The first waits at `User Task 1`, the second reaches `Inclusive Gateway 2`. That gateway **does not trigger** until `User Task 1` is completed and the first token also arrives, because that token can still reach it. It then triggers once, and `User Task 2` is created **once**. According to the BPMN 2.0 specification the gateway should trigger twice, because both tokens pass the same sequence flow (`true`). In models like this, use an [exclusive gateway](./exclusive-gateway.md) in place of `Inclusive Gateway 1`.

<div data-bpmn-diagram="./bpmn/inclusive_gateway_scenario_4"></div>

## Operaton extensions

| Type | Extensions |
|---|---|
| Attributes | [`operaton:asyncBefore`](../custom-extensions/extension-attributes.md#asyncbefore), [`operaton:asyncAfter`](../custom-extensions/extension-attributes.md#asyncafter), [`operaton:exclusive`](../custom-extensions/extension-attributes.md#exclusive), [`operaton:jobPriority`](../custom-extensions/extension-attributes.md#jobpriority) |
| Extension elements | [`operaton:failedJobRetryTimeCycle`](../custom-extensions/extension-elements.md#failedjobretrytimecycle), [`operaton:executionListener`](../custom-extensions/extension-elements.md#executionlistener) |
| Constraints | `operaton:exclusive` is only evaluated if `operaton:asyncBefore` or `operaton:asyncAfter` is `true`. |

## Tips and pitfalls

- **Always model a default flow.** Without one, the process instance stops with an exception at the gateway when no condition is `true`.
- **Merge with an inclusive gateway what you split with one.** A parallel gateway would wait for paths that were never started. An exclusive gateway would let every token pass and run the following steps several times.
- **Keep the paths between split and merge simple.** The merge decision depends on which tokens can still reach the gateway, as the scenarios above show.
- **Conditions are independent of each other.** Unlike at an exclusive gateway, every condition is evaluated and the order of the flows does not matter.

## Related

- [Sequence Flow](./sequence-flow.md): conditional and default flows
- [Exclusive Gateway](./exclusive-gateway.md): exactly one path
- [Parallel Gateway](./parallel-gateway.md): all paths, without conditions
