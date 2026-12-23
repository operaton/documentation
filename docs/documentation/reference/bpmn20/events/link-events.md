---

title: 'Link Events'
sidebar_position: 80
description: "Connect two distant points of a process without drawing a long sequence flow."

---

![Link intermediate throw event symbol](../../../../assets/documentation/reference/bpmn20/link_intermediate_throw_event.svg)
![Link intermediate catch event symbol](../../../../assets/documentation/reference/bpmn20/link_intermediate_catch_event.svg)

A pair of **link events** replaces a sequence flow: the process jumps from the throwing link event to the catching link event with the same name.

## When to use it

- A sequence flow would be very long or would cross many other elements.
- A diagram is split over several pages or screens, and the flow continues elsewhere.
- Several paths continue at the same far-away point.

Link events only connect points on the same level of the same process: both events must be in the same process or the same subprocess. To leave a subprocess, use its end events or a boundary event. To reach another process, use a [message](./message-events.md) or a [call activity](../subprocesses/call-activity.md).

## Example

<div data-bpmn-diagram="./bpmn/order-link-events"></div>

After "Charge credit card" the process reaches the throwing link event "Shipping" and continues at the catching link event "Shipping" in the second row. The diagram behaves as if a sequence flow led from "Charge credit card" to "Pack parcel".

## How the engine executes it

Link events have no behavior of their own at runtime. When the engine parses the process, it redirects every sequence flow that points to a throwing link event to the catching link event with the same link name. The throwing link event does not create an activity instance.

The engine checks the pairs at deployment:

- Several throwing link events may use the same link name, so that several paths jump to the same target.
- The catching link event must be unique: two catching link events with the same link name are rejected.
- A throwing link event without a catching link event of the same name is rejected.

## XML

The link name is the `name` of the `linkEventDefinition`, not the name of the event:

```xml
<process id="orderProcess">
  <!-- ... -->
  <intermediateThrowEvent id="toShipping" name="Shipping">
    <linkEventDefinition name="Shipping" />
  </intermediateThrowEvent>

  <intermediateCatchEvent id="fromShipping" name="Shipping">
    <linkEventDefinition name="Shipping" />
  </intermediateCatchEvent>
  <!-- ... -->
</process>
```

Give the event and its link definition the same name. A catching link event whose name differs from its link name is valid BPMN 2.0, and the engine only logs a warning, but the diagram then shows a name that the engine does not use.

## Operaton extensions

| Type | Extensions |
|---|---|
| Attributes | [`operaton:asyncBefore`](../custom-extensions/extension-attributes.md#asyncbefore), [`operaton:asyncAfter`](../custom-extensions/extension-attributes.md#asyncafter), [`operaton:exclusive`](../custom-extensions/extension-attributes.md#exclusive), [`operaton:jobPriority`](../custom-extensions/extension-attributes.md#jobpriority) |
| Extension elements | [`operaton:inputOutput`](../custom-extensions/extension-elements.md#inputoutput) |
| Constraints | – |

## Tips and pitfalls

- **Prefer a sequence flow.** A reader has to search for the matching link. Use link events only where a flow would make the diagram harder to read.
- **Use the same name on both sides.** The pair is found by name, by the engine and by the reader.
- **Links do not cross subprocess borders.** Throwing and catching event must be on the same level.
- **A link is not a loop construct.** Jumping backwards works, but a visible sequence flow shows a loop more honestly.

## Related

- [Sequence Flow](../gateways/sequence-flow.md): the normal way to connect elements
- [None Events](./none-events.md): intermediate events without a trigger
- [Call Activity](../subprocesses/call-activity.md): continue in another process
