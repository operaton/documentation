---

title: 'BPMN 2.0'
sidebar_position: 20
description: "Reference of all BPMN 2.0 elements: what they mean, when to use them and how Operaton executes them."

---

BPMN 2.0 (Business Process Model and Notation) is the ISO standard for drawing business processes so that business people and developers read the same diagram, and a process engine can execute it.

This reference explains every BPMN 2.0 element: what it means, when to use it, how the Operaton engine executes it, its XML, and the [Operaton extensions](./custom-extensions/index.md) it supports. All examples follow one story, a web shop that handles an order.

## The basics in one minute

A process diagram is read from left to right. Imagine a **token** that starts at the start event and moves along the arrows:

- **[Events](./events/index.md)** (circles): something that happens. A process starts with one and ends with one.
- **[Tasks](./tasks/index.md)** (rounded rectangles): work that a person or a system does.
- **[Gateways](./gateways/index.md)** (diamonds): points where the path splits or joins.
- **[Sequence flows](./gateways/sequence-flow.md)** (arrows): the order of the steps.
- **[Subprocesses](./subprocesses/index.md)**: several steps grouped into one.
- **[Pools and lanes](./participants.md)**: who is responsible.

When the token reaches an end event and no other token is left, the process instance is finished.

## Which element do I need?

| I want to ... | Use |
|---|---|
| let a person do something | [User task](./tasks/user-task.md) |
| call a system or run code | [Service task](./tasks/service-task.md) |
| run a short script | [Script task](./tasks/script-task.md) |
| evaluate business rules (DMN) | [Business rule task](./tasks/business-rule-task.md) |
| choose one path based on data | [Exclusive gateway](./gateways/exclusive-gateway.md) |
| do several things at the same time | [Parallel gateway](./gateways/parallel-gateway.md) |
| take one or more paths based on data | [Inclusive gateway](./gateways/inclusive-gateway.md) |
| continue with whatever happens first | [Event-based gateway](./gateways/event-based-gateway.md) |
| wait for a point in time or a deadline | [Timer event](./events/timer-events.md) |
| wait for, or send, a message | [Message event](./events/message-events.md) |
| notify every process that listens | [Signal event](./events/signal-events.md) |
| react to data that changes | [Conditional event](./events/conditional-events.md) |
| handle a business error | [Error event](./events/error-events.md) |
| report a problem without stopping the work | [Escalation event](./events/escalation-events.md) |
| undo steps that are already completed | [Compensation event](./events/cancel-and-compensation-events.md) |
| stop the whole process instance at once | [Terminate end event](./events/terminate-event.md) |
| repeat a step for every item in a list | [Multi-instance marker](./tasks/task-markers.md#multiple-instance) |
| group steps and handle their errors together | [Embedded subprocess](./subprocesses/embedded-subprocess.md) |
| reuse another process | [Call activity](./subprocesses/call-activity.md) |
| react to an event at any time while the process runs | [Event subprocess](./subprocesses/event-subprocess.md) |

## Coverage

Select a symbol or a name to open its page. Faded symbols are part of BPMN 2.0 but are not executed by the engine.

### Symbols

#### Participants

<div class="bpmn-symbols">

[![Pool symbol](../../../assets/documentation/reference/bpmn20/pool.svg)](./participants.md)
[![Lane symbol](../../../assets/documentation/reference/bpmn20/lane.svg)](./participants.md)

</div>

#### Tasks

<div class="bpmn-symbols">

[![Service task symbol](../../../assets/documentation/reference/bpmn20/service_task.svg)](./tasks/service-task.md)
[![User task symbol](../../../assets/documentation/reference/bpmn20/user_task.svg)](./tasks/user-task.md)
[![Script task symbol](../../../assets/documentation/reference/bpmn20/script_task.svg)](./tasks/script-task.md)
[![Business rule task symbol](../../../assets/documentation/reference/bpmn20/business_rule_task.svg)](./tasks/business-rule-task.md)
[![Manual task symbol](../../../assets/documentation/reference/bpmn20/manual_task.svg)](./tasks/manual-task.md)
[![Receive task symbol](../../../assets/documentation/reference/bpmn20/receive_task.svg)](./tasks/receive-task.md)
[![Send task symbol](../../../assets/documentation/reference/bpmn20/send_task.svg)](./tasks/send-task.md)
[![Undefined task symbol](../../../assets/documentation/reference/bpmn20/undefined_task.svg)](./tasks/index.md)

</div>

Not executed by the engine:

<div class="bpmn-symbols bpmn-symbols--unsupported">

![Instantiating receive task symbol](../../../assets/documentation/reference/bpmn20/instantiated_receive_task.svg)

</div>

#### Gateways

<div class="bpmn-symbols">

[![Exclusive gateway symbol](../../../assets/documentation/reference/bpmn20/xor_gateway.svg)](./gateways/exclusive-gateway.md)
[![Inclusive gateway symbol](../../../assets/documentation/reference/bpmn20/or_gateway.svg)](./gateways/inclusive-gateway.md)
[![Parallel gateway symbol](../../../assets/documentation/reference/bpmn20/and_gateway.svg)](./gateways/parallel-gateway.md)
[![Event-based gateway symbol](../../../assets/documentation/reference/bpmn20/event_gateway.svg)](./gateways/event-based-gateway.md)

</div>

Not executed by the engine:

<div class="bpmn-symbols bpmn-symbols--unsupported">

![Complex gateway symbol](../../../assets/documentation/reference/bpmn20/complex_gateway.svg)

</div>

#### Subprocesses

<div class="bpmn-symbols">

[![Embedded subprocess symbol](../../../assets/documentation/reference/bpmn20/subprocess.svg)](./subprocesses/embedded-subprocess.md)
[![Call activity symbol](../../../assets/documentation/reference/bpmn20/call_activity.svg)](./subprocesses/call-activity.md)
[![Event subprocess symbol](../../../assets/documentation/reference/bpmn20/event_subprocess.svg)](./subprocesses/event-subprocess.md)
[![Transaction symbol](../../../assets/documentation/reference/bpmn20/transaction.svg)](./subprocesses/transaction-subprocess.md)

</div>

#### Data and artifacts

Shown in diagrams, ignored by the engine:

<div class="bpmn-symbols bpmn-symbols--unsupported">

[![Data object symbol](../../../assets/documentation/reference/bpmn20/data_object.svg)](./data-and-artifacts.md)
[![Data store symbol](../../../assets/documentation/reference/bpmn20/data_store.svg)](./data-and-artifacts.md)
[![Text annotation symbol](../../../assets/documentation/reference/bpmn20/text_annotation.svg)](./data-and-artifacts.md)
[![Group symbol](../../../assets/documentation/reference/bpmn20/group_symbol.svg)](./data-and-artifacts.md)

</div>

### Events

In BPMN there are start events, intermediate events and end events. These three event types can be catching events or throwing events. Intermediate events can be used as boundary events on tasks, in which case they can be interrupting or non-interrupting. This gives you a lot of flexibility to use events in your processes.

New to events? Read [Events: basic concepts](./events/index.md) first.

<table class="table table-responsive table-bordered bpmn-events" style={{width: '100%', fontSize:'13px'}}>
  <thead>
    <tr>
      <th>Type</th>
      <th colSpan="3" style={{textAlign:'center'}}>Start</th>
      <th colSpan="4" style={{textAlign:'center'}}>Intermediate</th>
      <th>End</th>
    </tr>
    <tr>
      <th></th>
      <th>Normal</th>
      <th>Event Subprocess</th>
      <th>
        Event Subprocess<br/>
        non-interrupt
      </th>
      <th>catch</th>
      <th>boundary</th>
      <th>
        boundary<br/>
        non-interrupt
      </th>
      <th>throw</th>
      <th></th>
    </tr>
  </thead>
  <tbody>
    <tr class="implemented">
      <td><a href="/docs/documentation/reference/bpmn20/events/none-events">None</a></td>
      <td>
        ![Non Start Event Symbol](../../../assets/documentation/reference/bpmn20/none_start_event.svg)
      </td>
      <td></td>
      <td></td>
      <td></td>
      <td></td>
      <td></td>
      <td>
        ![Non Intermediate Event Symbol](../../../assets/documentation/reference/bpmn20/none_intermediate_event.svg)
      </td>
      <td>
        ![Non End Event Symbol](../../../assets/documentation/reference/bpmn20/none_end_event.svg)
      </td>
    </tr>
    <tr class="implemented">
      <td><a href="/docs/documentation/reference/bpmn20/events/message-events">Message</a></td>
      <td>
        ![Message Start Event Symbol](../../../assets/documentation/reference/bpmn20/message_start_event.svg)
      </td>
      <td>
        ![Message Start Event Symbol](../../../assets/documentation/reference/bpmn20/message_start_event.svg)
      </td>
      <td>
        ![Event Subprocess Message Start Event non-interrupting Symbol](../../../assets/documentation/reference/bpmn20/event_subprocess_message_non_interrupting.svg)
      </td>
      <td>
        ![Message Intermediate Catch Event Symbol](../../../assets/documentation/reference/bpmn20/message_intermediate_catch_event.svg)
      </td>
      <td>
        ![Message Intermediate Catch Event Symbol](../../../assets/documentation/reference/bpmn20/message_intermediate_catch_event.svg)
      </td>
      <td>
        ![Message Intermediate Non Interrupting Catch Event Symbol](../../../assets/documentation/reference/bpmn20/message_intermediate_non_interrupting_catch_event.svg)
      </td>
      <td>
        ![Message Intermediate Throw Event Symbol](../../../assets/documentation/reference/bpmn20/message_intermediate_throw_event.svg)
      </td>
      <td>
        ![Message Throw End Event Symbol](../../../assets/documentation/reference/bpmn20/message_throw_end_event.svg)
      </td>
    </tr>
    <tr class="implemented">
        <td><a href="/docs/documentation/reference/bpmn20/events/timer-events">Timer</a></td>
        <td>
            ![Timer Start Event Symbol](../../../assets/documentation/reference/bpmn20/timer_start_event.svg)
        </td>
        <td>
            ![Event Subprocess Timer Start Event Symbol](../../../assets/documentation/reference/bpmn20/timer_start_event.svg)
        </td>
        <td>
            ![Event Subprocess Timer Start Event Non Interrupting Symbol](../../../assets/documentation/reference/bpmn20/event_subprocess_timer_non_interrupting.svg)
      </td>
      <td>
            ![Timer Intermediate Interrupting Event Symbol](../../../assets/documentation/reference/bpmn20/timer_intermediate_event.svg)
      </td>
      <td>
            ![Timer Intermediate Interrupting Event Symbol](../../../assets/documentation/reference/bpmn20/timer_intermediate_event.svg)
      </td>
      <td>
            ![Timer Intermediate None Interrupting Event Symbol](../../../assets/documentation/reference/bpmn20/timer_intermediate_none_interrupting_event.svg)
      </td>
      <td></td>
      <td></td>        
    </tr>
    <tr>
        <td><a href="/docs/documentation/reference/bpmn20/events/conditional-events">Conditional</a></td>
        <td class="implemented">
            ![Conditional Start Event Symbol](../../../assets/documentation/reference/bpmn20/conditional_start_event.svg)
        </td>
        <td class="implemented">
            ![Conditional Start Event Symbol](../../../assets/documentation/reference/bpmn20/conditional_start_event.svg)
        </td>   
        <td class="implemented">
            ![Conditional Event Subprocess Non Interrupting Start Event Symbol](../../../assets/documentation/reference/bpmn20/event_subprocess_conditional_non_interrupting.svg)
        </td>
        <td class="implemented">
            ![Conditional Intermediate Catch Event Symbol](../../../assets/documentation/reference/bpmn20/conditional_intermediate_catch_event.svg)
        </td>  
        <td class="implemented">
            ![Conditional Intermediate Catch Event Symbol](../../../assets/documentation/reference/bpmn20/conditional_intermediate_catch_event.svg)
        </td>  
        <td class="implemented">
            ![Conditional Intermediate Non Interrupting Event Symbol](../../../assets/documentation/reference/bpmn20/conditional_intermediate_non_interrupting_event.svg)
        </td>
        <td></td>
        <td></td>       
    </tr>
    <tr class="implemented">
      <td><a href="/docs/documentation/reference/bpmn20/events/link-events">Link</a></td>
      <td></td>
      <td></td>
      <td></td>
      <td>
        ![Link Intermediate Catch Event Symbol](../../../assets/documentation/reference/bpmn20/link_intermediate_catch_event.svg)
      </td>
      <td></td>
      <td></td>
      <td>
        ![Link Intermediate Throw Event Symbol](../../../assets/documentation/reference/bpmn20/link_intermediate_throw_event.svg)
      </td>
      <td></td>
    </tr>
    <tr class="implemented">
      <td><a href="/docs/documentation/reference/bpmn20/events/signal-events">Signal</a></td>
      <td>
        ![Signal Event Symbol](../../../assets/documentation/reference/bpmn20/signal_start_event.svg)
      </td>
      <td>
        ![Signal Event Symbol](../../../assets/documentation/reference/bpmn20/signal_start_event.svg)
      </td>
      <td>
      ![Event Subprocess Signal Non Interrupting Start Event Symbol](../../../assets/documentation/reference/bpmn20/event_subprocess_signal_non_interrupting_start_event.svg)
      </td>
      <td>
        ![Signal Intermediate Catch Event Symbol](../../../assets/documentation/reference/bpmn20/signal_intermediate_catch_event.svg)
      </td>
      <td>
        ![Signal Intermediate Catch Event Symbol](../../../assets/documentation/reference/bpmn20/signal_intermediate_catch_event.svg)
      </td>
      <td>
        ![Signal Intermediate Non Interrupting Catch Event Symbol](../../../assets/documentation/reference/bpmn20/signal_intermediate_non_interrupting_catch_event.svg)
      </td>
      <td>
        ![Signal Intermediate Throw Event Symbol](../../../assets/documentation/reference/bpmn20/signal_intermediate_throw_event.svg)
      </td>
      <td>
        ![Signal Throw End Event Symbol](../../../assets/documentation/reference/bpmn20/signal_throw_end_event.svg)
      </td>
    </tr>
    <tr class="implemented">
      <td><a href="/docs/documentation/reference/bpmn20/events/error-events">Error</a></td>
      <td></td>
      <td>
        ![Error EventSubprocess StartEvent Symbol](../../../assets/documentation/reference/bpmn20/error_event_subprocess_start_event.svg)
      </td>
      <td></td>
      <td></td>
      <td>
        ![Error Boundary Catch Event Symbol](../../../assets/documentation/reference/bpmn20/error_boundary_catch_event.svg)
      </td>
      <td></td>
      <td></td>
      <td>
        ![Error Throw End Event Symbol](../../../assets/documentation/reference/bpmn20/error_throw_end_event.svg)
      </td>
    </tr>
    <tr class="implemented">
      <td><a href="/docs/documentation/reference/bpmn20/events/escalation-events">Escalation</a></td>
      <td></td>
      <td>
        ![Escalation Event Subprocess Start Event Symbol](../../../assets/documentation/reference/bpmn20/escalation_event_subprocess_start_event.svg)
      </td>
      <td>
      ![Escalation Event Subprocess Non Interrupting Start Event Symbol](../../../assets/documentation/reference/bpmn20/escalation_event_subprocess_non_interrupting_start_event.svg)
      </td>
      <td></td>
      <td>
        ![Escalation Boundary Catch Event Symbol](../../../assets/documentation/reference/bpmn20/escalation_boundary_catch_event.svg)
      </td>
      <td>
        ![Escalation Boundary Catch Non Interrupting Event Symbol](../../../assets/documentation/reference/bpmn20/escalation_boundary_catch_non_interrupting_event.svg)
      </td>
      <td>
        ![Escalation Intermediate Throw Event Symbol](../../../assets/documentation/reference/bpmn20/escalation_intermediate_throw_event.svg)
      </td>
      <td>
        ![Escalation Throw End Event Symbol](../../../assets/documentation/reference/bpmn20/escalation_throw_end_event.svg)
      </td>
    </tr>
    <tr class="implemented">
      <td><a href="/docs/documentation/reference/bpmn20/events/terminate-event">Termination</a></td>
      <td></td>
      <td></td>
      <td></td>
      <td></td>
      <td></td>
      <td></td>
      <td></td>
      <td>
        ![Termination End Event Symbol](../../../assets/documentation/reference/bpmn20/termination_end_event.svg)
      </td>
    </tr>
    <tr class="implemented">
      <td><a href="/docs/documentation/reference/bpmn20/events/cancel-and-compensation-events">Compensation</a></td>
      <td></td>
      <td>
        ![Compensation Event Subprocess Startevent Symbol](../../../assets/documentation/reference/bpmn20/compensation_event_subprocess_start_event.svg)
      </td>
      <td></td>
      <td></td>
      <td>
        ![Compensation Boundary Interrupting Event Symbol](../../../assets/documentation/reference/bpmn20/compensation_boundary_event.svg)
      </td>
      <td></td>
      <td>
        ![Compensation Intermediate Throw Event Symbol](../../../assets/documentation/reference/bpmn20/compensation_intermediate_throw_event.svg)
      </td>
      <td>
        ![Compensation End Event Symbol](../../../assets/documentation/reference/bpmn20/compensation_end_event.svg)
      </td>
    </tr>
    <tr class="implemented">
      <td><a href="/docs/documentation/reference/bpmn20/events/cancel-and-compensation-events">Cancel</a></td>
      <td></td>
      <td></td>
      <td></td>
      <td></td>
      <td>
        ![Cancel Boundary Symbol](../../../assets/documentation/reference/bpmn20/cancel_boundary_event.svg)
      </td>
      <td></td>
      <td></td>
      <td>
        ![Cancel End Event Symbol](../../../assets/documentation/reference/bpmn20/cancel_end_event.svg)
      </td>
    </tr>
    <tr>
      <td>Multiple</td>
      <td>
        ![Multiple Start Event Symbol](../../../assets/documentation/reference/bpmn20/multiple_start_event.svg)
      </td>
      <td>
          ![Multiple Start Event Symbol](../../../assets/documentation/reference/bpmn20/multiple_start_event.svg)
      </td>
      <td>
        ![Multiple Event Subprocess Non Interrupting Start Event Symbol](../../../assets/documentation/reference/bpmn20/multiple_event_subprocess_non_interrupting_start_event.svg)
      </td>
      <td>
        ![Multiple Intermediate Catch Event Symbol](../../../assets/documentation/reference/bpmn20/multiple_intermediate_catch_event.svg)
      </td>
      <td>
        ![Multiple Intermediate Catch Event Symbol](../../../assets/documentation/reference/bpmn20/multiple_intermediate_catch_event.svg)
      </td>
      <td>
        ![Multiple Boundary Non Interrupting Catch Event Symbol](../../../assets/documentation/reference/bpmn20/multiple_boundary_non_interrupting_event.svg)
      </td>
      <td>
        ![Multiple Intermediate Throw Event Symbol](../../../assets/documentation/reference/bpmn20/multiple_intermediate_throw_event.svg)
      </td>
      <td>
        ![Multiple End Event Symbol](../../../assets/documentation/reference/bpmn20/multiple_end_event.svg)
      </td>
    </tr>

    <tr>
      <td>Multiple Parallel</td>
      <td>
          ![Multiple Parallel Start Event Symbol](../../../assets/documentation/reference/bpmn20/multiple_parallel_start_event.svg)
      </td>
      <td>
            ![Multiple Parallel Start Event Symbol](../../../assets/documentation/reference/bpmn20/multiple_parallel_start_event.svg)
      </td>
      <td>
        ![Multiple Parallel Start Event Symbol](../../../assets/documentation/reference/bpmn20/multiple_parallel_non_interrupting_start_event.svg)
      </td>
      <td>
            ![Multiple Parallel Catch Event Symbol](../../../assets/documentation/reference/bpmn20/multiple_parallel_catch_event.svg)
      </td>
      <td>
          ![Multiple Parallel Catch Event Symbol](../../../assets/documentation/reference/bpmn20/multiple_parallel_catch_event.svg)
      </td>
      <td>
        ![Multiple Parallel Intermediate Non Interrupting Event Symbol](../../../assets/documentation/reference/bpmn20/multiple_parallel_intermediate_non_interrupting_event.svg)
      </td>
      <td></td>
      <td></td>
    </tr>    
  </tbody>
</table>