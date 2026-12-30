---

title: 'Event-based Gateway'
sidebar_position: 50
description: "Wait for several events at once and continue on the path of the event that happens first."

---

![Event-based gateway symbol](../../../../assets/documentation/reference/bpmn20/event_gateway.svg)

An **event-based gateway** is a decision point where the process waits for several events and continues on the path of the event that **happens first**.

## When to use it

- The next step depends on what happens, not on data that is already known: the customer pays, or the payment deadline passes.
- You wait for a message, signal or condition and need a timeout.

If the decision can be made from data that exists when the process reaches the gateway, use an [exclusive gateway](./exclusive-gateway.md). If the event may interrupt an activity that is running, attach a boundary event to that activity. If it may arrive at any time in a larger part of the process, use an [event subprocess](../subprocesses/event-subprocess.md).

## Example

<div data-bpmn-diagram="./bpmn/order-event-based-gateway"></div>

After the invoice is sent, the order waits at the gateway. If the payment message arrives, the parcel is shipped. If seven days pass first, the customer gets a reminder and the order waits again, with a new timer.

## How the engine executes it

1. A token arrives at the gateway. A **token** marks the position at which a process instance currently is.
2. The engine creates an event subscription (for a timer: a timer job) for every catching event that follows the gateway.
3. The gateway is a **wait state**: the engine saves the process instance to the database and stops executing it until one of the events occurs.
4. When the first event occurs, the token continues after that event. The engine cancels the subscriptions and timers of all other events of the gateway.

If one of the events is a conditional event and its condition is already `true` when the token arrives, the token continues on that path immediately.

The sequence flows that leave an event-based gateway are never "taken" like ordinary sequence flows. They only tell the engine which events to subscribe to. These restrictions apply:

- An event-based gateway must have two or more outgoing sequence flows.
- It may only be followed by elements of type `intermediateCatchEvent`. Receive tasks after an event-based gateway are not supported by the engine. A link catch event is not allowed.
- An `intermediateCatchEvent` that follows an event-based gateway must have exactly one incoming sequence flow, the one from the gateway.

## XML

```xml
<definitions>
  <message id="paymentReceivedMessage" name="paymentReceived" />

  <process id="order">
    <!-- ... -->
    <eventBasedGateway id="waitForPayment" />

    <sequenceFlow sourceRef="waitForPayment" targetRef="paymentReceived" />
    <sequenceFlow sourceRef="waitForPayment" targetRef="sevenDaysPassed" />

    <intermediateCatchEvent id="paymentReceived" name="Payment received">
      <messageEventDefinition messageRef="paymentReceivedMessage" />
    </intermediateCatchEvent>

    <intermediateCatchEvent id="sevenDaysPassed" name="7 days">
      <timerEventDefinition>
        <timeDuration>P7D</timeDuration>
      </timerEventDefinition>
    </intermediateCatchEvent>

    <sequenceFlow sourceRef="paymentReceived" targetRef="shipParcel" />
    <sequenceFlow sourceRef="sevenDaysPassed" targetRef="sendReminder" />
    <sequenceFlow sourceRef="sendReminder" targetRef="waitForPayment" />
    <!-- ... -->
  </process>
</definitions>
```

If the `paymentReceived` message is correlated within seven days, the engine cancels the timer and continues with `Ship parcel`. If not, the timer fires, the engine cancels the message subscription and continues with `Send payment reminder`.

## Operaton extensions

| Type | Extensions |
|---|---|
| Attributes | [`operaton:asyncBefore`](../custom-extensions/extension-attributes.md#asyncbefore), [`operaton:exclusive`](../custom-extensions/extension-attributes.md#exclusive), [`operaton:jobPriority`](../custom-extensions/extension-attributes.md#jobpriority) |
| Extension elements | [`operaton:failedJobRetryTimeCycle`](../custom-extensions/extension-elements.md#failedjobretrytimecycle), [`operaton:executionListener`](../custom-extensions/extension-elements.md#executionlistener) |
| Constraints | `operaton:exclusive` is only evaluated if `operaton:asyncBefore` is `true`. `operaton:asyncAfter` is not supported on an event-based gateway: the engine rejects the deployment. |

## Tips and pitfalls

- **Add a timer.** Without a timeout, a process instance waits forever if none of the events occurs.
- **Events are only caught while the token waits at the gateway.** A message that is correlated before the token arrives finds no subscription and does not continue the process later.
- **Do not put conditions on the outgoing flows.** The events decide, not data.
- **Put nothing between the gateway and its events.** The engine accepts only intermediate catch events directly after the gateway.

## Related

- [Message Events](../events/message-events.md), [Timer Events](../events/timer-events.md), [Signal Events](../events/signal-events.md), [Conditional Events](../events/conditional-events.md): the events that can follow the gateway
- [Transactions in Processes](../../../user-guide/process-engine/transactions-in-processes.md#wait-states): wait states
- [Exclusive Gateway](./exclusive-gateway.md): a choice made by data
