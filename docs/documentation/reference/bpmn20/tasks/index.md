---

title: 'Tasks'
sidebar_position: 10
description: "Overview of the BPMN task types and how the Operaton engine executes each of them."

---

A **task** is one unit of work in a process. The task type, shown as a small icon in the top left corner, says who or what does the work.

| Symbol | Task type | Who does the work | When the engine continues |
|---|---|---|---|
| ![Service task symbol](../../../../assets/documentation/reference/bpmn20/service_task.svg) | [Service Task](./service-task.md) | Software: Java code, an expression, a connector or an external worker | When the code returns, or when the external worker completes the task |
| ![Send task symbol](../../../../assets/documentation/reference/bpmn20/send_task.svg) | [Send Task](./send-task.md) | Software that sends a message; implemented like a service task | When the code returns, or when the external worker completes the task |
| ![User task symbol](../../../../assets/documentation/reference/bpmn20/user_task.svg) | [User Task](./user-task.md) | A person, using a task list and a form | When the person completes the task |
| ![Business rule task symbol](../../../../assets/documentation/reference/bpmn20/business_rule_task.svg) | [Business Rule Task](./business-rule-task.md) | The DMN engine, which evaluates a decision | When the decision is evaluated |
| ![Script task symbol](../../../../assets/documentation/reference/bpmn20/script_task.svg) | [Script Task](./script-task.md) | The engine, which runs a script | When the script ends |
| ![Receive task symbol](../../../../assets/documentation/reference/bpmn20/receive_task.svg) | [Receive Task](./receive-task.md) | Nobody; the process waits for a message | When the message arrives |
| ![Manual task symbol](../../../../assets/documentation/reference/bpmn20/manual_task.svg) | [Manual Task](./manual-task.md) | A person, without any software the engine knows of | Immediately |

A task without a type (an undefined task, `<task />`) is executed as a pass-through: the engine continues immediately.

[Task markers](./task-markers.md) add behavior to any task type: repeat the task for each item of a collection (multi-instance), or use it to undo another task (compensation).
