---

title: 'Call Activity'
sidebar_position: 20
description: "Call another process definition (or a CMMN case) from a process and wait until it has finished."

---

![Call activity symbol](../../../../assets/documentation/reference/bpmn20/call_activity.svg)

A **call activity** is an activity with a thick border that starts another, separately defined process and waits until that process has finished.

## When to use it

- The same process is needed in several other processes: *payment is used by orders, subscriptions and invoices*.
- A part of the process has its own life cycle, is owned by another team, or is deployed independently.
- You want the called process to appear as its own process instance in monitoring and history.

If the steps are only used in this one process, use an [embedded subprocess](./embedded-subprocess.md): it shares the variables of its parent and needs no mapping.

## Example

<div data-bpmn-diagram="./bpmn/order-call-activity"></div>

Collecting a payment is needed by more than one process, so it is modeled once as the process `paymentProcess`. The order process calls it with the call activity *Collect payment* and waits. When the payment process ends, the order continues with *Ship parcel*. Nothing is special about the called process definition: it can also be started on its own.

## How the engine executes it

1. A token (the marker for the current position of a process instance) arrives at the call activity.
2. The engine resolves the process definition to call from `calledElement`, the [version binding](#calledelement-binding) and the [tenant id](#calledelement-tenant-id). This happens at runtime, so the called process can be deployed independently of the calling process.
3. The engine creates a **new process instance** of that definition and copies the mapped [variables](#passing-variables) and the [business key](#passing-business-key) into it.
4. The calling process instance waits at the call activity until the called process instance has ended completely.
5. The engine copies the mapped output variables back, and the token leaves the call activity.

## XML

`calledElement` contains the key of the process definition to call, that is, the `id` of its `process` element:

```xml
<callActivity id="collectPayment" name="Collect payment" calledElement="paymentProcess" />
```

`calledElement` also accepts an expression, for example `calledElement="${paymentProcessKey}"`.

## Version binding {#calledelement-binding}

By default, the call activity calls the latest deployed version of the process definition. The optional attribute `operaton:calledElementBinding` changes that:

| Value | Version that is called |
|---|---|
| `latest` | The latest version of the process definition. This is the default. |
| `deployment` | The version that is part of the same deployment as the calling process definition, if the called process definition is part of that deployment. |
| `version` | A fixed version. Requires [`operaton:calledElementVersion`](../custom-extensions/extension-attributes.md#calledelementversion), as a number or an expression. |
| `versionTag` | The version with a fixed version tag. Requires [`operaton:calledElementVersionTag`](../custom-extensions/extension-attributes.md#calledelementversiontag), as a value or an expression. |

```xml
<callActivity id="collectPayment" calledElement="paymentProcess"
  operaton:calledElementBinding="version"
  operaton:calledElementVersion="17" />

<callActivity id="collectPayment" calledElement="paymentProcess"
  operaton:calledElementBinding="versionTag"
  operaton:calledElementVersionTag="ver-tag-1.0.1" />
```

## Tenant id {#calledelement-tenant-id}

With multi-tenancy, the call activity must also decide in which tenant it looks for the process definition.

### Default tenant resolution

By default, the engine uses the tenant id of the calling **process definition**:

- If the calling process definition has no tenant id, the engine resolves a process definition with the given key and binding and without a tenant id.
- If the calling process definition has a tenant id, the engine resolves a process definition with the given key and the same tenant id.

The tenant id of the calling process instance is not taken into account.

### Explicit tenant resolution

`operaton:calledElementTenantId` sets the tenant id explicitly, as a fixed value or as an expression:

```xml
<callActivity id="collectPayment" calledElement="paymentProcess"
  operaton:calledElementTenantId="TENANT_1" />

<callActivity id="collectPayment" calledElement="paymentProcess"
  operaton:calledElementTenantId="${ myBean.calculateTenantId(variable) }" />
```

An expression can also select the tenant id of the calling process instance instead of the calling process definition:

```xml
<callActivity id="collectPayment" calledElement="paymentProcess"
  operaton:calledElementTenantId="${ execution.tenantId }" />
```

## Passing variables

The called process instance has its own variables. Declare which variables are copied into it when it starts (`operaton:in`) and which are copied back when it ends (`operaton:out`):

```xml
<callActivity id="collectPayment" calledElement="paymentProcess">
  <extensionElements>
    <operaton:in source="amount" target="amountToCharge" />
    <operaton:out source="transactionId" target="paymentTransactionId" />
  </extensionElements>
</callActivity>
```

By default, variables declared in `out` elements are set in the highest possible variable scope of the calling process instance.

To copy all process variables under their existing names:

```xml
<operaton:in variables="all" />
<operaton:out variables="all" />
```

To copy the result of an expression:

```xml
<operaton:in sourceExpression="${x+5}" target="y" />
<operaton:out sourceExpression="${y+5}" target="z" />
```

In the end, `z = y+5 = x+5+5`.

Source expressions are evaluated in the context of the called process instance. If the calling and the called process definition belong to different process applications, context such as Java classes and Spring or CDI beans is resolved from the process application of the called process definition.

### Variable output on BPMN error event

When a BPMN error thrown in the called process instance is caught in the calling process instance, the output mappings are executed as well. Variables that do not exist in the called instance at that moment are `null`, so the output mappings must tolerate `null` values.

### Combination with input/output parameters

A call activity can also have [input/output parameters](../../../user-guide/process-engine/variables.md#inputoutput-variable-mapping). With the attribute `local="true"`, only the variables declared there are mapped:

```xml
<callActivity id="collectPayment" calledElement="paymentProcess">
  <extensionElements>
    <operaton:inputOutput>
      <operaton:inputParameter name="amountToCharge">
        <operaton:script scriptFormat="groovy">
          <![CDATA[
            sum = amount + shippingCost
          ]]>
        </operaton:script>
      </operaton:inputParameter>
      <operaton:inputParameter name="currency">EUR</operaton:inputParameter>
    </operaton:inputOutput>

    <!-- Mapping to the called instance -->
    <operaton:in variables="all" local="true" />
  </extensionElements>
</callActivity>
```

`local="true"` on `operaton:in` maps all local variables of the execution that executes the call activity into the called process instance. These are exactly the variables declared as input parameters.

The same works for the way back:

```xml
<callActivity id="collectPayment" calledElement="paymentProcess">
  <extensionElements>
    <operaton:inputOutput>
      <operaton:outputParameter name="paymentTransactionId">${transactionId}</operaton:outputParameter>
    </operaton:inputOutput>

    <!-- Mapping from the called instance -->
    <operaton:out variables="all" local="true" />
  </extensionElements>
</callActivity>
```

`local="true"` on `operaton:out` maps all variables of the called process instance to local variables of the execution that executes the call activity. The output parameters then map them to process instance variables. A variable that is not declared by an `operaton:outputParameter` is no longer available after the call activity ends.

### Delegation of variable mapping

The mapping of input and output variables can also be done in Java code. Implement the [`DelegateVariableMapping`](../../../user-guide/process-engine/delegation-code.md#delegate-variable-mapping) interface and reference the implementation in one of two ways.

#### Delegate variable mapping via reference {#delegate-variable-mapping-via-reference}

`operaton:variableMappingClass` contains the fully qualified class name of the implementation:

```xml
<callActivity id="collectPayment" calledElement="paymentProcess"
  operaton:variableMappingClass="org.example.PaymentVariableMapping" />
```

#### Delegate variable mapping via expression {#delegate-variable-mapping-via-expression}

`operaton:variableMappingDelegateExpression` contains an expression that resolves to an object implementing the interface:

```xml
<callActivity id="collectPayment" calledElement="paymentProcess"
  operaton:variableMappingDelegateExpression="${paymentVariableMapping}" />
```

## Passing business key

You can pass the business key to the called process instance. It is copied when the called instance starts. It cannot be passed back, because a business key cannot be changed.

```xml
<callActivity id="collectPayment" calledElement="paymentProcess">
  <extensionElements>
    <operaton:in businessKey="#{execution.processBusinessKey}" />
  </extensionElements>
</callActivity>
```

## Create a case instance

A call activity can also create a CMMN case instance as a subordinate of the process instance. This is an Operaton feature and not part of the BPMN specification. Use the attribute `operaton:caseRef` instead of `calledElement` to reference the case definition by its key. The call activity completes as soon as the case instance reaches the state `COMPLETED` for the first time.

### Case binding

By default, the latest version of the case definition is called. The optional attribute `operaton:caseBinding` changes that:

| Value | Version that is called |
|---|---|
| `latest` | The latest version of the case definition. This is the default. |
| `deployment` | The version that is part of the same deployment as the calling process definition, if the case definition is part of that deployment. |
| `version` | A fixed version. Requires `operaton:caseVersion`. |

```xml
<callActivity id="reviewComplaint" operaton:caseRef="complaintCase"
  operaton:caseBinding="version"
  operaton:caseVersion="17" />
```

### Case tenant id

The [default tenant resolution](#default-tenant-resolution) is the same as for process definitions: the tenant id of the calling process definition is used to resolve the case definition. `operaton:caseTenantId` overrides it, with a fixed value or an expression:

```xml
<callActivity id="reviewComplaint" operaton:caseRef="complaintCase"
  operaton:caseTenantId="TENANT_1" />

<callActivity id="reviewComplaint" operaton:caseRef="complaintCase"
  operaton:caseTenantId="${ myBean.calculateTenantId(variable) }" />
```

An expression can also select the tenant id of the calling process instance instead of the calling process definition:

```xml
<callActivity id="reviewComplaint" operaton:caseRef="complaintCase"
  operaton:caseTenantId="${ execution.tenantId }" />
```

## Operaton extensions

| Type | Extensions |
|---|---|
| Attributes | [`operaton:asyncBefore`](../custom-extensions/extension-attributes.md#asyncbefore), [`operaton:asyncAfter`](../custom-extensions/extension-attributes.md#asyncafter), [`operaton:calledElementBinding`](../custom-extensions/extension-attributes.md#calledelementbinding), [`operaton:calledElementVersion`](../custom-extensions/extension-attributes.md#calledelementversion), [`operaton:calledElementVersionTag`](../custom-extensions/extension-attributes.md#calledelementversiontag), [`operaton:calledElementTenantId`](../custom-extensions/extension-attributes.md#calledelementtenantid), [`operaton:caseBinding`](../custom-extensions/extension-attributes.md#casebinding), [`operaton:caseRef`](../custom-extensions/extension-attributes.md#caseref), [`operaton:caseVersion`](../custom-extensions/extension-attributes.md#caseversion), [`operaton:caseTenantId`](../custom-extensions/extension-attributes.md#casetenantid), [`operaton:exclusive`](../custom-extensions/extension-attributes.md#exclusive), [`operaton:jobPriority`](../custom-extensions/extension-attributes.md#jobpriority), [`operaton:variableMappingClass`](../custom-extensions/extension-attributes.md#variablemappingclass), [`operaton:variableMappingDelegateExpression`](../custom-extensions/extension-attributes.md#variablemappingdelegateexpression) |
| Extension elements | [`operaton:in`](../custom-extensions/extension-elements.md#in), [`operaton:out`](../custom-extensions/extension-elements.md#out), [`operaton:inputOutput`](../custom-extensions/extension-elements.md#inputoutput), [`operaton:failedJobRetryTimeCycle`](../custom-extensions/extension-elements.md#failedjobretrytimecycle) |
| Constraints | `operaton:exclusive` is only evaluated if `operaton:asyncBefore` or `operaton:asyncAfter` is `true`.<br/>`operaton:calledElementVersion` should only be set if `operaton:calledElementBinding` equals `version`.<br/>`calledElement` cannot be used in combination with `operaton:caseRef` and vice versa.<br/>`operaton:caseVersion` should only be set if `operaton:caseBinding` equals `version`. |

## Tips and pitfalls

- **Variables are not shared.** The called process instance only sees what `operaton:in` passes, and the calling instance only gets back what `operaton:out` declares.
- **Map only what is needed.** `variables="all"` is convenient, but it couples both processes and copies every variable, including large ones.
- **Choose the binding deliberately.** With `latest`, a new deployment of the called process affects every calling process the next time the call activity is reached. Use `deployment` to keep both definitions in step.
- **Pass the business key.** It makes it easy to find the calling and the called process instance of the same order.
- **Make output mappings tolerate `null`.** They also run when a BPMN error from the called process is caught in the calling process.

## Related

- [Embedded Subprocess](./embedded-subprocess.md): group steps without a separate process definition
- [Error Events](../events/error-events.md): catch errors of the called process with a boundary event
- [Delegate Variable Mapping](../../../user-guide/process-engine/delegation-code.md#delegate-variable-mapping): implement the mapping in Java
- [`operaton:in`](../custom-extensions/extension-elements.md#in) and [`operaton:out`](../custom-extensions/extension-elements.md#out): all mapping attributes
