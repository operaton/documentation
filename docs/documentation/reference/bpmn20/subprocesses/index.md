---

title: "Subprocess"
sidebar_position: 40
description: "Group activities into one activity: embedded subprocess, call activity, event subprocess, transaction and ad-hoc subprocess."

---

A **subprocess** groups several activities into one activity. From the outside it looks like a single step. Inside it has its own flow and its own **scope**: a context that holds its own local variables and in which events can be caught.

Use a subprocess to keep a large diagram readable, to react to an event that concerns a whole group of steps, or to reuse a process in several places.

| Symbol | Type | Where its content lives | Variables and instance | Typical use |
|---|---|---|---|---|
| ![Embedded subprocess symbol](../../../../assets/documentation/reference/bpmn20/subprocess.svg) | [Embedded subprocess](./embedded-subprocess.md) | Inside the parent process definition | Own variable scope, same process instance | Group steps, attach one boundary event to all of them |
| ![Call activity symbol](../../../../assets/documentation/reference/bpmn20/call_activity.svg) | [Call activity](./call-activity.md) | In a separate process definition (or CMMN case definition) | Own process instance; variables are copied in and out by mappings | Reuse a process from several other processes |
| ![Event subprocess symbol](../../../../assets/documentation/reference/bpmn20/event_subprocess.svg) | [Event subprocess](./event-subprocess.md) | Inside the process or subprocess it belongs to, without sequence flows to it | Own variable scope, same process instance; sees the variables of its enclosing scope | Handle an event that can occur at any time while the enclosing scope is active |
| ![Transaction symbol](../../../../assets/documentation/reference/bpmn20/transaction.svg) | [Transaction](./transaction-subprocess.md) | Inside the parent process definition | Own variable scope, same process instance | Steps that must succeed together or be undone by compensation |
| | [Ad-hoc subprocess](./ad-hoc-subprocess.md) | Inside the parent process definition | Not executed by the engine | Document loosely ordered work in a model that is not executed |
