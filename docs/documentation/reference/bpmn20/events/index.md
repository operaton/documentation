---

title: "Events"
sidebar_position: 30
description: "Events model things that happen while a process runs: how it starts, what it waits for, what it reacts to and how it ends."

---

An **event** is something that happens during a process: an order arrives, a deadline passes, a payment fails, the order is completed. In a diagram, every event is a circle. The border tells you where in the process the event sits, and the icon inside tells you what kind of event it is.

<div data-bpmn-diagram="./bpmn/order-events-overview"></div>

The order process starts when the *Order received* message arrives (start event). If charging the credit card fails, the boundary event *Payment failed* interrupts the task and the order is rejected. Otherwise the parcel is packed, the process waits until the carrier reports *Parcel delivered* (intermediate catching event), and it ends with *Order completed* (end event).

## Events: basic concepts

### Start, intermediate, end

| Position | Border | Meaning |
|---|---|---|
| **Start event** | thin, single | Where a process or subprocess begins, and what triggers it. |
| **Intermediate event** | double | Something that happens between start and end. |
| **End event** | thick, single | Where a path of the process ends, and what happens as a result. |

### Catching and throwing

- A **catching** event waits for something to happen. The process stops at the event until the trigger arrives, for example a message or a point in time. The icon is drawn as an outline. Start events always catch.
- A **throwing** event makes something happen. The process triggers it and moves on, for example by sending a message or raising an error. The icon is filled. End events always throw.

### Boundary events

A **boundary event** is a catching event attached to the border of an activity (a task or subprocess). It only listens while that activity is running.

- **Interrupting** (solid border): when the event occurs, the engine cancels the activity and the process continues on the flow that leaves the boundary event.
- **Non-interrupting** (dashed border): the activity keeps running, and an additional path starts at the boundary event. It can trigger more than once.

### Event subprocess start events

An [event subprocess](../subprocesses/event-subprocess.md) is a subprocess without incoming flows. Its start event listens for as long as the surrounding process or subprocess is active. Like a boundary event, this start event is interrupting (solid border) or non-interrupting (dashed border).

## Event types

| Event type | What triggers it | Typical use in the order process |
|---|---|---|
| [None](./none-events.md) | Nothing specific: an API call starts the process, or the process passes through. | Start an order through the API; mark the milestone *Order paid*. |
| [Start](./start-events.md) | Overview of all the ways a process can start. | An order can arrive from the web shop or be entered by phone. |
| [Message](./message-events.md) | A named message addressed to one process instance. | Wait for *Payment received*; send the shipping confirmation. |
| [Timer](./timer-events.md) | A date, a duration or a repeating cycle. | Send a payment reminder after 7 days. |
| [Signal](./signal-events.md) | A named signal broadcast to everyone who listens. | A product recall cancels all open orders for it. |
| [Error](./error-events.md) | A business error thrown inside an activity. | *Payment failed* when the card is declined. |
| [Escalation](./escalation-events.md) | An escalation raised in a subprocess or call activity, handled one level up. | Tell the parent process that shipping is late without stopping it. |
| [Conditional](./conditional-events.md) | A condition on process data becomes true. | Continue once `stock >= quantity`. |
| [Link](./link-events.md) | A "go to" inside one process, replacing a long sequence flow. | Jump from one part of a large order diagram to another. |
| [Terminate](./terminate-event.md) | The process reaches the end event. | End the whole order at once, including parallel paths, after a cancellation. |
| [Cancel and compensation](./cancel-and-compensation-events.md) | A transaction is cancelled, or completed work must be undone. | Refund the payment when a paid order cannot be shipped. |

## Related

- [Tasks](../tasks/index.md): the work between events
- [Gateways](../gateways/index.md): routing, including the event-based gateway that waits for the first of several events
- [Subprocesses](../subprocesses/index.md): scopes that boundary events and event subprocesses attach to
