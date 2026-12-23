---

title: 'Script Task'
sidebar_position: 50
description: "Run a short script inside the engine as a step of the process."

---

![Script task symbol](../../../../assets/documentation/reference/bpmn20/script_task.svg)

A **script task** is an automated step: when the process reaches it, the engine runs a script.

## When to use it

- A small piece of logic that is not worth a Java class: calculate a total, convert or prepare data.
- Prototypes, where you want logic in the model without deploying code.

For logic that needs testing, libraries or remote calls, use a [service task](./service-task.md). For rules that business people maintain, use a [business rule task](./business-rule-task.md).

## Example

<div data-bpmn-diagram="./bpmn/order-script-task"></div>

Before the credit card is charged, a script adds up the prices of the ordered items and stores the result in the variable `amount`.

## How the engine executes it

1. A token (the marker for the current position of the process instance) arrives at the script task.
2. The engine looks up the script engine for the `scriptFormat` and runs the script synchronously, in the same transaction. The script can read and write process variables.
3. If `operaton:resultVariable` is set, the engine stores the return value of the script in that variable.
4. The token leaves the script task. If the script throws an exception, the transaction rolls back and the process instance returns to its last wait state.

## XML

A script task needs a `scriptFormat` and the script.

```xml
<scriptTask id="calculateTotal" name="Calculate order total" scriptFormat="groovy">
  <script>
    sum = 0
    for ( price in itemPrices ) {
      sum += price
    }
  </script>
</scriptTask>
```

The `scriptFormat` must be a name that is compatible with JSR-223 (Scripting for the Java Platform). To use a JSR-223 script engine, add its JAR to the classpath and use its name.

The script source is the text content of the `script` element. You can also give it as an expression or as an external resource; see [Script Source][script-source]. For scripting in general, see [Scripting](../../../user-guide/process-engine/scripting.md).

:::note[Supported script languages]
Operaton should work with most JSR-223 compatible script engines. Integration is tested for Groovy, JavaScript, JRuby and Jython.
:::

## Variables in Scripts

A script can use all process variables that are visible from the execution that arrives at the script task. In the example above, `itemPrices` is a process variable (an array of numbers).

To set a process variable, call one of the `setVariable(...)` methods of the `VariableScope` interface on `execution`:

```xml
<script>
    sum = 0
    for ( price in itemPrices ) {
      sum += price
    }
    execution.setVariable("amount", sum);
</script>
```

### Enabling auto-storing of Script Variables

If you set `autoStoreScriptVariables` to `true` in the process engine configuration, the engine stores all *global* script variables as process variables.

To keep a script variable out of the process variables, declare it with `def`: `def sum = 0` is not stored.

:::note[Groovy only]
`autoStoreScriptVariables` is only supported for Groovy script tasks. For other languages it is not guaranteed which variables the script engine exports. Ruby, for example, exports none.
:::

These names are reserved and cannot be used as variable names: `out`, `out:print`, `lang:import`, `context`, `elcontext`.

## Script Results

`operaton:resultVariable` stores the return value of the script in a process variable. The attribute takes the variable name as a literal value. An existing variable of that name is overwritten. Without a result variable the return value is ignored.

```xml
<scriptTask id="calculateTotal" name="Calculate order total" scriptFormat="juel" operaton:resultVariable="amount">
  <script>#{price * quantity}</script>
</scriptTask>
```

Here the value of the expression `#{price * quantity}` is stored in the process variable `amount` when the script completes.

:::note[Result variables and multi-instance]
In a multi-instance construct, for example a multi-instance subprocess, the result variable is overwritten every time an instance completes, which can look like random behavior. See [`operaton:resultVariable`](../custom-extensions/extension-attributes.md#resultvariable).
:::

## Operaton extensions

| Type | Extensions |
|---|---|
| Attributes | [`operaton:asyncBefore`](../custom-extensions/extension-attributes.md#asyncbefore), [`operaton:asyncAfter`](../custom-extensions/extension-attributes.md#asyncafter), [`operaton:exclusive`](../custom-extensions/extension-attributes.md#exclusive), [`operaton:jobPriority`](../custom-extensions/extension-attributes.md#jobpriority), [`operaton:resultVariable`](../custom-extensions/extension-attributes.md#resultvariable), [`operaton:resource`](../custom-extensions/extension-attributes.md#resource) |
| Extension elements | [`operaton:failedJobRetryTimeCycle`](../custom-extensions/extension-elements.md#failedjobretrytimecycle), [`operaton:inputOutput`](../custom-extensions/extension-elements.md#inputoutput) |
| Constraints | `operaton:exclusive` is only evaluated if `operaton:asyncBefore` or `operaton:asyncAfter` is `true`. |

## Tips and pitfalls

- **Keep scripts short.** A script in the XML is hard to test, to debug and to review. Move logic that grows into a Java delegate or an external task.
- **Set variables explicitly.** `execution.setVariable(...)` works in every language and shows which variables the script produces. Auto-storing only works reliably with Groovy.
- **Add the script engine to the classpath.** If no script engine is found for the `scriptFormat`, the task fails at runtime.
- **Treat scripts as code.** A script runs with the rights of the engine. See [Securing Custom Code](../../../user-guide/process-engine/securing-custom-code.md).

## Related

- [Scripting](../../../user-guide/process-engine/scripting.md): script sources, engines, caching and compilation
- [Service Task](./service-task.md): the alternative for larger logic
- [`operaton:resource`](../custom-extensions/extension-attributes.md#resource): load the script from a file

[script-source]: ../../../user-guide/process-engine/scripting.md#script-source
