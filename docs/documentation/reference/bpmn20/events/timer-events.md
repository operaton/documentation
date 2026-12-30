---

title: 'Timer Events'
sidebar_position: 40
description: "Timer events start a process, continue it or interrupt an activity at a date, after a duration or on a repeating cycle."

---

![Timer start event symbol](../../../../assets/documentation/reference/bpmn20/timer_start_event.svg)
![Timer intermediate catching event symbol](../../../../assets/documentation/reference/bpmn20/timer_intermediate_event.svg)
![Non-interrupting timer boundary event symbol](../../../../assets/documentation/reference/bpmn20/timer_intermediate_none_interrupting_event.svg)

A **timer event** is triggered by time: a fixed date, a duration or a repeating cycle.

## When to use it

- A process starts on a schedule: *Every night at 2:00, create the shipping list*.
- A process waits for a while before it continues: *Wait 14 days for the return period to end*.
- An activity takes too long and the process must react: *Cancel the order if no payment arrives within 30 days*.
- Something must happen repeatedly while an activity runs: *Send a payment reminder every 7 days*.

Timers only catch, there is no throwing timer event. To wait for a timer **or** another event, whichever comes first, put the timer behind an [event-based gateway](../gateways/event-based-gateway.md). If the process should continue when data changes and not when time passes, use a [conditional event](./conditional-events.md).

## Example

<div data-bpmn-diagram="./bpmn/order-timer-events"></div>

The process waits for the payment. Every 7 days, the non-interrupting timer (dashed border) sends a payment reminder while the process keeps waiting. After 30 days, the interrupting timer (solid border) cancels the waiting task and the order is cancelled. If the payment arrives first, the engine removes both timers.

## How the engine executes it

A timer is a **job**: a database entry with a due date that the [job executor](../../../user-guide/process-engine/the-job-executor.md) picks up and executes.

1. When the token (the marker for the current position of a process instance) reaches the timer event, or the activity a timer boundary event is attached to, the engine evaluates the timer definition and creates a timer job with the calculated due date. For a timer start event this happens at deployment.
2. When the due date is reached, the job executor executes the job, and the process continues at the timer event.
3. If the token leaves the activity before the timer is due, the engine deletes the job.

Timers only fire when the job executor is enabled. A timer does not fire at the exact due date, but when the job executor next acquires the job after that date. If executing the job fails, the engine retries it like any other job. See [failed jobs](../../../user-guide/process-engine/the-job-executor.md#failed-jobs).

## Defining a timer {#defining-a-timer}

A `timerEventDefinition` must have exactly one of the elements `timeDate`, `timeDuration` or `timeCycle`. The values follow the [ISO 8601](https://en.wikipedia.org/wiki/ISO_8601) format.

| Element | Fires | Example | Meaning |
|---|---|---|---|
| `timeDate` | once, at a fixed point in time | `2026-03-11T12:13:14Z` | 11 March 2026, 12:13:14 UTC |
| `timeDuration` | once, after a period | `P7D`, `PT4H30M` | after 7 days, after 4.5 hours |
| `timeCycle` | repeatedly | `R3/PT10H`, `0 0/5 * * * ?` | 3 times every 10 hours, every 5 minutes |

### Time date

A fixed date and time in ISO 8601 format.

```xml
<timerEventDefinition>
  <timeDate>2026-03-11T12:13:14Z</timeDate>
</timerEventDefinition>
```

### Time duration

How long the timer runs before it fires, as an ISO 8601 duration in one of the formats `PnYnMnDTnHnMnS` or `PnW`.

```xml
<timerEventDefinition>
  <timeDuration>P10D</timeDuration>
</timerEventDefinition>
```

### Time cycle

A repeating timer, for example to start a process periodically or to send several reminders for an overdue task. Two formats are supported.

**ISO 8601 repeating interval**: `R`, the number of repetitions, and a [duration](#time-duration). `R3/PT10H` fires 3 times, every 10 hours. `R/PT10H` repeats without limit. A start date is optional: `R4/2026-03-11T12:13+01/PT5M` fires 4 times in 5-minute intervals, starting on 11 March 2026 at 12:13 (UTC+1).

```xml
<timerEventDefinition>
  <timeCycle>R3/PT10H</timeCycle>
</timerEventDefinition>
```

**Cron expression**: six fields for second, minute, hour, day of month, month and day of week. Note that the first field is seconds, not minutes as in Unix cron. This expression fires every 5 minutes, starting at the full hour:

```
0 0/5 * * * ?
```

Repeating intervals suit relative timers, calculated from a point in the process such as the start of a user task. Cron expressions suit absolute timers such as *every day at 2:00*, which is what timer start events usually need.

### Expressions

A timer definition can be an expression, so that process variables decide the date, duration or cycle. The expression must return a string in the format of the timer type (ISO 8601, or cron for a cycle).

```xml
<boundaryEvent id="paymentDeadline" cancelActivity="true" attachedToRef="receivePayment">
  <timerEventDefinition>
    <timeDuration>${paymentPeriod}</timeDuration>
  </timerEventDefinition>
</boundaryEvent>
```

### Handling of timezones

A value such as `2026-03-11T12:13:14` has no time zone. The engine interprets it in the local time zone of the JVM that executes the process. This causes problems when engine nodes run in different time zones or when you cannot know the time zone of the server, and it can cause glitches around daylight saving time changes. If in doubt, use UTC (`2026-03-11T12:13:14Z`) or an offset (`2026-03-11T12:13:14+01`).

### Modify a time cycle

To change when a timer fires, set the due date of its job through the REST API (<RestRef operation="setJobDuedate" text="Set job due date" tag="Job" />) or the `ManagementService`:

```java
managementService.setJobDuedate(String jobId, Date newDuedate)
```

For a repeating timer, this changes one occurrence only. Example: a timer fires every 30 minutes. You move one due date by 15 minutes, so this timer fires 45 minutes after the previous one. The next one follows the old schedule and fires 15 minutes after the changed one.

To shift all following occurrences as well, pass the `cascade` flag (also available in the REST API):

```java
managementService.setJobDuedate(String jobId, Date newDuedate, boolean cascade)
```

### Re-evaluate a time cycle

If a time cycle is an expression, the engine can evaluate it again each time the timer fires, so that a changed result applies to the following occurrences. This is disabled by default. To enable it, set the process engine configuration property `reevaluateTimeCycleWhenDue` to `true`.

```xml
<startEvent id="createShippingList">
  <timerEventDefinition>
    <timeCycle>#{shippingSchedule.getCycle()}</timeCycle>
  </timerEventDefinition>
</startEvent>
```

Example: the bean returns `R3/PT2H`, and the timer is due at 1 p.m., 3 p.m. and 5 p.m. At 4 p.m., after it has fired twice, you change the bean to return `R2/PT30M`. The timer still fires at 5 p.m., because that due date was already calculated. Then it fires at 5:30 p.m. and 6 p.m. according to the new cycle.

:::note[Applying a new cycle at once]
1. Change the result of the expression, for example in the Spring bean that returns the cycle.
2. Set the due date of the current timer job: with `ManagementService#setJobDuedate`, with the REST API (<RestRef operation="setJobDuedate" text="Set job due date" tag="Job" />), or in Cockpit in the job view of the process instance ("Change due date for this Job").

When this job has run, the engine creates the following jobs with the new cycle.
:::

## Timer start event

Creates a process instance at a given time: once (`timeDate`) or repeatedly (`timeCycle`).

- The engine schedules the timer as soon as the process definition is deployed. You do not call `startProcessInstanceBy...`. If you do, the engine starts one more process instance at that moment.
- A process definition can have at most one timer start event, and not together with a none start event.
- An embedded subprocess cannot have a timer start event. An [event subprocess](../subprocesses/event-subprocess.md) can.

This process starts 4 times in 5-minute intervals, beginning on 11 March 2026 at 12:13 (UTC+1):

```xml
<startEvent id="createShippingList">
  <timerEventDefinition>
    <timeCycle>R4/2026-03-11T12:13+01/PT5M</timeCycle>
  </timerEventDefinition>
</startEvent>
```

This process starts once, at the given time in UTC:

```xml
<startEvent id="createShippingList">
  <timerEventDefinition>
    <timeDate>2026-03-11T12:13:14Z</timeDate>
  </timerEventDefinition>
</startEvent>
```

## Timer intermediate catching event

Works like a stopwatch. When the token arrives, the engine starts the timer. When the timer fires, the token continues on the outgoing sequence flow.

```xml
<intermediateCatchEvent id="returnPeriodOver" name="Return period over">
  <timerEventDefinition>
    <timeDuration>P14D</timeDuration>
  </timerEventDefinition>
</intermediateCatchEvent>
```

## Timer boundary event

Works like a stopwatch and an alarm clock. The engine starts the timer when the token enters the activity that the event is attached to.

- **Interrupting** (default, `cancelActivity="true"`): when the timer fires, the engine cancels the activity and follows the sequence flow that leaves the boundary event.
- **Non-interrupting** (`cancelActivity="false"`): the activity keeps running. The engine creates an additional execution (a further path in the process instance) that follows the sequence flow leaving the boundary event. With a `timeCycle`, this happens once per repetition.

```xml
<boundaryEvent id="reminderTimer" name="every 7 days" attachedToRef="receivePayment" cancelActivity="false">
  <timerEventDefinition>
    <timeCycle>R/P7D</timeCycle>
  </timerEventDefinition>
</boundaryEvent>

<boundaryEvent id="deadlineTimer" name="after 30 days" attachedToRef="receivePayment">
  <timerEventDefinition>
    <timeDuration>P30D</timeDuration>
  </timerEventDefinition>
</boundaryEvent>
```

## Operaton extensions

| Type | Extensions |
|---|---|
| Attributes | [`operaton:asyncBefore`](../custom-extensions/extension-attributes.md#asyncbefore), [`operaton:asyncAfter`](../custom-extensions/extension-attributes.md#asyncafter), [`operaton:exclusive`](../custom-extensions/extension-attributes.md#exclusive), [`operaton:jobPriority`](../custom-extensions/extension-attributes.md#jobpriority) |
| Extension elements | [`operaton:failedJobRetryTimeCycle`](../custom-extensions/extension-elements.md#failedjobretrytimecycle), [`operaton:inputOutput`](../custom-extensions/extension-elements.md#inputoutput) |
| Constraints | – |

## Tips and pitfalls

- **No job executor, no timers.** In unit tests the job executor is usually off. Execute the timer job yourself with `managementService.executeJob(jobId)`.
- **Always state the time zone** in a `timeDate`, or use UTC. A date without a zone depends on the server it runs on.
- **Durations are relative, dates are absolute.** `P7D` counts from the moment the token arrives. To test or shorten a deadline, make it an expression.
- **Label the timer with its meaning.** *after 30 days* or *Payment deadline reached* reads better than a bare clock.
- **A timer start event is rescheduled when you deploy a new version.** The engine removes the timer of the previous version and schedules it again for the new one.

## Related

- [The Job Executor](../../../user-guide/process-engine/the-job-executor.md): how timer jobs are acquired, executed and retried
- [Event-based Gateway](../gateways/event-based-gateway.md): a timer as timeout for a message
- [Event Subprocess](../subprocesses/event-subprocess.md): a timer that watches a whole process or subprocess
