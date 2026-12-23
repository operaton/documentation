---

title: 'User Task'
sidebar_position: 30
description: "Let a person do a step of the process: assignment, due dates, forms and completion."

---

![User task symbol](../../../../assets/documentation/reference/bpmn20/user_task.svg)

A **user task** is a step that a person performs with the help of software, typically a task list and a form.

## When to use it

- A person must decide, check, enter or approve something.
- The engine must know who is responsible, when the work is due and when it is done.

If software does the work, use a [service task](./service-task.md). If a person does the work but the engine does not need to track it, use a [manual task](./manual-task.md).

## Example

<div data-bpmn-diagram="./bpmn/order-user-task"></div>

After the payment, a warehouse employee packs the parcel and then ships it. Each step appears in the task list of the warehouse team. The process waits at each user task until somebody completes it.

## How the engine executes it

1. A token (the marker for the current position of the process instance) arrives at the user task.
2. The engine creates a task and sets its name, description, due date, follow-up date, priority, assignee and candidates from the XML. Expressions are evaluated at this moment.
3. [Task listeners](../../../user-guide/process-engine/delegation-code.md#task-listener) for the `create` event run. The task is now visible in the task lists of the assignee or the candidates.
4. The process instance waits. The task is stored in the database.
5. When the task is completed, the engine stores the submitted variables and the token leaves the user task.

See the [task lifecycle](../../../webapps/tasklist/task-lifecycle.md) for all states and operations between creation and completion.

## XML

The `id` is required, the `name` is optional.

```xml
<userTask id="packParcel" name="Pack parcel" operaton:candidateGroups="warehouse" />
```

## Description

A user task can have a description, like any BPMN element. Add a `documentation` element:

```xml
<userTask id="packParcel" name="Pack parcel">
  <documentation>
    Pack all items of the order and attach the shipping label.
  </documentation>
</userTask>
```

Read the description from the task:

```java
task.getDescription();
```

## Properties

### Due Date

Each task has a due date field. The query API finds tasks that are due on, before or after a certain date.

`operaton:dueDate` sets the initial due date when the task is created. The expression must resolve to a `java.util.Date`, a `java.lang.String` in [ISO 8601](https://en.wikipedia.org/wiki/ISO_8601) format, or `null`. An ISO 8601 string is either an exact point in time or a period relative to the creation of the task. The value can come from a form or from an earlier service task.

```xml
<userTask id="packParcel" name="Pack parcel" operaton:dueDate="${dateVariable}"/>
```

You can also change the due date through the `TaskService`, or in a task listener through the `DelegateTask`.

### Follow Up Date

Each task has a follow-up date field: the date on which somebody should look at the task again. The query API finds tasks to follow up on, before or after a certain date.

`operaton:followUpDate` sets the initial follow-up date. It accepts the same values as `operaton:dueDate`.

```xml
<userTask id="packParcel" name="Pack parcel" operaton:followUpDate="${dateVariable}"/>
```

## User Assignment

A user task can be assigned to one user (the **assignee**), or offered to a list of users or groups (the **candidates**). A task with an assignee appears in the personal task list of that user and not in the task lists of others. One of the candidates has to claim a task that has no assignee.

### User Assignment using Operaton Extensions

The Operaton attributes are the shortest way to assign a task.

**Assignee.** Assigns the task directly to one user.

```xml
<userTask id="packParcel" name="Pack parcel" operaton:assignee="kermit" />
```

**Candidate users.** Makes users candidates for the task.

```xml
<userTask id="packParcel" name="Pack parcel" operaton:candidateUsers="kermit, gonzo" />
```

**Candidate groups.** Makes groups candidates for the task.

```xml
<userTask id="packParcel" name="Pack parcel" operaton:candidateGroups="warehouse, management" />
```

You can define `candidateUsers` and `candidateGroups` on the same user task.

Find the tasks through the `TaskService`:

```java
// tasks assigned to kermit
List<Task> tasks = taskService.createTaskQuery().taskAssignee("kermit").list();

// tasks for which kermit is a candidate, directly or through a group
List<Task> tasks = taskService.createTaskQuery().taskCandidateUser("kermit").list();
```

The candidate query also returns tasks offered to a group that `kermit` is a member of, if the identity component is used. The groups of a user are resolved at runtime and are managed through the `IdentityService`.

### Assignment using BPMN Resource Assignments

BPMN defines its own assignment elements. They are more verbose and do the same.

**Human performer** is the same as `operaton:assignee`. It needs a `resourceAssignmentExpression` that defines the user. Only `formalExpression` is supported. Only one user can be the human performer.

```xml
<userTask id="packParcel" name="Pack parcel">
  <humanPerformer>
    <resourceAssignmentExpression>
      <formalExpression>kermit</formalExpression>
    </resourceAssignmentExpression>
  </humanPerformer>
</userTask>
```

**Potential owner** is the same as `operaton:candidateUsers` and `operaton:candidateGroups`. Each entry in the formal expression states whether it is a user or a group.

```xml
<userTask id="packParcel" name="Pack parcel">
  <potentialOwner>
    <resourceAssignmentExpression>
      <formalExpression>user(kermit), group(warehouse)</formalExpression>
    </resourceAssignmentExpression>
  </potentialOwner>
</userTask>
```

An entry without `user(...)` or `group(...)` is treated as a group. These two lines have the same effect:

```xml
<formalExpression>accountancy</formalExpression>
<formalExpression>group(accountancy)</formalExpression>
```

### Assignment based on Data and Service Logic

Often the assignee is not known at design time: *"the person who started the process"*, or *"the manager of the employee"*, looked up in a directory such as LDAP. Use assignment expressions or task listeners for this.

#### Using Process Variables

This example assigns a task to the person who started the process:

```xml
<startEvent id="orderReceived" operaton:initiator="starter" />
...
<userTask id="clarifyOrder" name="Clarify order" operaton:assignee="${ starter }"/>
```

`operaton:initiator` stores the id of the user who started the process in the variable `starter`. The expression `${ starter }` reads it. An expression can use every process variable that is [visible](../../../user-guide/process-engine/variables.md#variable-scopes-and-variable-visibility) from the user task.

#### Invoking a Service / Bean

With Spring or CDI, an expression can call a bean. The assignment logic then needs no extra service task. Here the assignee is the result of `findManagerForEmployee()` on the bean `ldapService`; `emp` is a process variable.

```xml
<userTask id="approveRefund" name="Approve refund"
          operaton:assignee="${ldapService.findManagerForEmployee(emp)}"/>
```

Candidate users and groups work the same way:

```xml
<userTask id="callCustomer" name="Call customer"
          operaton:candidateUsers="${ldapService.findAllSales()}"/>
```

The methods must return a `String`, or a `Collection<String>` for candidate users and groups:

```java
public class FakeLdapService {

  public String findManagerForEmployee(String employee) {
    return "Kermit The Frog";
  }

  public List<String> findAllSales() {
    return Arrays.asList("kermit", "gonzo", "fozzie");
  }
}
```

### Assignments in Listeners

A [task listener](../../../user-guide/process-engine/delegation-code.md#task-listener) on the `create` event can also assign the task:

```xml
<userTask id="packParcel" name="Pack parcel">
  <extensionElements>
    <operaton:taskListener event="create" class="org.example.shop.MyAssignmentHandler" />
  </extensionElements>
</userTask>
```

The `DelegateTask` passed to the listener sets the assignee and the candidates:

```java
public class MyAssignmentHandler implements TaskListener {
  public void notify(DelegateTask delegateTask) {
    // Execute custom identity lookups here
    // and then for example call following methods:
    delegateTask.setAssignee("kermit");
    delegateTask.addCandidateUser("fozzie");
    delegateTask.addCandidateGroup("management");
  }
}
```

:::note
Assigning a task, or setting any other property, through a task listener does not fire an `assignment` or `update` event. Only `TaskService` methods fire them. This is intentional, to avoid event loops.
:::

### Assignments and Identity Service

The engine has an identity management component, exposed through the `IdentityService`. The engine does **not** check whether an assigned user or group is known to it. This lets you integrate an existing identity management solution when the engine is embedded in an application.

You can still query the identity service in a bean or listener:

```java
ProcessEngine processEngine = delegateTask.getProcessEngine();
IdentityService identityService = processEngine.getIdentityService();

List<User> managementUsers = identityService.createUserQuery()
    .memberOfGroup("management")
    .list();

User kermit = identityService.createUserQuery()
    .userFirstName("kermit")
    .singleResult();
```

## Forms

`operaton:formKey` tells the user interface which form to render:

```xml
<userTask id="packParcel" name="Pack parcel" operaton:formKey="packParcel.html" />
```

The form key is a symbolic value. The engine stores it and returns it through the API. Operaton Tasklist expects it in a certain format; see [Task Forms](../../../user-guide/task-forms/index.md). A custom application can interpret it freely, for example as the name of an HTML file, a JSF template or a view.

Retrieve the form key with the form service:

```java
String formKey = formService.getTaskFormData(someTaskId).getFormKey();
```

Or with a task query, which is useful for a whole list of tasks. You must call `initializeFormKeys()`; otherwise the form keys are not loaded.

```java
List<Task> tasks = taskService.createTaskQuery()
  .taskAssignee("jonny")
  .initializeFormKeys() // must be invoked
  .list();

for(Task task : tasks) {
  String formKey = task.getFormKey();
}
```

### Form submission

When you submit a form, you can fetch the process variables in return:

```java
VariableMap processVariables = formService
  .submitTaskFormWithVariablesInReturn(taskId, properties, shouldDeserializeValues);

// or avoid unnecessary variable access
formService.submitTaskForm(taskId, properties);
```

## Completion

Complete a task and pass variables. Optionally retrieve the process variables in return:

```java
taskService.complete(taskId, variables);

// or complete and retrieve the process variables
VariableMap processVariables = taskService
  .completeWithVariablesInReturn(taskId, variables, shouldDeserializeValues);
```

## Reporting Bpmn Error

Instead of completing a task, a user can report a business error, for example *"item damaged"*. Call `TaskService#handleBpmnError`. The task must be active. The `errorCode` is mandatory and identifies a predefined error; error message and variables are optional.

```java
Task task = taskService.createTaskQuery().taskName("Pack parcel").singleResult();

// ... business error appears

taskService.handleBpmnError(
  task.getId(),
  "bpmn-error-543", // errorCode
  "Thrown BPMN Error during...", // errorMessage
  variables);
```

The engine propagates a BPMN error with the code `bpmn-error-543`. An [error boundary event](../events/error-events.md#error-boundary-event) with this error code catches it, and the variables are passed to the execution. If the error code does not exist or no boundary event is defined, the current activity instance ends and the error is not handled.

## Reporting Bpmn Escalation

A user can also report an escalation with `TaskService#handleEscalation`. The task must be active. The `escalationCode` is mandatory and identifies a predefined escalation; the variables are optional.

```java
taskService.handleEscalation(
  taskId,
  "escalation-432", // escalationCode
  variables);
```

The engine propagates an escalation with the code `escalation-432`. A boundary event with this escalation code catches it, and the variables are passed to the execution. If the escalation code does not exist, the engine throws a `ProcessEngineException`. See [Catching Escalation Events](../events/escalation-events.md#catching-escalation-events).

## Operaton extensions

| Type | Extensions |
|---|---|
| Attributes | [`operaton:assignee`](../custom-extensions/extension-attributes.md#assignee), [`operaton:asyncBefore`](../custom-extensions/extension-attributes.md#asyncbefore), [`operaton:asyncAfter`](../custom-extensions/extension-attributes.md#asyncafter), [`operaton:candidateGroups`](../custom-extensions/extension-attributes.md#candidategroups), [`operaton:candidateUsers`](../custom-extensions/extension-attributes.md#candidateusers), [`operaton:dueDate`](../custom-extensions/extension-attributes.md#duedate), [`operaton:exclusive`](../custom-extensions/extension-attributes.md#exclusive), [`operaton:followUpDate`](../custom-extensions/extension-attributes.md#followupdate), [`operaton:formHandlerClass`](../custom-extensions/extension-attributes.md#formhandlerclass), [`operaton:formKey`](../custom-extensions/extension-attributes.md#formkey), [`operaton:formRef`](../custom-extensions/extension-attributes.md#formref), [`operaton:formRefBinding`](../custom-extensions/extension-attributes.md#formrefbinding), [`operaton:formRefVersion`](../custom-extensions/extension-attributes.md#formrefversion), [`operaton:jobPriority`](../custom-extensions/extension-attributes.md#jobpriority), [`operaton:priority`](../custom-extensions/extension-attributes.md#priority) |
| Extension elements | [`operaton:formData`](../custom-extensions/extension-elements.md#formdata), [`operaton:formProperty`](../custom-extensions/extension-elements.md#formproperty), [`operaton:taskListener`](../custom-extensions/extension-elements.md#tasklistener), [`operaton:failedJobRetryTimeCycle`](../custom-extensions/extension-elements.md#failedjobretrytimecycle), [`operaton:inputOutput`](../custom-extensions/extension-elements.md#inputoutput) |
| Constraints | `operaton:assignee` cannot be used together with the `humanPerformer` element.<br/>Only one `operaton:formData` extension element is allowed.<br/>`operaton:exclusive` is only evaluated if `operaton:asyncBefore` or `operaton:asyncAfter` is `true`. |

## Tips and pitfalls

- **Assign to groups, not to people.** A task with candidate groups survives holidays and job changes. A fixed assignee does not.
- **The engine does not validate assignees.** A typo in a user or group id creates a task that nobody sees. Test assignment expressions.
- **One user task is one person's piece of work.** If the same person does three things in a row, model one task with a checklist in the form, not three tasks.
- **Model the deadline in the process if it must have consequences.** A due date only informs and filters. To react to a late task, attach a [timer boundary event](../events/timer-events.md).
- **Initialize form keys in queries.** Without `initializeFormKeys()`, the form key of a queried task is not available.

## Related

- [Task Forms](../../../user-guide/task-forms/index.md): form keys and form types in Tasklist
- [Task lifecycle](../../../webapps/tasklist/task-lifecycle.md): create, claim, delegate, complete
- [Task listeners](../../../user-guide/process-engine/delegation-code.md#task-listener): react to task events
- [Manual Task](./manual-task.md): human work that the engine does not track
