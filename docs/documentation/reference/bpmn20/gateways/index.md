---

title: 'Gateways'
sidebar_position: 20
description: "Gateways split and merge the paths of a process: decisions based on data or events, and parallel work."

---

A **gateway** is a diamond in the diagram at which the paths of a process split or merge. Gateways model _decisions_ based on data or events, and work that happens _in parallel_.

To read a gateway, follow the **token**: a marker for the position at which a process instance currently is. A gateway that **splits** has several outgoing paths and decides on which of them tokens continue. If more than one path is taken, each gets its own token. A gateway that **merges** has several incoming paths and decides whether an arriving token passes or waits for others.

| Symbol | Gateway | Paths taken when splitting | Behavior when merging | Typical question it answers |
|---|---|---|---|---|
| ![Exclusive gateway symbol](../../../../assets/documentation/reference/bpmn20/xor_gateway.svg) | [Exclusive (XOR)](./exclusive-gateway.md) | Exactly one: the first whose condition is true, else the default flow | Every token passes immediately | Are the items in stock, yes or no? |
| ![Parallel gateway symbol](../../../../assets/documentation/reference/bpmn20/and_gateway.svg) | [Parallel (AND)](./parallel-gateway.md) | All, without conditions | Waits for one token per incoming flow | What can happen at the same time? |
| ![Inclusive gateway symbol](../../../../assets/documentation/reference/bpmn20/or_gateway.svg) | [Inclusive (OR)](./inclusive-gateway.md) | One or more: every path whose condition is true, else the default flow | Waits for all tokens that can still arrive | Which of the extras were ordered? |
| ![Event-based gateway symbol](../../../../assets/documentation/reference/bpmn20/event_gateway.svg) | [Event-based](./event-based-gateway.md) | Exactly one: the path of the event that happens first | Does not wait for other tokens; every arriving token waits for the events | Does the customer pay, or does the deadline pass first? |

The conditions that exclusive and inclusive gateways evaluate are defined on their outgoing [sequence flows](./sequence-flow.md), together with the default flow.
An activity with several outgoing sequence flows also splits the process, without a gateway. The same page explains how.

:::note[Complex gateway]
![Complex gateway symbol](../../../../assets/documentation/reference/bpmn20/complex_gateway.svg)

BPMN 2.0 also defines a complex gateway. The engine does not support it.
:::
