---

title: 'Participants: Pools and Lanes'
sidebar_position: 5
description: "Show who takes part in a process and who is responsible for each step."

---

![Pool symbol](../../../assets/documentation/reference/bpmn20/pool.svg)
![Lane symbol](../../../assets/documentation/reference/bpmn20/lane.svg)

A **pool** is one participant: an organization, a role or a system that runs its own process. A **lane** divides a pool to show who inside the participant is responsible for a step. A **message flow** (dashed arrow) shows communication between two pools.

## When to use them

- **Pool:** to show a process together with the parties it communicates with, such as a customer, a supplier or another system.
- **Lane:** to show which department, role or system performs each task inside one process.
- **Message flow:** to show what is exchanged between participants, and where.

Inside a pool, steps are connected with [sequence flows](./gateways/sequence-flow.md). A sequence flow never crosses a pool border; only message flows do.

## Example

<div data-bpmn-diagram="./bpmn/order-participants"></div>

The web shop is one pool with two lanes. Sales checks the order, then the warehouse packs and ships it. The customer is drawn as a collapsed pool: you see that the customer sends the order and receives a shipping confirmation, but not how the customer works internally.

## How the engine executes them

Pools, lanes and message flows describe responsibilities and communication. They do not change how a process runs.

- **Each pool with a process is deployed separately.** Every `process` element with `isExecutable="true"` becomes its own process definition. A process without that attribute, or with `isExecutable="false"`, is skipped at deployment. Use this to keep a pool in the diagram for documentation only.
- **Lanes do not assign work.** The engine stores lanes with the process definition so they can be drawn, and otherwise ignores them. To give a [user task](./tasks/user-task.md) to a person or group, set its assignee or candidate groups.
- **Message flows do not send anything.** They are documentation. To make two processes communicate, use [message events](./events/message-events.md), a [send task](./tasks/send-task.md) or a [receive task](./tasks/receive-task.md), and correlate the message through the API.
- **Collapsed pools are ignored.** They have no process, so there is nothing to execute.

## XML

A diagram with pools has a `collaboration` element. Each `participant` points to its process with `processRef`. A collapsed pool has no `processRef`.

```xml
<collaboration id="orderCollaboration">
  <participant id="customer" name="Customer" />
  <participant id="webShop" name="Web shop" processRef="order" />
  <messageFlow id="msgOrder" name="Order" sourceRef="customer" targetRef="orderReceived" />
</collaboration>

<process id="order" name="Order" isExecutable="true">
  <laneSet id="laneSet">
    <lane id="sales" name="Sales">
      <flowNodeRef>orderReceived</flowNodeRef>
      <flowNodeRef>checkOrder</flowNodeRef>
    </lane>
    <lane id="warehouse" name="Warehouse">
      <flowNodeRef>packParcel</flowNodeRef>
    </lane>
  </laneSet>
  <!-- start events, tasks, sequence flows ... -->
</process>
```

## Tips and pitfalls

- **One executable pool per process you want to run.** If two pools in a diagram are both executable, deploying the file creates two independent process definitions. Starting one does not start the other.
- **Keep lanes and assignments in sync.** A task in the *Warehouse* lane is not assigned to the warehouse group unless you configure it on the task.
- **Collapse what you do not control.** Model partners and customers as collapsed pools. Their internal steps are not yours to define.
- **Do not overuse lanes.** Many lanes with flows jumping between them are hard to read. If responsibility changes at every step, task names or a text annotation may say it better.

## Related

- [Message Events](./events/message-events.md): how processes exchange messages at runtime
- [User Task](./tasks/user-task.md#user-assignment): assigning work to people and groups
- [Call Activity](./subprocesses/call-activity.md): starting another process from within a process
