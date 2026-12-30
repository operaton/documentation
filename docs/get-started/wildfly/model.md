---

title: 'Model the Process'
sidebar_position: 30
description: 'Model a BPMN 2.0 process with a service task, a gateway and a user task, and implement the service task with a Java delegate.'

---
# Model the Process (3/4)

In this step you model the process in the Operaton Modeler and implement its service task in Java.

## Create the process

Start the Operaton Modeler and create a new BPMN diagram with *File > New File > BPMN diagram*. Model the process:

1. Name the start event **Document received**.
1. Append a **service task** named **Check document**.
1. Append an **exclusive gateway** named **Review needed?**.
1. From the gateway, append a **user task** named **Review document**, followed by an **end event** named **Document processed**.
1. Connect the gateway with the end event as well.

Then configure the elements in the properties panel:

| Element | Property | Value |
|--|--|--|
| Process (click the empty canvas) | ID | `document-approval` |
| | Name | `Document Approval` |
| | Executable | checked |
| Check document | Implementation | Java class |
| | Java class | `org.example.documentapproval.CheckDocumentDelegate` |
| Review document | Assignment > Assignee | `demo` |
| Flow from gateway to *Review document* | Name | `yes` |
| | Condition type | Expression |
| | Condition expression | `${requiresReview}` |
| Flow from gateway to the end event | Name | `no` |
| | Condition type | Expression |
| | Condition expression | `${!requiresReview}` |

Save the diagram as `document-approval.bpmn` in `src/main/resources` of the project.

:::tip
The Operaton Modeler checks the diagram while you model. If the status bar shows errors, open the problems panel with `Ctrl+B` (`Cmd+B` on macOS) and fix them before you deploy.
:::

## Implement the service task

The service task calls a Java delegate. The engine creates an instance of the class and calls its `execute` method when a process instance reaches the task. Create `src/main/java/org/example/documentapproval/CheckDocumentDelegate.java`:

```java
package org.example.documentapproval;

import org.operaton.bpm.engine.delegate.DelegateExecution;
import org.operaton.bpm.engine.delegate.JavaDelegate;

public class CheckDocumentDelegate implements JavaDelegate {

  @Override
  public void execute(DelegateExecution execution) {
    String documentType = (String) execution.getVariable("documentType");

    boolean requiresReview = "contract".equalsIgnoreCase(documentType)
        || "legal".equalsIgnoreCase(documentType);

    execution.setVariable("requiresReview", requiresReview);
  }
}
```

The delegate reads the process variable `documentType` and sets `requiresReview`, which the conditions of the gateway evaluate.

The engine loads the class from the WAR of the process application, which is why it must be part of the same application as the process.
