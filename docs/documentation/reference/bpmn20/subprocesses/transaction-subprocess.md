---

title: 'Transaction Subprocess'
sidebar_position: 40
description: "Group activities into a business transaction that either succeeds as a whole or is undone by compensation."

---

![Transaction symbol](../../../../assets/documentation/reference/bpmn20/transaction.svg)

A **transaction** is an embedded subprocess with a double border whose activities form one unit of work: either all of them succeed, or the ones that already succeeded are undone by **compensation** (an activity that reverses the effect of another activity).

## When to use it

- Several steps in different systems must succeed together: *reserve the items and charge the credit card*.
- A step that already completed must be undone when a later step fails.
- The work runs too long for a database transaction, for example because it contains a user task or waits for a message.

A transaction is not a database transaction; see [Not an ACID transaction](#not-an-acid-transaction). If no step needs to be undone, use an [embedded subprocess](./embedded-subprocess.md) with an [error boundary event](../events/error-events.md).

## Example

<div data-bpmn-diagram="./bpmn/order-transaction"></div>

*Place order* reserves the items and charges the credit card. If the card is declined, the token reaches the cancel end event *Payment failed*. The engine then compensates *Reserve items* by running *Release items*, and the process continues through the cancel boundary event to *Order cancelled*. If both steps succeed, the process continues to *Order placed*.

## How the engine executes it

A transaction runs like an [embedded subprocess](./embedded-subprocess.md). It has three possible outcomes:

- **Success.** The transaction is neither cancelled nor ended by a hazard. The token leaves on the outgoing sequence flow. Like any embedded subprocess, a successful transaction can still be compensated later by a [compensation throw event](../events/cancel-and-compensation-events.md).
- **Cancel.** A token reaches a [cancel end event](../events/cancel-and-compensation-events.md). The engine removes all tokens inside the transaction and moves one remaining token to the cancel boundary event, which triggers compensation: for every activity that completed successfully and has a compensation handler, the handler runs. After compensation has finished, the token leaves on the outgoing sequence flow of the cancel boundary event.
- **Hazard.** An error is thrown that is not caught inside the transaction. This includes an error caught by an error boundary event on the transaction itself. The transaction ends and compensation is **not** performed.

The engine checks at deployment that a cancel end event is only used inside a transaction, that a cancel boundary event is only attached to a transaction, and that a transaction has at most one cancel boundary event.

## XML

```xml
<transaction id="placeOrder" name="Place order">
  <!-- start event, activities, compensation handlers, cancel end event ... -->
</transaction>

<boundaryEvent id="orderCancelledBoundary" attachedToRef="placeOrder">
  <cancelEventDefinition />
</boundaryEvent>
```

## Not an ACID transaction

A BPMN transaction does not scope a technical (ACID) database transaction. To learn how the engine uses database transactions, read [Transactions in Processes](../../../user-guide/process-engine/transactions-in-processes.md). The differences:

- **Duration.** An ACID transaction is short. A BPMN transaction can take hours, days or months, for example when it contains a user task or waits for a business event.
- **It spans many ACID transactions.** A technical transaction cannot stay open for the duration of a business activity.
- **No isolation.** Intermediate states are visible to others. After *Reserve items* and before *Charge credit card*, the items are reserved but not paid, and other customers already see the reduced stock.
- **No rollback.** Some of the ACID transactions are already committed when the BPMN transaction is cancelled. They cannot be rolled back.

You deal with this in a domain-specific way:

- Rollback is replaced by compensation. On cancel, every successfully completed activity with a compensation handler is compensated.
- Missing isolation is handled by the business. A shop can accept a certain amount of overbooking, for example.
- A hazard ends the transaction without compensation. A reservation can then exist for which payment was never attempted. The reserving system needs its own rule for that, for example a reservation that expires after a maximum time.

:::warning[Current limitation]
The BPMN specification requires the engine to react to events of an underlying transaction protocol and, for example, to cancel the BPMN transaction when that protocol signals a cancel. As an embeddable engine, Operaton does not support this.
:::

### Consistency

A BPMN transaction guarantees consistency in this sense: either all activities complete, or the effects of the completed ones are compensated. In Operaton this model sits on top of the normal execution model: the engine executes processes in ACID transactions and handles concurrency with [optimistic locking](../../../user-guide/process-engine/transactions-in-processes.md#optimistic-locking). BPMN error, cancel and compensation events are built on the same mechanism. Consequences:

- A cancel end event only triggers compensation if the token actually reaches it. If a service task before it throws an undeclared exception, the cancel end event is not reached.
- The effects of a compensation handler are not committed if another participant sets the underlying ACID transaction to rollback-only.
- If two parallel tokens reach a cancel end event at the same time, compensation can be triggered twice and one of them fails with an optimistic locking exception.

The same rules apply as for any other process: design the transaction with the optimistic, transactional execution model in mind.

## Operaton extensions

| Type | Extensions |
|---|---|
| Attributes | [`operaton:asyncBefore`](../custom-extensions/extension-attributes.md#asyncbefore), [`operaton:asyncAfter`](../custom-extensions/extension-attributes.md#asyncafter), [`operaton:exclusive`](../custom-extensions/extension-attributes.md#exclusive), [`operaton:jobPriority`](../custom-extensions/extension-attributes.md#jobpriority) |
| Extension elements | [`operaton:failedJobRetryTimeCycle`](../custom-extensions/extension-elements.md#failedjobretrytimecycle), [`operaton:inputOutput`](../custom-extensions/extension-elements.md#inputoutput) |
| Constraints | `operaton:exclusive` is only evaluated if `operaton:asyncBefore` or `operaton:asyncAfter` is `true`. |

## Tips and pitfalls

- **Model a compensation handler for every step that changes something.** Steps without a handler are not undone.
- **Use a cancel end event to trigger compensation, not an error.** An error that leaves the transaction is a hazard, and nothing is compensated.
- **Compensation is ordinary work.** A handler can fail or take time like any other activity. Make it safe to repeat.
- **Do not expect isolation.** Other processes and systems see intermediate results while the transaction runs.

## Related

- [Cancel and Compensation Events](../events/cancel-and-compensation-events.md): cancel end event, cancel boundary event, compensation
- [Embedded Subprocess](./embedded-subprocess.md): the behavior a transaction builds on
- [Transactions in Processes](../../../user-guide/process-engine/transactions-in-processes.md): how the engine uses database transactions
