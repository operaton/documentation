---

title: 'Ad-hoc Subprocess'
sidebar_position: 50
description: "A subprocess whose activities are performed in any order, as often as needed. The Operaton engine does not execute it."

---

An **ad-hoc subprocess** is a subprocess marked with a tilde (`~`) that contains a set of activities without a fixed order: the people doing the work decide which activities to perform, in which order, and how often.

:::warning[Not executed by the engine]
Operaton parses the `adHocSubProcess` element but does not execute it. Use it only in models that are not executed. See [How the engine treats it](#how-the-engine-treats-it).
:::

## When to use it

- You document knowledge work in which the steps are known but their order is not: *"resolve a lost parcel"*.
- The model is a descriptive diagram for people and is not deployed to the engine for execution.

For executable processes, model the choice explicitly: an [embedded subprocess](./embedded-subprocess.md) with an [inclusive](../gateways/inclusive-gateway.md) or [parallel gateway](../gateways/parallel-gateway.md) for optional or unordered steps, or non-interrupting [event subprocesses](./event-subprocess.md) for steps that someone starts on demand.

## Example

<div data-bpmn-diagram="./bpmn/order-ad-hoc-subprocess"></div>

A customer reports a lost parcel. The service agent can ask the carrier, call the customer and send a replacement, in any order, and may skip or repeat a step. There are no sequence flows between the tasks, and no start or end event inside the subprocess. The agent decides when the work is done.

## How the engine treats it

When you deploy a process that contains an `adHocSubProcess`:

1. The engine does not create an activity for the element. It logs the parse warning `Ignoring unsupported activity type` for it. A warning does not stop the deployment.
2. The engine does not parse the content of the ad-hoc subprocess. The activities inside it do not exist in the deployed process definition.
3. A sequence flow that starts or ends at the ad-hoc subprocess refers to an activity that does not exist. The engine reports the error `Invalid source ... of sequence flow ...` or `Invalid destination ... of sequence flow ...`, and the deployment fails.

In effect, a process is only deployable if its ad-hoc subprocess has no incoming or outgoing sequence flows, and then the ad-hoc subprocess never runs. The example above cannot be deployed to the engine.

## XML

```xml
<adHocSubProcess id="resolveLostParcel" name="Resolve lost parcel">
  <userTask id="askCarrier" name="Ask carrier" />
  <userTask id="callCustomer" name="Call customer" />
  <userTask id="sendReplacement" name="Send replacement" />
</adHocSubProcess>
```

## Tips and pitfalls

- **Keep it out of executable models.** A connected ad-hoc subprocess makes the deployment fail. An unconnected one is ignored without an error.
- **Check the log after deployment.** The only hint that an element was ignored is the parse warning.
- **Make the freedom explicit instead.** Gateways and event subprocesses express "optional" and "any order" in a way the engine executes.

## Related

- [Embedded Subprocess](./embedded-subprocess.md): the executable way to group activities
- [Event Subprocess](./event-subprocess.md): steps started on demand by an event
- [Inclusive Gateway](../gateways/inclusive-gateway.md): one or more optional paths
