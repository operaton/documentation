---

title: 'Error Events'
sidebar_position: 50
description: "Throw and catch business errors: something failed, and the process must take another path."

---

![Error start event symbol](../../../../assets/documentation/reference/bpmn20/error_event_subprocess_start_event.svg)
![Error boundary event symbol](../../../../assets/documentation/reference/bpmn20/error_boundary_catch_event.svg)
![Error end event symbol](../../../../assets/documentation/reference/bpmn20/error_throw_end_event.svg)

An **error event** throws or catches a named business error: the work could not be done as planned, so the process leaves the normal path.

## When to use it

- A step can fail for a business reason that the process must react to: *"The credit card was declined."*
- A subprocess or a called process cannot reach its goal and the surrounding process must handle that.
- Several steps share the same reaction to a failure, modeled once in an event subprocess.

An error is always **interrupting**: the work in which it occurred is cancelled. If the work should continue while somebody is informed, use an [escalation event](./escalation-events.md). Technical problems (database down, service unreachable) are not BPMN errors. Let the engine handle them with retries and [incidents](../../../user-guide/process-engine/incidents.md); see [Transactions in Processes](../../../user-guide/process-engine/transactions-in-processes.md#transaction-boundaries).

## Example

<div data-bpmn-diagram="./bpmn/order-error-events"></div>

"Charge credit card" throws the error `PAYMENT_FAILED` when the card is declined. The error boundary event on the task catches it, the task is cancelled, and the process informs the customer instead of shipping the parcel.

## Defining an error

An error is declared once, as a child of `definitions`. Events refer to it with `errorRef`. The `errorCode` is what the engine uses to match a thrown error with a catching event.

```xml
<definitions>
  <error id="paymentFailedError" name="Payment failed" errorCode="PAYMENT_FAILED" />
  <!-- ... -->
  <process>
    <!-- ... -->
    <endEvent id="paymentFailed">
      <errorEventDefinition errorRef="paymentFailedError" />
    </endEvent>
  </process>
</definitions>
```

**Error message.** The [`operaton:errorMessage`](../custom-extensions/extension-attributes.md#errormessage) attribute of the `error` element adds a description. It may contain [expressions](../../../user-guide/process-engine/expression-language.md). A catching event reads the code and the message through [`operaton:errorCodeVariable`](../custom-extensions/extension-attributes.md#errorcodevariable) and [`operaton:errorMessageVariable`](../custom-extensions/extension-attributes.md#errormessagevariable):

```xml
<error id="paymentFailedError" name="Payment failed" errorCode="PAYMENT_FAILED"
       operaton:errorMessage="Payment failed: ${declineReason}" />
<!-- ... -->
<boundaryEvent id="catchPaymentFailed" attachedToRef="chargeCreditCard">
  <errorEventDefinition errorRef="paymentFailedError"
                        operaton:errorCodeVariable="errorCode"
                        operaton:errorMessageVariable="errorMessage" />
</boundaryEvent>
```

When the error is caught, the engine creates the process variables `errorCode` and `errorMessage`. The variables only exist if the attributes are set.

**Java exception as error code.** The `errorCode` can be the class name of a Java exception. The catching event then catches that exception when delegation code throws it. Use this only for business exceptions, not for technical ones.

```xml
<error id="paymentException" name="Payment exception"
       errorCode="com.example.shop.PaymentDeclinedException" />
```

## Throwing an error

An error is thrown in one of three ways:

- An [error end event](#error-end-event) in the model.
- Delegation code (Java delegate, listener) that throws a `BpmnError`; see [Throw BPMN Errors from Delegation Code](../../../user-guide/process-engine/delegation-code.md#throw-bpmn-errors-from-delegation-code):

  ```java
  public class ChargeCreditCardDelegate implements JavaDelegate {
    public void execute(DelegateExecution execution) throws Exception {
      try {
        // charge the card
      } catch (CardDeclinedException e) {
        throw new BpmnError("PAYMENT_FAILED", "Card declined: " + e.getMessage());
      }
    }
  }
  ```

- An external task. The worker reports a BPMN error, or the task declares an [`operaton:errorEventDefinition`](../custom-extensions/extension-elements.md#erroreventdefinition) whose expression must evaluate to `true` for the error to be thrown. See the [External Tasks guide](../../../user-guide/process-engine/external-tasks.md#error-event-definitions).

  ```xml
  <serviceTask id="validateAddress" name="Validate address"
               operaton:type="external" operaton:topic="AddressValidation">
    <extensionElements>
      <operaton:errorEventDefinition id="addressErrorDefinition" errorRef="addressError"
        expression="${externalTask.getErrorDetails().contains('address error found')}" />
    </extensionElements>
  </serviceTask>
  ```

A thrown error travels upwards through the scopes (a scope is an activity that contains other activities, such as a subprocess or the process itself) until a matching error boundary event or error start event catches it. From a called process it continues at the call activity.

## Error start event

An error start event starts an [event subprocess](../subprocesses/event-subprocess.md) when an error occurs in the scope that contains the event subprocess. It cannot start a process instance, and it is always interrupting: the remaining work in that scope is cancelled.

<div data-bpmn-diagram="./bpmn/event-subprocess-alternative1"></div>

```xml
<subProcess id="handlePaymentFailure" triggeredByEvent="true">
  <startEvent id="paymentFailedStart">
    <errorEventDefinition errorRef="paymentFailedError"
                          operaton:errorCodeVariable="errorCode"
                          operaton:errorMessageVariable="errorMessage" />
  </startEvent>
  <!-- ... -->
</subProcess>
```

All three attributes are optional:

- Without `errorRef`, the event subprocess starts for every error.
- `operaton:errorCodeVariable` names the variable that receives the error code.
- `operaton:errorMessageVariable` names the variable that receives the error message.

## Error boundary event

An error boundary event sits on the border of an activity and catches errors that are thrown inside that activity. It fits best on a service task whose code throws a `BpmnError`, on an embedded subprocess, or on a call activity.

When it catches an error, the engine:

1. Cancels the activity the event is attached to, including everything still running inside it (parallel paths, nested subprocesses).
2. Continues on the outgoing sequence flow of the boundary event.

```xml
<subProcess id="takePayment">
  <!-- ... -->
</subProcess>
<boundaryEvent id="catchPaymentFailed" attachedToRef="takePayment">
  <errorEventDefinition errorRef="paymentFailedError"
                        operaton:errorCodeVariable="errorCode"
                        operaton:errorMessageVariable="errorMessage" />
</boundaryEvent>
```

The error code decides what is caught:

- Without `errorRef`, the boundary event catches every error, whatever its code.
- With `errorRef`, it catches only errors with the error code of the referenced error.

## Error end event

When a token (the marker of where the process currently is) arrives at an error end event, this path of execution ends and the error is thrown. If nothing catches it, the event behaves like a none end event, see [Unhandled BPMN error](#unhandled-bpmn-error).

```xml
<endEvent id="paymentFailed" name="Payment failed">
  <errorEventDefinition errorRef="paymentFailedError" />
</endEvent>
```

## Unhandled BPMN error

If no boundary event or event subprocess catches a thrown error, the engine by default logs the fact and ends the current path of execution. To get a `ProcessEngineException` instead, set the property `enableExceptionsAfterUnhandledBpmnError` to `true` in the process engine configuration or the deployment descriptor.

## Catch and re-throw pattern

An event subprocess can catch an error, do some work, and throw the same error again with an error end event. The scope above then handles it. In the example, the error boundary event on the subprocess catches the error that the event subprocess re-throws.

<div data-bpmn-diagram="./bpmn/catchandthrowpattern"></div>

## Operaton extensions

### Error event definition

| Type | Extensions |
|---|---|
| Attributes | [`operaton:asyncBefore`](../custom-extensions/extension-attributes.md#asyncbefore), [`operaton:asyncAfter`](../custom-extensions/extension-attributes.md#asyncafter), [`operaton:errorCodeVariable`](../custom-extensions/extension-attributes.md#errorcodevariable), [`operaton:errorMessageVariable`](../custom-extensions/extension-attributes.md#errormessagevariable), [`operaton:exclusive`](../custom-extensions/extension-attributes.md#exclusive), [`operaton:jobPriority`](../custom-extensions/extension-attributes.md#jobpriority) |
| Extension elements | [`operaton:inputOutput`](../custom-extensions/extension-elements.md#inputoutput) |
| Constraints | – |

### Error definition

| Type | Extensions |
|---|---|
| Attributes | [`operaton:errorMessage`](../custom-extensions/extension-attributes.md#errormessage) |
| Extension elements | – |
| Constraints | – |

## Tips and pitfalls

- **Errors are for business failures.** "Card declined" is an error. "Payment service unreachable" is a technical problem: let the job fail, retry, and create an incident.
- **Always give the catching event an `errorRef`.** A catch-all event also swallows errors you did not think of.
- **Make sure every error is caught.** By default an unhandled error only ends its path with a log entry, which is hard to notice.
- **Name the error after what happened.** "Payment failed" tells the reader more than "Error 17". Keep the `errorCode` stable, because code and model must agree on it.
- **An error cannot be non-interrupting.** For "tell someone, but keep going", use an [escalation event](./escalation-events.md).

## Related

- [Escalation Events](./escalation-events.md): raise attention without cancelling the work
- [Event Subprocess](../subprocesses/event-subprocess.md): handle an error for a whole scope
- [Error Handling](../../../user-guide/process-engine/error-handling.md) in the user guide: strategies for business and technical errors
- [Incidents](../../../user-guide/process-engine/incidents.md): what happens with technical failures
