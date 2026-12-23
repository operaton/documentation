---

title: 'Extension Attributes'
sidebar_position: 20

---

The following attributes are extension attributes in the `operaton` namespace `http://operaton.org/schema/1.0/bpmn`.

## assignee

| Property | Value |
|---|---|
| **Description** | The attribute specifies a human performer of a [User Task](../tasks/user-task.md). |
| **Type** | `java.lang.String` or `org.operaton.bpm.engine.delegate.Expression` |
| **Possible Values** | The name of a performer as `java.lang.String` or an expression which evaluates to a `java.lang.String` e.g., `${initiator}` |
| **Default Value** | – |
| **BPMN 2.0 Elements** | [User Task](../tasks/user-task.md) |

## asyncAfter

| Property | Value |
|---|---|
| **Description** | Specifies an asynchronous continuation after an activity, see [Asynchronous Continuations](../../../user-guide/process-engine/transactions-in-processes.md#asynchronous-continuations) for more information. |
| **Type** | `java.lang.Boolean` |
| **Possible Values** | `true`, `false` |
| **Default Value** | `false` |
| **BPMN 2.0 Elements** | [Start Events](../events/start-events.md), [End Events](../events/index.md), [Intermediate Throw Events](../events/index.md), [Intermediate Catch Events](../events/index.md), Task, [Service Task](../tasks/service-task.md), [Send Task](../tasks/send-task.md), [User Task](../tasks/user-task.md), [Business Rule Task](../tasks/business-rule-task.md), [Script Task](../tasks/script-task.md), [Receive Task](../tasks/receive-task.md), [Manual Task](../tasks/manual-task.md), [Embedded Subprocess](../subprocesses/embedded-subprocess.md), [Call Activity](../subprocesses/call-activity.md), [Transaction Subprocess](../subprocesses/transaction-subprocess.md), [Parallel Gateway](../gateways/parallel-gateway.md), [Inclusive Gateway](../gateways/inclusive-gateway.md), [Exclusive Gateway](../gateways/exclusive-gateway.md), [Multi Instance Loop Characteristics](../tasks/task-markers.md#multiple-instance), Boundary Event, [Message Boundary Event](../events/message-events.md#message-boundary-event), [Error Boundary Event](../events/error-events.md#error-boundary-event), [Timer Boundary Event](../events/timer-events.md#timer-boundary-event), [Escalation Boundary Event](../events/escalation-events.md#escalation-boundary-event), [Conditional Boundary Event](../events/conditional-events.md#conditional-boundary-event), [Signal Boundary Event](../events/signal-events.md#signal-boundary-event), [Cancel Boundary Event](../events/cancel-and-compensation-events.md#cancel-boundary-event) |

## asyncBefore

| Property | Value |
|---|---|
| **Description** | Specifies an asynchronous continuation before an activity, see [Asynchronous Continuations](../../../user-guide/process-engine/transactions-in-processes.md#asynchronous-continuations) for more information. |
| **Type** | `java.lang.Boolean` |
| **Possible Values** | `true`, `false` |
| **Default Value** | `false` |
| **BPMN 2.0 Elements** | [Start Events](../events/start-events.md), [End Events](../events/index.md), [Intermediate Throw Events](../events/index.md), [Intermediate Catch Events](../events/index.md), Task, [Service Task](../tasks/service-task.md), [Send Task](../tasks/send-task.md), [User Task](../tasks/user-task.md), [Business Rule Task](../tasks/business-rule-task.md), [Script Task](../tasks/script-task.md), [Receive Task](../tasks/receive-task.md), [Manual Task](../tasks/manual-task.md), [Embedded Subprocess](../subprocesses/embedded-subprocess.md), [Call Activity](../subprocesses/call-activity.md), [Transaction Subprocess](../subprocesses/transaction-subprocess.md), [Parallel Gateway](../gateways/parallel-gateway.md), [Event Based Gateway](../gateways/event-based-gateway.md), [Inclusive Gateway](../gateways/inclusive-gateway.md), [Exclusive Gateway](../gateways/exclusive-gateway.md), [Multi Instance Loop Characteristics](../tasks/task-markers.md#multiple-instance), Boundary Event, [Message Boundary Event](../events/message-events.md#message-boundary-event), [Error Boundary Event](../events/error-events.md#error-boundary-event), [Timer Boundary Event](../events/timer-events.md#timer-boundary-event), [Escalation Boundary Event](../events/escalation-events.md#escalation-boundary-event), [Conditional Boundary Event](../events/conditional-events.md#conditional-boundary-event), [Signal Boundary Event](../events/signal-events.md#signal-boundary-event), [Cancel Boundary Event](../events/cancel-and-compensation-events.md#cancel-boundary-event) |

## calledElementBinding

| Property | Value |
|---|---|
| **Description** | The attribute specifies which process definition version of the subprocess the call activity calls. If the value is `version`, the attribute [operaton:calledElementVersion](./extension-attributes.md#calledelementversion) is required. If the value is `versionTag`, the attribute [operaton:calledElementVersionTag](./extension-attributes.md#calledelementversiontag) is required. See [Called Element Binding](../subprocesses/call-activity.md#calledelement-binding) for more information. |
| **Type** | `java.lang.String` |
| **Possible Values** | `latest`, `deployment`, `version`, `versionTag` |
| **Default Value** | `latest` |
| **BPMN 2.0 Elements** | [Call Activity](../subprocesses/call-activity.md) |

## calledElementVersion

| Property | Value |
|---|---|
| **Description** | The attribute specifies which process definition version of the subprocess the call activity calls if the [operaton:calledElementBinding](./extension-attributes.md#calledelementbinding) is set to `version`, see [Called Element Binding](../subprocesses/call-activity.md#calledelement-binding) for more information. |
| **Type** | `java.lang.Integer` or `org.operaton.bpm.engine.delegate.Expression` |
| **Possible Values** | A concrete version of all deployed version numbers of the subprocess to call as `java.lang.Integer` or an expression which evaluates to a `java.lang.Integer` e.g., `${versionToCall}` |
| **Default Value** | – |
| **BPMN 2.0 Elements** | [Call Activity](../subprocesses/call-activity.md) |

## calledElementVersionTag

| Property | Value |
|---|---|
| **Description** | The attribute specifies which process definition version tag of the subprocess the call activity calls if the [operaton:calledElementBinding](./extension-attributes.md#calledelementbinding) is set to `versionTag`, see [Called Element Binding](../subprocesses/call-activity.md#calledelement-binding) for more information. |
| **Type** | `java.lang.String` or `org.operaton.bpm.engine.delegate.Expression` |
| **Possible Values** | A concrete version tag of all deployed version numbers of the subprocess to call as `java.lang.String` or an expression which evaluates to a `java.lang.String` e.g., `${versionTagToCall}` |
| **Default Value** | – |
| **BPMN 2.0 Elements** | [Call Activity](../subprocesses/call-activity.md) |

## calledElementTenantId

| Property | Value |
|---|---|
| **Description** | The attribute specifies the tenant id of the process definition which is to be resolved by a call activity, see [Called Element Tenant Id](../subprocesses/call-activity.md#calledelement-tenant-id) for more information. |
| **Type** | `java.lang.String` or `org.operaton.bpm.engine.delegate.Expression` |
| **Possible Values** | A concrete tenant id or an expression which evaluates to a `java.lang.String` e.g., `${execution.tenantId}` |
| **Default Value** | – |
| **BPMN 2.0 Elements** | [Call Activity](../subprocesses/call-activity.md) |

## candidateGroups

| Property | Value |
|---|---|
| **Description** | The attribute specifies which group(s) will be candidate for performing the [User Task](../tasks/user-task.md). |
| **Type** | `java.lang.String` or `org.operaton.bpm.engine.delegate.Expression` |
| **Possible Values** | Comma separated list of group ids as `java.lang.String` or expressions that evaluate to a `java.lang.String` or a `java.util.Collection` of `java.lang.String`, e.g., `management` or management, `${accountancyGroupId()}` |
| **Default Value** | – |
| **BPMN 2.0 Elements** | [User Task](../tasks/user-task.md) |

## candidateStarterGroups

| Property | Value |
|---|---|
| **Description** | The attribute specifies which group(s) will be able to start the process. |
| **Type** | `java.lang.String` or `org.operaton.bpm.engine.delegate.Expression` |
| **Possible Values** | Comma separated list of group ids as `java.lang.String` or expressions that evaluate to a `java.lang.String` or a `java.util.Collection` of `java.lang.String`, e.g., `management` or management, `${accountancyGroupId()}` |
| **Default Value** | – |
| **BPMN 2.0 Elements** | Process |

## candidateStarterUsers

| Property | Value |
|---|---|
| **Description** | The attribute specifies which user(s) will be able to start the process. |
| **Type** | `java.lang.String` or `org.operaton.bpm.engine.delegate.Expression` |
| **Possible Values** | Comma separated list of user ids as `java.lang.String` or expressions that evaluate to a `java.lang.String` or a `java.util.Collection` of `java.lang.String`, e.g., `kermit, gonzo` or `${ldapService.findAllSales()}` |
| **Default Value** | – |
| **BPMN 2.0 Elements** | Process |

## candidateUsers

| Property | Value |
|---|---|
| **Description** | The attribute specifies which user(s) will be candidate for performing the [User Task](../tasks/user-task.md). |
| **Type** | `java.lang.String` or `org.operaton.bpm.engine.delegate.Expression` |
| **Possible Values** | Comma separated list of user ids as `java.lang.String` or expressions that evaluate to a `java.lang.String` or a `java.util.Collection` of `java.lang.String`, e.g., `kermit, gonzo` or `${ldapService.findAllSales()}` |
| **Default Value** | – |
| **BPMN 2.0 Elements** | [User Task](../tasks/user-task.md) |

## caseBinding

| Property | Value |
|---|---|
| **Description** | The attribute specifies which case definition version of the subcase the call activity calls. If the value is `version`, the attribute [operaton:caseVersion](./extension-attributes.md#caseversion) is required, see [Case Binding](../subprocesses/call-activity.md#create-a-case-instance) for more information. |
| **Type** | `java.lang.String` |
| **Possible Values** | `latest`, `deployment`, `version` |
| **Default Value** | – |
| **BPMN 2.0 Elements** | [Call Activity](../subprocesses/call-activity.md#create-a-case-instance) |

## caseRef

| Property | Value |
|---|---|
| **Description** | The attribute references a case definition by its key to call. |
| **Type** | `java.lang.String` |
| **Possible Values** | – |
| **Default Value** | – |
| **BPMN 2.0 Elements** | [Call Activity](../subprocesses/call-activity.md#create-a-case-instance) |

## caseVersion

| Property | Value |
|---|---|
| **Description** | The attribute specifies which case definition version of the subcase the call activity calls if the [operaton:caseBinding](./extension-attributes.md#casebinding) is set to `version`, see [Case Binding](../subprocesses/call-activity.md#create-a-case-instance) for more information. |
| **Type** | `java.lang.Integer` |
| **Possible Values** | All deployed version numbers of the subprocess to call |
| **Default Value** | – |
| **BPMN 2.0 Elements** | [Call Activity](../subprocesses/call-activity.md#create-a-case-instance) |

## caseTenantId

| Property | Value |
|---|---|
| **Description** | The attribute specifies the tenant id of the case definition which is to be resolved by a call activity, see [Case Tenant Id](../subprocesses/call-activity.md#case-tenant-id) for more information. |
| **Type** | `java.lang.String` or `org.operaton.bpm.engine.delegate.Expression` |
| **Possible Values** | A concrete tenant id or an expression which evaluates to a `java.lang.String` e.g., `${execution.tenantId}` |
| **Default Value** | – |
| **BPMN 2.0 Elements** | [Call Activity](../subprocesses/call-activity.md) |

## class

| Property | Value |
|---|---|
| **Description** | The attribute specifies which Java class will be executed at runtime. The stated class must implement a [Java delegate](../../../user-guide/process-engine/delegation-code.md#java-delegate) interface. |
| **Type** | `java.lang.String` |
| **Possible Values** | Fully qualified Java class name of a class which implements a [Java Delegate](../../../user-guide/process-engine/delegation-code.md#java-delegate) interface, e.g., `org.operaton.bpm.MyJavaDelegate` |
| **Default Value** | – |
| **BPMN 2.0 Elements** | [Service Task](../tasks/service-task.md), [Business Rule Task](../tasks/business-rule-task.md), [Send Task](../tasks/send-task.md), Message Event Definition of [Message Intermediate Throwing Event](../events/message-events.md#message-intermediate-throwing-event) or [Message End Event](../events/message-events.md#message-end-event), [operaton:taskListener](./extension-elements.md#tasklistener), [operaton:executionListner](./extension-elements.md#executionlistener) |

## collection

| Property | Value |
|---|---|
| **Description** | The attribute specifies a collection, where an instance will be created for each element, see [Multiple Instance](../tasks/task-markers.md#multiple-instance) for more information. |
| **Type** | `java.lang.String` or `org.operaton.bpm.engine.delegate.Expression` |
| **Possible Values** | The name of a `java.util.Collection` process variable as `java.lang.String` or an Expression which evaluates to the name of a collection |
| **Default Value** | – |
| **BPMN 2.0 Elements** | [Multi Instance Loop Characteristics](../tasks/task-markers.md#multiple-instance) of Task, [Embedded Subprocess](../subprocesses/embedded-subprocess.md), [Call Activity](../subprocesses/call-activity.md), [Transaction Subprocess](../subprocesses/transaction-subprocess.md) |

## decisionRef

| Property | Value |
|---|---|
| **Description** | The attribute references a decision definition to evalute by its key. |
| **Type** | `java.lang.String` or `org.operaton.bpm.engine.delegate.Expression` |
| **Possible Values** | A String or an expression which evalutes to the key of a decision definition which should be evaluated by this task, e.g., `myDecisionDefinitionKey` or `${decisionKey}` |
| **Default Value** | – |
| **BPMN 2.0 Elements** | [Business Rule Task](../tasks/business-rule-task.md) |

## decisionRefBinding

| Property | Value |
|---|---|
| **Description** | The attribute specifies which decision definition version the task evaluates. If the value is `version`, the attribute [operaton:decisionRefVersion](./extension-attributes.md#decisionrefversion) is required. If the value is `versionTag`, the attribute [operaton:decisionRefVersionTag](./extension-attributes.md#decisionrefversiontag) is required. |
| **Type** | `java.lang.String` |
| **Possible Values** | `latest`, `deployment`, `version`, `versionTag` |
| **Default Value** | `latest` |
| **BPMN 2.0 Elements** | [Business Rule Task](../tasks/business-rule-task.md) |

## decisionRefVersion

| Property | Value |
|---|---|
| **Description** | The attribute specifies which decision definition version the task evaluates if the [operaton:decisionRefBinding](./extension-attributes.md#decisionrefbinding) is set to `version`. |
| **Type** | `java.lang.Integer` or `org.operaton.bpm.engine.delegate.Expression` |
| **Possible Values** | A concrete version of all deployed version numbers of the decision to call as `java.lang.Integer` or an expression which evaluates to a `java.lang.Integer` e.g., `${versionToCall}` |
| **Default Value** | – |
| **BPMN 2.0 Elements** | [Business Rule Task](../tasks/business-rule-task.md) |

## decisionRefVersionTag

| Property | Value |
|---|---|
| **Description** | The attribute specifies which decision definition version tag the task evaluates if the [operaton:decisionRefBinding](./extension-attributes.md#decisionrefbinding) is set to `versionTag`. |
| **Type** | `java.lang.String` or `org.operaton.bpm.engine.delegate.Expression` |
| **Possible Values** | A concrete version tag of all deployed version tags of the decision to call as `java.lang.String` or an expression which evaluates to a `java.lang.String` e.g., `${versionTagToCall}` |
| **Default Value** | – |
| **BPMN 2.0 Elements** | [Business Rule Task](../tasks/business-rule-task.md) |

## decisionRefTenantId

| Property | Value |
|---|---|
| **Description** | The attribute specifies the tenant id of the decision definition which is to be resolved by a business rule task, see [DecisionRef Tenant Id](../tasks/business-rule-task.md#decisionref-tenant-id) for more information. |
| **Type** | `java.lang.String` or `org.operaton.bpm.engine.delegate.Expression` |
| **Possible Values** | A concrete tenant id or an expression which evaluates to a `java.lang.String` e.g., `${execution.tenantId}` |
| **Default Value** | – |
| **BPMN 2.0 Elements** | [Business Rule Task](../tasks/business-rule-task.md) |

## delegateExpression

| Property | Value |
|---|---|
| **Description** | The attribute allows specification of an expression which must resolve to an object that implements the corresponding interface (see [delegation code](../../../user-guide/process-engine/delegation-code.md)). |
| **Type** | `org.operaton.bpm.engine.delegate.Expression` |
| **Possible Values** | Expression which evaluates to a Java class implementing a [delegation](../../../user-guide/process-engine/delegation-code.md) interface, e.g., `${myJavaDelegate}` or `#{myTaskListener}` |
| **Default Value** | – |
| **BPMN 2.0 Elements** | [Service Task](../tasks/service-task.md), [Business Rule Task](../tasks/business-rule-task.md), [Send Task](../tasks/send-task.md), Message Event Definition of [Message Intermediate Throwing Event](../events/message-events.md#message-intermediate-throwing-event) or [Message End Event](../events/message-events.md#message-end-event), [operaton:taskListener](./extension-elements.md#tasklistener), [operaton:executionListner](./extension-elements.md#executionlistener) |

## dueDate

| Property | Value |
|---|---|
| **Description** | The attribute specifies the initial due date of a [User Task](../tasks/user-task.md) when it is created. |
| **Type** | `org.operaton.bpm.engine.delegate.Expression` |
| **Possible Values** | An expression which evaluates to a `java.util.Date`, `java.util.String` ([ISO 8601](https://en.wikipedia.org/wiki/ISO_8601) formatted) or `null`, e.g., `${dateVariable}` |
| **Default Value** | – |
| **BPMN 2.0 Elements** | [User Task](../tasks/user-task.md) |

## elementVariable

| Property | Value |
|---|---|
| **Description** | The attribute specifies the process variable which will be set on each created instance, containing an element of the specified collection see [Multiple Instance](../tasks/task-markers.md#multiple-instance) for more information. |
| **Type** | `java.lang.String` |
| **Possible Values** | The name of a process variable as `java.lang.String` |
| **Default Value** | – |
| **BPMN 2.0 Elements** | [Multi Instance Loop Characteristics](../tasks/task-markers.md#multiple-instance) of Task, [Embedded Subprocess](../subprocesses/embedded-subprocess.md), [Call Activity](../subprocesses/call-activity.md), [Transaction Subprocess](../subprocesses/transaction-subprocess.md) |

## errorMessage

| Property | Value |
|---|---|
| **Description** | The attribute specifies a message to give further information about the error. When an error start event or boudary event catches the error the message will be saved as process variable if `errorMessageVariable` is configured. See [Error Events](../events/error-events.md) for more information. |
| **Type** | `java.lang.String` |
| **Possible Values** | The error message as`java.lang.String` |
| **Default Value** | – |
| **BPMN 2.0 Elements** | [Error](../events/error-events.md) |

## errorCodeVariable

| Property | Value |
|---|---|
| **Description** | The attribute specifies a process variable that holds the error code and the errorCodevariable will be set if an error has been received by the error start or boundary event, see [Error Events](../events/error-events.md) for more information. |
| **Type** | `java.lang.String` |
| **Possible Values** | The name of a process variable as `java.lang.String` |
| **Default Value** | – |
| **BPMN 2.0 Elements** | [Error Events](../events/error-events.md) |

## errorMessageVariable

| Property | Value |
|---|---|
| **Description** | The attribute specifies a process variable that holds the error message and the errorMessageVariable will be set if an error has been received by the error start or boundary event, see [Error Events](../events/error-events.md) for more information. |
| **Type** | `java.lang.String` |
| **Possible Values** | The name of a process variable as `java.lang.String` |
| **Default Value** | – |
| **BPMN 2.0 Elements** | [Error Events](../events/error-events.md) |

## escalationCodeVariable

| Property | Value |
|---|---|
| **Description** | The attribute specifies a process variable which will be set if an escalation has been received by an escalation start or boundary event, see [Escalation Events](../events/escalation-events.md) for more information. |
| **Type** | `java.lang.String` |
| **Possible Values** | The name of a process variable as `java.lang.String` |
| **Default Value** | – |
| **BPMN 2.0 Elements** | [Escalation Events](../events/escalation-events.md) |

## exclusive

| Property | Value |
|---|---|
| **Description** | The attribute specifies that jobs should be executed exclusively. See [Exclusive Jobs](../../../user-guide/process-engine/the-job-executor.md#exclusive-jobs) for more information. |
| **Type** | `java.lang.Boolean` |
| **Possible Values** | `true`, `false` |
| **Default Value** | `true` |
| **BPMN 2.0 Elements** | [Start Events](../events/start-events.md), [End Events](../events/index.md), [Intermediate Throw Events](../events/index.md), [Intermediate Catch Events](../events/index.md), Task, [Service Task](../tasks/service-task.md), [Send Task](../tasks/send-task.md), [User Task](../tasks/user-task.md), [Business Rule Task](../tasks/business-rule-task.md), [Script Task](../tasks/script-task.md), [Receive Task](../tasks/receive-task.md), [Manual Task](../tasks/manual-task.md), [Embedded Subprocess](../subprocesses/embedded-subprocess.md), [Call Activity](../subprocesses/call-activity.md), [Transaction Subprocess](../subprocesses/transaction-subprocess.md), [Parallel Gateway](../gateways/parallel-gateway.md), [Event Based Gateway](../gateways/event-based-gateway.md), [Inclusive Gateway](../gateways/inclusive-gateway.md), [Exclusive Gateway](../gateways/exclusive-gateway.md), [Multi Instance Loop Characteristics](../tasks/task-markers.md#multiple-instance), Boundary Event, [Message Boundary Event](../events/message-events.md#message-boundary-event), [Error Boundary Event](../events/error-events.md#error-boundary-event), [Timer Boundary Event](../events/timer-events.md#timer-boundary-event), [Escalation Boundary Event](../events/escalation-events.md#escalation-boundary-event), [Conditional Boundary Event](../events/conditional-events.md#conditional-boundary-event), [Signal Boundary Event](../events/signal-events.md#signal-boundary-event), [Cancel Boundary Event](../events/cancel-and-compensation-events.md#cancel-boundary-event) |

## expression

| Property | Value |
|---|---|
| **Description** | The attribute defines an expression which will be evaluated at runtime. |
| **Type** | `org.operaton.bpm.engine.delegate.Expression` |
| **Possible Values** | Expression, e.g., `${gender == 'male' ? 'Mr.' : 'Mrs.'}` or `#{printer.printMessage()}` |
| **Default Value** | – |
| **BPMN 2.0 Elements** | [Service Task](../tasks/service-task.md), [Business Rule Task](../tasks/business-rule-task.md), [Send Task](../tasks/send-task.md), Message Event Definition of [Message Intermediate Throwing Event](../events/message-events.md#message-intermediate-throwing-event) or [Message End Event](../events/message-events.md#message-end-event), [operaton:taskListener](./extension-elements.md#tasklistener), [operaton:executionListner](./extension-elements.md#executionlistener) |

## followUpDate

| Property | Value |
|---|---|
| **Description** | The attribute specifies the initial follow-up date of a [User Task](../tasks/user-task.md) when it is created. |
| **Type** | `org.operaton.bpm.engine.delegate.Expression` |
| **Possible Values** | An expression which evaluates to a `java.util.Date`, `java.util.String` ([ISO 8601](https://en.wikipedia.org/wiki/ISO_8601) formatted) or `null`, e.g., `${dateVariable}` |
| **Default Value** | – |
| **BPMN 2.0 Elements** | [User Task](../tasks/user-task.md) |

## formHandlerClass

| Property | Value |
|---|---|
| **Description** | The attribute specifies the class that will be called during the parsing of the form information of a [Start Event](../events/start-events.md) or [User Task](../tasks/user-task.md). |
| **Type** | `java.lang.String` |
| **Possible Values** | Fully qualified Java class name of a class which implements the `org.operaton.bpm.engine.impl.form.handler.StartFormHandler` or `org.operaton.bpm.engine.impl.form.handler.TaskFormHandler` interface, e.g., `org.operaton.bpm.MyUserTaskFormHandler` |
| **Default Value** | – |
| **BPMN 2.0 Elements** | Initial [Start Event](../events/start-events.md) of a Process, [User Task](../tasks/user-task.md) |

## formKey

| Property | Value |
|---|---|
| **Description** | The attribute specifies a form resource. See [task forms](../../../user-guide/task-forms/index.md) for more information. |
| **Type** | `java.lang.String` |
| **Possible Values** | A `java.lang.String` of a form resource which can be evaluated by the [Tasklist](../../../webapps/tasklist/index.md) |
| **Default Value** | – |
| **BPMN 2.0 Elements** | Initial [Start Event](../events/start-events.md) of a Process, [User Task](../tasks/user-task.md) |

## formRef

| Property | Value |
|---|---|
| **Description** | The attribute references an Operaton form definition by its key. See [task forms](../../../user-guide/task-forms/index.md) for more information. |
| **Type** | `java.lang.String` or `org.operaton.bpm.engine.delegate.Expression` |
| **Possible Values** | A `java.lang.String` or a `org.operaton.bpm.engine.delegate.Expression` which [Tasklist](../../../webapps/tasklist/index.md) can evaluate to display the referenced Operaton Form, e.g., myOperatonFormDefinitionKey or `${formKey}`. |
| **Default Value** | – |
| **BPMN 2.0 Elements** | Initial [Start Event](../events/start-events.md) of a Process, [User Task](../tasks/user-task.md) |

## formRefBinding

| Property | Value |
|---|---|
| **Description** | The attribute specifies which Operaton form definition version the activity references. If the value is `version`, the attribute [operaton:formRefVersion](./extension-attributes.md#formrefversion) is required. |
| **Type** | `java.lang.String` |
| **Possible Values** | `latest`, `deployment`, `version` |
| **Default Value** | `latest` |
| **BPMN 2.0 Elements** | Initial [Start Event](../events/start-events.md) of a Process, [User Task](../tasks/user-task.md) |

## formRefVersion

| Property | Value |
|---|---|
| **Description** | The attribute specifies which Operaton form definition version the activity references if the [operaton:formRefBinding](./extension-attributes.md#formrefbinding) is set to `version`. |
| **Type** | `java.lang.Integer` or `org.operaton.bpm.engine.delegate.Expression` |
| **Possible Values** | A concrete version of all deployed version numbers of the Operaton form definition as `java.lang.Integer` or an expression which evaluates to a `java.lang.Integer` e.g., `${versionToReference}` |
| **Default Value** | – |
| **BPMN 2.0 Elements** | Initial [Start Event](../events/start-events.md) of a Process, [User Task](../tasks/user-task.md) |

## historyTimeToLive

| Property | Value |
|---|---|
| **Description** | The attribute specifies the history time to live (in days) for the process definition. It is used within [History cleanup](../../../user-guide/process-engine/history/history-cleanup.md). |
| **Type** | `java.lang.Integer` or `java.lang.String` |
| **Possible Values** | Any non-negative integer number or string containing a time in days defined by the ISO-8601 date format. |
| **Default Value** | null - means that process definition history won't ever be removed during history cleanup run |
| **BPMN 2.0 Elements** | Process |

## initiator

| Property | Value |
|---|---|
| **Description** | The attribute specifies a process variable in which the user id of the process initiator is set. |
| **Type** | `java.lang.String` |
| **Possible Values** | A process variable name to save the process initiator |
| **Default Value** | – |
| **BPMN 2.0 Elements** | [Start Event](../events/start-events.md) of a Process |

## isStartableInTasklist

| Property | Value |
|---|---|
| **Description** | The attribute specifies whether the process is startable in Tasklist or not. |
| **Type** | `java.lang.Boolean` |
| **Possible Values** | `true`, `false` |
| **Default Value** | `true` |
| **BPMN 2.0 Elements** | Process |

## jobPriority

| Property | Value |
|---|---|
| **Description** | Specifies the priority a job receives that is created in the context of executing the given process element (e.g., a timer event, or in the case of [asyncBefore](./extension-attributes.md#asyncbefore) and [asyncAfter](./extension-attributes.md#asyncafter)). See the user guide on [Job Prioritization](../../../user-guide/process-engine/the-job-executor.md#job-prioritization) for details. |
| **Type** | A number in the range of a Java `long` value or `org.operaton.bpm.engine.delegate.Expression` |
| **Possible Values** | An expression must resolve to a valid Java `long` value. |
| **Default Value** | none |
| **BPMN 2.0 Elements** | [Start Events](../events/start-events.md), [End Events](../events/index.md), [Intermediate Throw Events](../events/index.md), [Intermediate Catch Events](../events/index.md), Task, [Service Task](../tasks/service-task.md), [Send Task](../tasks/send-task.md), [User Task](../tasks/user-task.md), [Business Rule Task](../tasks/business-rule-task.md), [Script Task](../tasks/script-task.md), [Receive Task](../tasks/receive-task.md), [Manual Task](../tasks/manual-task.md), [Embedded Subprocess](../subprocesses/embedded-subprocess.md), [Call Activity](../subprocesses/call-activity.md), [Transaction Subprocess](../subprocesses/transaction-subprocess.md), [Parallel Gateway](../gateways/parallel-gateway.md), [Inclusive Gateway](../gateways/inclusive-gateway.md), [Exclusive Gateway](../gateways/exclusive-gateway.md), [Multi Instance Loop Characteristics](../tasks/task-markers.md#multiple-instance), Process |

## mapDecisionResult

| Property | Value |
|---|---|
| **Description** | The attribute references which [built-in Decision Result Mapper](../../../user-guide/process-engine/decisions/bpmn-cmmn.md#predefined-mapping-of-the-decision-result) is used to pass the result of an evaluated decision to a process variable. It should be used in combination with [operaton:resultVariable](./extension-attributes.md#resultvariable). |
| **Type** | `java.lang.String` |
| **Possible Values** | singleEntry, singleResult, collectEntries, resultList |
| **Default Value** | resultList |
| **BPMN 2.0 Elements** | [Business Rule Task](../tasks/business-rule-task.md) |

## priority

| Property | Value |
|---|---|
| **Description** | The attribute specifies the initial priority of a [User Task](../tasks/user-task.md) when it is created. |
| **Type** | `org.operaton.bpm.engine.delegate.Expression` |
| **Possible Values** | An expression which evaluates to a `java.lang.Number` or a `java.lang.String` which represents a number or `null`, e.g., `${dateVariable}` |
| **Default Value** | – |
| **BPMN 2.0 Elements** | [User Task](../tasks/user-task.md) |

## taskPriority

| Property | Value |
|---|---|
| **Description** | The attribute specifies the initial priority of an [External Task](../tasks/service-task.md#external-tasks) when it is created. |
| **Type** | A number in the range of a Java `long` value or `org.operaton.bpm.engine.delegate.Expression` |
| **Possible Values** | An expression must resolve to a valid Java `long` value. |
| **Default Value** | 0 |
| **BPMN 2.0 Elements** | [Service Task](../tasks/service-task.md), [Message End Event](../events/message-events.md#message-end-event), [Message Intermediate Throwing Event](../events/message-events.md#message-intermediate-throwing-event), [Business Rule Task](../tasks/business-rule-task.md#implementing-as-an-external-task), [Send Task](../tasks/send-task.md), Process |

## resource

| Property | Value |
|---|---|
| **Description** | The attribute specifies an external resource. The resource can be part of the deployment or exists in the classpath. To specify the type of resource, a URL scheme like prefix `deployment://` resp. `classpath://` can be supplied. If the scheme is omitted, it is assumed that the resource exists in the classpath. |
| **Type** | `java.lang.String` or `org.operaton.bpm.engine.delegate.Expression` |
| **Possible Values** | The path to a resource or an expression which returns the path. Optional the path can start with an URL like scheme `classpath://` or `deployment://` to specify where to find the resource. If omitted the resource is assumed to exists in the classpath. |
| **Default Value** | – |
| **BPMN 2.0 Elements** | [Script Task](../tasks/script-task.md) |


## resultVariable

| Property | Value |
|---|---|
| **Description** | The attribute specifies the process variable to save the return value of a [operaton:expression](./extension-attributes.md#expression). <br/>Note that when you use `operaton:resultVariable` in a multi-instance construct, for example in a multi-instance subprocess, the result variable is overwritten every time the task completes, unless the variable is a [local variable](../../../user-guide/process-engine/variables.md#variable-scopes-and-variable-visibility) in the scope of the multi-instance construct. This can lead to seemingly random behavior. <br/> This is a known issue. As a workaround, a local variable can be declared by adding an [execution listener](../../../user-guide/process-engine/delegation-code.md#execution-listener) to the subprocess' start event that initializes the variable as `null`. |
| **Type** | `java.lang.String` |
| **Possible Values** | The name of a process variable to save the return value |
| **Default Value** | – |
| **BPMN 2.0 Elements** | [Service Task](../tasks/service-task.md), [Business Rule Task](../tasks/business-rule-task.md), [Script Task](../tasks/script-task.md), [Send Task](../tasks/send-task.md), Message Event Definition of [Message Intermediate Throwing Event](../events/message-events.md#message-intermediate-throwing-event) or [Message End Event](../events/message-events.md#message-end-event), |

## versionTag

| Property | Value |
|---|---|
| **Description** | The attribute specifies a version tag for the process definition. |
| **Type** | `java.lang.String` |
| **Possible Values** | Any value that has a meaning as version tag for the process definition. **Note:** Sorting by versionTag is string based. The version will not be interpreted. As an example, the sorting could return v0.1.0, v0.10.0, v0.2.0. |
| **Default Value** | – |
| **BPMN 2.0 Elements** | Process |

## topic

| Property | Value |
|---|---|
| **Description** | The attribute specifies the topic of an external task instance. The task is going to be offered to workers polling for that topic. It is only relevant when [operaton:type](./extension-attributes.md#type) is set to `external`. |
| **Type** | `java.lang.String` or `org.operaton.bpm.engine.delegate.Expression` |
| **Possible Values** | Any value that has a meaning as a topic identifier as `java.lang.String` or an expression which evaluates to a `java.lang.String`, e.g. `${topicName}` |
| **Default Value** | – |
| **BPMN 2.0 Elements** | [Service Task](../tasks/service-task.md), [Message End Event](../events/message-events.md#message-end-event), [Message Intermediate Throwing Event](../events/message-events.md#message-intermediate-throwing-event), [Business Rule Task](../tasks/business-rule-task.md#implementing-as-an-external-task), [Send Task](../tasks/send-task.md) |


## type

| Property | Value |
|---|---|
| **Description** | The attribute specifies which built-in task implementation to use. Currently an email, a shell service, and an external task exists. |
| **Type** | `java.lang.String` |
| **Possible Values** | `external`, `mail`, `shell` |
| **Default Value** | – |
| **BPMN 2.0 Elements** | [Service Task](../tasks/service-task.md), [Message End Event](../events/message-events.md#message-end-event), [Message Intermediate Throwing Event](../events/message-events.md#message-intermediate-throwing-event), [Business Rule Task](../tasks/business-rule-task.md#implementing-as-an-external-task), [Send Task](../tasks/send-task.md) |

## variableMappingClass

| Property | Value |
|---|---|
| **Description** | The attribute specifies which Java class will be executed at runtime to map the input and output variables for a call activity. The stated class must implement the [Delegate Variable Mapping](../../../user-guide/process-engine/delegation-code.md#delegate-variable-mapping) interface. |
| **Type** | `java.lang.String` |
| **Possible Values** | Fully qualified Java class name of a class which implements the [Delegate Variable Mapping](../../../user-guide/process-engine/delegation-code.md#delegate-variable-mapping) interface, e.g., `org.operaton.bpm.MyVariableMappingDelegate` |
| **Default Value** | – |
| **BPMN 2.0 Elements** | [Call Activity](../subprocesses/call-activity.md) |


## variableMappingDelegateExpression

| Property | Value |
|---|---|
| **Description** | The attribute allows specification of an expression which must resolve to an object that implements the corresponding interface [Delegate Variable Mapping](../../../user-guide/process-engine/delegation-code.md#delegate-variable-mapping). |
| **Type** | `org.operaton.bpm.engine.delegate.Expression` |
| **Possible Values** | Expression which evaluates to a Java class that implements the [Delegate Variable Mapping](../../../user-guide/process-engine/delegation-code.md#delegate-variable-mapping) interface, e.g., `${myVariableMapping}`. |
| **Default Value** | – |
| **BPMN 2.0 Elements** | [Call Activity](../subprocesses/call-activity.md) |

## variableName

| Property | Value |
|---|---|
| **Description** | The attribute allows to specify a variable name on which a condition of a conditional event should be evaluated exclusively. |
| **Type** | `java.lang.String` |
| **Possible Values** | The name of a process variable on which a condition should be evaluated after a change happens. |
| **Default Value** | – |
| **BPMN 2.0 Elements** | [Conditional Event](../events/conditional-events.md) |

## variableEvents

| Property | Value |
|---|---|
| **Description** | The attribute allows to specify a comma separated list of variable change events. These events specify the variable change events on which a condition of a conditional event should be evaluated exclusively. |
| **Type** | `java.lang.String` |
| **Possible Values** | A comma separated list of variable change events. Variable change events are: create, update and delete. |
| **Default Value** | – |
| **BPMN 2.0 Elements** | [Conditional Event](../events/conditional-events.md) |
