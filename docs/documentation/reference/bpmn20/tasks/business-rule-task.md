---

title: 'Business Rule Task'
sidebar_position: 40
description: "Evaluate a DMN decision, or call another rule engine, as a step of the process."

---

![Business rule task symbol](../../../../assets/documentation/reference/bpmn20/business_rule_task.svg)

A **business rule task** evaluates business rules, typically a DMN decision table, and returns the result to the process.

## When to use it

- A decision follows rules that change more often than the process: shipping method, discount, fraud risk.
- Business people should be able to read and maintain the rules, in a decision table instead of in code or in a cascade of gateways.

The task only produces a result. To route the process on that result, put an [exclusive gateway](../gateways/exclusive-gateway.md) behind it. For logic that is not a set of rules, use a [service task](./service-task.md) or a [script task](./script-task.md).

## Example

<div data-bpmn-diagram="./bpmn/order-business-rule-task"></div>

A decision table determines the shipping method from the weight and the destination of the order. The warehouse then packs and ships the parcel accordingly.

## How the engine executes it

With `operaton:decisionRef`, the engine evaluates a DMN decision:

1. A token (the marker for the current position of the process instance) arrives at the task.
2. The engine resolves the decision definition from key, binding and tenant id.
3. The DMN engine evaluates the decision synchronously. The decision reads its inputs from the process variables.
4. The engine maps the decision result to a process variable, if a mapping is defined. The result is **not** saved automatically.
5. The token leaves the task.

Without `operaton:decisionRef`, the business rule task is implemented like a [service task](./service-task.md): with Java code, an expression, a connector or an external task.

## XML

```xml
<businessRuleTask id="determineShipping" name="Choose shipping"
    operaton:decisionRef="shippingMethod"
    operaton:mapDecisionResult="singleEntry"
    operaton:resultVariable="shippingMethod" />
```

## Using Operaton DMN Engine

`operaton:decisionRef` is the key of the decision to evaluate. `operaton:decisionRefBinding` selects the version:

- `latest` (default): the latest deployed version of the decision
- `deployment`: the version that was deployed together with the process version
- `version`: the version given in `operaton:decisionRefVersion`
- `versionTag`: the version with the tag given in `operaton:decisionRefVersionTag`

```xml
<businessRuleTask id="determineShipping"
    operaton:decisionRef="shippingMethod"
    operaton:decisionRefBinding="version"
    operaton:decisionRefVersion="12" />
```

`operaton:decisionRef`, `operaton:decisionRefVersion` and `operaton:decisionRefVersionTag` can be expressions. They are evaluated when the task is executed.

```xml
<businessRuleTask id="determineShipping"
    operaton:decisionRef="${decisionKey}"
    operaton:decisionRefBinding="version"
    operaton:decisionRefVersion="${decisionVersion}" />
```

### Mapping the decision result

The output of the decision, the decision result, is not saved as a process variable automatically. Use a [predefined](../../../user-guide/process-engine/decisions/bpmn-cmmn.md#predefined-mapping-of-the-decision-result) or a [custom](../../../user-guide/process-engine/decisions/bpmn-cmmn.md#custom-mapping-to-process-variables) mapping.

For a predefined mapping, `operaton:mapDecisionResult` names the mapper and `operaton:resultVariable` names the variable that receives the mapped result. The default mapper is `resultList`.

```xml
<businessRuleTask id="determineShipping"
    operaton:decisionRef="shippingMethod"
    operaton:mapDecisionResult="singleEntry"
    operaton:resultVariable="shippingMethod" />
```

See [The Decision Result](../../../user-guide/process-engine/decisions/bpmn-cmmn.md#the-decision-result) for the mappers.

:::warning[Name of the result variable]
Do not name the result variable `decisionResult`. The decision result itself is stored in a variable of that name, and the engine throws an exception when it saves the result variable.
:::

## DecisionRef Tenant Id

When the engine resolves the decision definition, it takes multi-tenancy into account.

**Default.** The engine uses the tenant id of the calling **process definition**. If the process definition has no tenant id, the engine looks for a decision definition with the given key and binding and without a tenant id. If it has a tenant id, the engine looks for a decision definition with the same tenant id. The tenant id of the calling process instance is not considered.

**Explicit.** `operaton:decisionRefTenantId` overrides the default:

```xml
<businessRuleTask id="determineShipping" operaton:decisionRef="shippingMethod"
  operaton:decisionRefTenantId="TENANT_1">
</businessRuleTask>
```

If the tenant id is not known at design time, use an expression:

```xml
<businessRuleTask id="determineShipping" operaton:decisionRef="shippingMethod"
  operaton:decisionRefTenantId="${ myBean.calculateTenantId(variable) }">
</businessRuleTask>
```

An expression can also select the tenant id of the calling process instance instead of the process definition:

```xml
<businessRuleTask id="determineShipping" operaton:decisionRef="shippingMethod"
  operaton:decisionRefTenantId="${ execution.tenantId }">
</businessRuleTask>
```

## Using a Custom Rule Engine

To integrate another rule engine, plug in your implementation the same way as in a service task:

```xml
<businessRuleTask id="determineShipping"
    operaton:delegateExpression="${myRuleServiceDelegate}" />
```

## Using Delegate Code

A business rule task can call Java code with `operaton:class`, `operaton:delegateExpression` or `operaton:expression`, like a [service task](./service-task.md#calling-java-code).

## Implementing as an External Task

A business rule task can also be an [external task](../../../user-guide/process-engine/external-tasks.md): an external worker polls the engine for work. Configure it like a service task; see [External Tasks](./service-task.md#external-tasks).

## Operaton extensions

| Type | Extensions |
|---|---|
| Attributes | [`operaton:asyncBefore`](../custom-extensions/extension-attributes.md#asyncbefore), [`operaton:asyncAfter`](../custom-extensions/extension-attributes.md#asyncafter), [`operaton:class`](../custom-extensions/extension-attributes.md#class), [`operaton:decisionRef`](../custom-extensions/extension-attributes.md#decisionref), [`operaton:decisionRefBinding`](../custom-extensions/extension-attributes.md#decisionrefbinding), [`operaton:decisionRefTenantId`](../custom-extensions/extension-attributes.md#decisionreftenantid), [`operaton:decisionRefVersion`](../custom-extensions/extension-attributes.md#decisionrefversion), [`operaton:decisionRefVersionTag`](../custom-extensions/extension-attributes.md#decisionrefversiontag), [`operaton:delegateExpression`](../custom-extensions/extension-attributes.md#delegateexpression), [`operaton:exclusive`](../custom-extensions/extension-attributes.md#exclusive), [`operaton:expression`](../custom-extensions/extension-attributes.md#expression), [`operaton:jobPriority`](../custom-extensions/extension-attributes.md#jobpriority), [`operaton:mapDecisionResult`](../custom-extensions/extension-attributes.md#mapdecisionresult), [`operaton:resultVariable`](../custom-extensions/extension-attributes.md#resultvariable), [`operaton:topic`](../custom-extensions/extension-attributes.md#topic), [`operaton:type`](../custom-extensions/extension-attributes.md#type), [`operaton:taskPriority`](../custom-extensions/extension-attributes.md#taskpriority) |
| Extension elements | [`operaton:failedJobRetryTimeCycle`](../custom-extensions/extension-elements.md#failedjobretrytimecycle), [`operaton:field`](../custom-extensions/extension-elements.md#field), [`operaton:connector`](../custom-extensions/extension-elements.md#connector), [`operaton:inputOutput`](../custom-extensions/extension-elements.md#inputoutput) |
| Constraints | One of the attributes `operaton:class`, `operaton:delegateExpression`, `operaton:decisionRef`, `operaton:type` or `operaton:expression` is mandatory.<br/>`operaton:resultVariable` can only be used in combination with `operaton:decisionRef` or `operaton:expression`.<br/>`operaton:exclusive` is only evaluated if `operaton:asyncBefore` or `operaton:asyncAfter` is `true`.<br/>`operaton:topic` can only be used when `operaton:type` is `external`.<br/>`operaton:taskPriority` can only be used when `operaton:type` is `external`. |

## Tips and pitfalls

- **Map the result.** Without `operaton:resultVariable` or a custom mapping, the decision is evaluated and its result is lost.
- **Choose the binding on purpose.** `latest` picks up a new decision version at once, also for running process instances. Use `deployment` to keep process and decision versions together.
- **Pick the mapper that matches the decision.** `singleEntry` fits a decision with one output and at most one matching rule. The default `resultList` returns a list of maps.
- **Decide here, route at a gateway.** The task produces a value; the gateway behind it chooses the path.

## Related

- [Decisions in BPMN](../../../user-guide/process-engine/decisions/bpmn-cmmn.md): result mapping and variable access
- [Decisions](../../../user-guide/process-engine/decisions/index.md): the DMN engine in the process engine
- [Service Task](./service-task.md): the implementation options without DMN
