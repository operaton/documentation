---

title: 'Extension Elements'
sidebar_position: 10

---

The following elements are extension elements in the `operaton` namespace `http://operaton.org/schema/1.0/bpmn`.


## connector

| Property | Value |
|---|---|
| **Description** | The configuration of an Operaton connector. |
| **Attributes** | – |
| **Constraints** | The [operaton:connectorId](./extension-elements.md#connectorid) child element is required and must identify a connector implementation known to the process engine |
| **Parent elements** | [Service Task](../tasks/service-task.md), [Business Rule Task](../tasks/business-rule-task.md), [Send Task](../tasks/send-task.md), Message Event Definition of [Message Intermediate Throwing Event](../events/message-events.md#message-intermediate-throwing-event) or [Message End Event](../events/message-events.md#message-end-event), |
| **Child elements** | [operaton:inputOutput](./extension-elements.md#inputoutput), [operaton:connectorId](./extension-elements.md#connectorid) |


## connectorId

| Property | Value |
|---|---|
| **Description** | The unique identifier of the connector type to instantiate. |
| **Attributes** | – |
| **Constraints** | The connector type has to be known to the process engine |
| **Parent elements** | [operaton:connector](./extension-elements.md#connector) |
| **Child elements** | – |


## constraint

| Property | Value |
|---|---|
| **Description** | Metadata of an individual validation constraint for a form field (see [Form Field Validation](../../../user-guide/task-forms/index.md#form-field-validation)). |
| **Attributes** | `name`: The name of the form field constraint type<br/>`config`: The configuration of the form field constraint type |
| **Constraints** | The `name` attribute must be one of the known validators (`required`, `minlength`, `maxlength`, `min`, `max`, `readonly` or `validator`) |
| **Parent elements** | [operaton:validation](./extension-elements.md#validation) |
| **Child elements** | – |


## entry

| Property | Value |
|---|---|
| **Description** | A single entry of a map structure. The value can be a constant, expression, script, list or another map. |
| **Attributes** | `key`: The key of the entry in the map. Can be a string or an expression. |
| **Constraints** | The `key` attribute is required |
| **Parent elements** | [operaton:map](./extension-elements.md#map) |
| **Child elements** | [operaton:list](./extension-elements.md#list), [operaton:map](./extension-elements.md#map), [operaton:script](./extension-elements.md#script) |

## errorEventDefinition

| Property | Value |
|---|---|
| **Description** | Definition of an error event that can be triggered by an expression. This element extends the [errorEventDefinition](../events/error-events.md#defining-an-error) element from the bpmn namespace inheriting all of its attributes: `id`, `errorRef` |
| **Attributes** | `expression`: An expression that will trigger the error if it evaluates to `true`. |
| **Constraints** | The `errorRef` attribute is required |
| **Parent elements** | [Service Task](../tasks/service-task.md) of type `external` |
| **Child elements** | – |

## executionListener

| Property | Value |
|---|---|
| **Description** | Add an execution listener to an event. |
| **Attributes** | `event`: The type of the event for which the listener is called<br/>`class`: see [operaton:class](./extension-attributes.md#class)<br/>`expression`: see [operaton:expression](./extension-attributes.md#expression)<br/>`delegateExpression`: see [operaton:delegateExpression](./extension-attributes.md#delegateexpression) |
| **Constraints** | The `event` attribute is required (except for transitions) and must be one of the task events: `start` or `end`<br/>One of the attributes `class`, `expression` or `delegateExpression` is mandatory |
| **Parent elements** | Process, Task, [Service Task](../tasks/service-task.md), [Send Task](../tasks/send-task.md), [User Task](../tasks/user-task.md), [Business Rule Task](../tasks/business-rule-task.md), [Script Task](../tasks/script-task.md), [Receive Task](../tasks/receive-task.md), [Manual Task](../tasks/manual-task.md), [Exclusive Gateway](../gateways/exclusive-gateway.md), [Sequence Flow](../gateways/sequence-flow.md), [Parallel Gateway](../gateways/parallel-gateway.md), [Inclusive Gateway](../gateways/inclusive-gateway.md), [Event Based Gateway](../gateways/event-based-gateway.md), [Start Event](../events/start-events.md), [Intermediate Catch Event](../events/index.md), [Intermediate Throw Event](../events/index.md), [End Events](../events/index.md), [Boundary Events](../events/index.md), [Embedded Subprocess](../subprocesses/embedded-subprocess.md), [Call Activity](../subprocesses/call-activity.md), [Event Subprocess](../subprocesses/event-subprocess.md), [Transaction Subprocess](../subprocesses/transaction-subprocess.md) |
| **Child elements** | [operaton:field](./extension-elements.md#field), [operaton:script](./extension-elements.md#script) |

## expression

| Property | Value |
|---|---|
| **Description** | Defines an expression to inject in delegated classes (see [Field Injection](../../../user-guide/process-engine/delegation-code.md#field-injection)). |
| **Attributes** | – |
| **Text Content** | The expression to inject |
| **Constraints** | – |
| **Parent elements** | [operaton:field](./extension-elements.md#field) |
| **Child elements** | – |

## failedJobRetryTimeCycle

| Property | Value |
|---|---|
| **Description** | Defines the custom retry schedule for a failed job (see [Failed Jobs](../../../user-guide/process-engine/the-job-executor.md#failed-jobs)). |
| **Attributes** | – |
| **Text Content** | The retry time cycle value or expression |
| **Constraints** | The configuration follows the [ISO 8601 standard for repeating time intervals](http://en.wikipedia.org/wiki/ISO_8601#mwAzg) |
| **Parent elements** | Task, [Service Task](../tasks/service-task.md), [Send Task](../tasks/send-task.md), [User Task](../tasks/user-task.md), [Business Rule Task](../tasks/business-rule-task.md), [Script Task](../tasks/script-task.md), [Receive Task](../tasks/receive-task.md), [Timer Start Event](../events/timer-events.md#timer-start-event), [Timer Intermediate Catching Event](../events/timer-events.md#timer-intermediate-catching-event), [Timer Boundary Event](../events/timer-events.md#timer-boundary-event), [Intermediate Signal Throw Event](../events/signal-events.md), [Embedded Subprocess](../subprocesses/embedded-subprocess.md), [Call Activity](../subprocesses/call-activity.md), [Transaction Subprocess](../subprocesses/transaction-subprocess.md), [Multi Instance Loop Characteristics](../tasks/task-markers.md#multiple-instance) |
| **Child elements** | – |

## field

| Property | Value |
|---|---|
| **Description** | Defines the value to inject in delegated classes (see [Field Injection](../../../user-guide/process-engine/delegation-code.md#field-injection)). |
| **Attributes** | `name`: The name of the field<br/>`expression`: The value of the field as expression<br/>`stringValue`: The value of the field as String |
| **Constraints** | Only one attribute of `stringValue` and `expression` or one of the child elements `string` and `expression` can be used |
| **Parent elements** | [Service Task](../tasks/service-task.md), [Business Rule Task](../tasks/business-rule-task.md), [Send Task](../tasks/send-task.md), Message Event Definition of [Message Intermediate Throwing Event](../events/message-events.md#message-intermediate-throwing-event) or [Message End Event](../events/message-events.md#message-end-event), [operaton:taskListener](./extension-elements.md#tasklistener), [operaton:executionListner](./extension-elements.md#executionlistener) |
| **Child elements** | [operaton:expression](./extension-elements.md#expression), [operaton:string](./extension-elements.md#string) |

## formData

| Property | Value |
|---|---|
| **Description** | Metadata to define fields of a form, which are used to generate task forms (see [Generated Task Forms](../../../user-guide/task-forms/index.md#generated-task-forms)). |
| **Attributes** | – |
| **Constraints** | – |
| **Parent elements** | [Start Event](../events/start-events.md), [User Task](../tasks/user-task.md) |
| **Child elements** | [operaton:formField](./extension-elements.md#formfield) |

## formField

| Property | Value |
|---|---|
| **Description** | Metadata to define a single form field (see [Generated Task Forms](../../../user-guide/task-forms/index.md#generated-task-forms)). |
| **Attributes** | `id`: The id of the form field, corresponding to the name of a process variable<br/>`label`: The label to be displayed next to the form field<br/>`type`: The type of the form field<br/>`datePattern`: The pattern of a date type form field<br/>`defaultValue`: The value to be used as a default (pre-selection) for the field |
| **Constraints** | The attribute `id` may not be empty<br/>The attribute `type` can be one of the known form field types (`string`, `long`, `boolean`, `date` or `enum`) or a custom one<br/>The attribute `datePattern` can only be used if the `type` attribute is set to `date`<br/>The child element `operaton:properties` is only allowed once<br/>The child element `operaton:validation` is only allowed once<br/>The child elements `operaton:values` can only be used if the `type` attribute is set to `enum` |
| **Parent elements** | [operaton:formData](./extension-elements.md#formdata) |
| **Child elements** | [operaton:properties](./extension-elements.md#properties), [operaton:validation](./extension-elements.md#validation), [operaton:value](./extension-elements.md#value) |

## formProperty

| Property | Value |
|---|---|
| **Description** | Metadata to define a form field (**Deprecated**, use [operaton:formData](./extension-elements.md#formdata)). |
| **Attributes** | `id`: The key used to submit the property through the API<br/>`name`: The display label of the property<br/>`type`: The type of the property<br/>`required`: True if the form field is required (default: `false`)<br/>`readable`: True if the form field is readable and will be displayed (default: `true`)<br/>`writeable`: True if the form field is writeable (default: `true`)<br/>`variable`: Specifies the process variable on which the variable is mapped<br/>`expression`: Specifies an expression that maps the property, e.g., `${street.address}`<br/>`datePattern`: The pattern of a date type form field<br/>`default`: The default value or expression of the property |
| **Constraints** | The `id` attribute is required<br/>The attribute `type` can be one of the known types (`string`, `long`, `boolean`, `date` or `enum`) or a custom one<br/>The attribute `datePattern` can only be used if the `type` attribute is set to `date`<br/>The child elements `operaton:values` can only be used if the `type` attribute is set to `enum` |
| **Parent elements** | [Start Event](../events/start-events.md), [User Task](../tasks/user-task.md) |
| **Child elements** | [operaton:value](./extension-elements.md#value) |

## in

| Property | Value |
|---|---|
| **Description** | The element specifies variables which should be passed to the subprocess, see [passing variables](../subprocesses/call-activity.md#passing-variables) for more information. |
| **Attributes** | `source`: A name of a process variable to be passed in<br/>`sourceExpression`: An expression to be evaluated and passed in<br/>`variables`: Can be set to `all` to pass all process variables in<br/>`target`: Name of the process variable inside the subprocess instance<br/>`local`: Can be set to `true` to only pass local variables of the execution that executes the call activity.<br/>`businessKey`: Set the business key of the subprocess process instance |
| **Constraints** | Only one of the attributes `source`, `sourceExpression`, `variables` or `businessKey` can be used<br/>The attribute `target` is required if the `source` or `sourceExpression` attribute is used |
| **Parent elements** | [Call Activity](../subprocesses/call-activity.md), [Signal Events (in Intermediate and End Throwing Events)](../events/signal-events.md) |
| **Child elements** | – |


## inputParameter

| Property | Value |
|---|---|
| **Description** | An single input mapping for the activity. If the element has no child element, the text content of this element is mapped into the activity. The text content can be a constant string value or an expression. If no child element or text content exists, the variable inside the activity is set to the special value `null`. |
| **Attributes** | `name`: The name of the variable inside the activity. |
| **Constraints** | The `name` attribute is required.<br/>The element can have one child element, a constant string or an expression as text content. |
| **Parent elements** | [operaton:inputOutput](./extension-elements.md#inputoutput) |
| **Child elements** | [operaton:list](./extension-elements.md#list), [operaton:map](./extension-elements.md#map), [operaton:script](./extension-elements.md#script) |


## inputOutput

| Property | Value |
|---|---|
| **Description** | The element describes an input/output mapping for the activity. |
| **Attributes** | – |
| **Constraints** | – |
| **Parent elements** | [All Tasks](../tasks/index.md), [All Events](../events/index.md) (except Start and Boundary Events), [Call Activity](../subprocesses/call-activity.md), [Embedded Subprocess](../subprocesses/embedded-subprocess.md), [Transaction Subprocess](../subprocesses/transaction-subprocess.md), [operaton:connector](./extension-elements.md#connector) |
| **Child elements** | [operaton:inputParameter](./extension-elements.md#inputparameter), [operaton:outputParameter](./extension-elements.md#outputparameter) |


## list

| Property | Value |
|---|---|
| **Description** | A list structure. If the list contains multiple values, they should be added as text content of child elements. Which child elements are used is arbitrary, e.g.,: `<br/> <operaton:list><br/> <operaton:value>one</operaton:value><br/> <operaton:value>two</operaton:value><br/> <operaton:value>three</operaton:value><br/> </operaton:list>`<br/> A [operaton:script](./extension-elements.md#script) element can also be used as a list element. The return value of the script is added to the list. Furthermore, lists can contain nested lists and maps. |
| **Attributes** | – |
| **Constraints** | Multiple values have to be encapsulated in child elements. |
| **Parent elements** | [operaton:inputParameter](./extension-elements.md#inputparameter), [operaton:outputParameter](./extension-elements.md#outputparameter), [operaton:list](./extension-elements.md#list), [operaton:entry](./extension-elements.md#entry) |
| **Child elements** | Any child element, [operaton:list](./extension-elements.md#list), [operaton:map](./extension-elements.md#map) |


## map

| Property | Value |
|---|---|
| **Description** | A map structure. The entries can be constants, expressions, scripts, nested maps and lists. |
| **Attributes** | – |
| **Constraints** | – |
| **Parent elements** | [operaton:inputParameter](./extension-elements.md#inputparameter), [operaton:outputParameter](./extension-elements.md#outputparameter), [operaton:list](./extension-elements.md#list), [operaton:entry](./extension-elements.md#entry) |
| **Child elements** | [operaton:entry](./extension-elements.md#entry) |



## out

| Property | Value |
|---|---|
| **Description** | The element specifies variables which should be passed back from the subprocess, see [passing variables](../subprocesses/call-activity.md#passing-variables) for more information. |
| **Attributes** | `source`: A name of a process variable to be passed back<br/>`sourceExpression`: An expression to be evaluated and passed back<br/>`variables`: Can be set to `all` to pass all subprocess variables back<br/>`target`: Name of the process variable inside the subprocess instance<br/>`local`: Can be set to `true` to pass variables from the called case/process instance to local variables of the execution executing the call activity. |
| **Constraints** | Only one of the attributes `source`, `sourceExpression` or `variables` can be used<br/>The attribute `target` is required if the `source` or `sourceExpression` attribute is used |
| **Parent elements** | [Call Activity](../subprocesses/call-activity.md) |
| **Child elements** | – |


## outputParameter

| Property | Value |
|---|---|
| **Description** | An single output mapping for the activity. If the element has no child element, the text content of this element is mapped out of the activity. The text content can be a constant string value or an expression. If no child element or text content exists, the variable outside of the activity is set to the special value `null`. |
| **Attributes** | `name`: The name of the variable outside of the activity. |
| **Constraints** | The `name` attribute is required.<br/>The element can have one child element, a constant string or an expression as text content. |
| **Parent elements** | [operaton:inputOutput](./extension-elements.md#inputoutput) |
| **Child elements** | [operaton:list](./extension-elements.md#list), [operaton:map](./extension-elements.md#map), [operaton:script](./extension-elements.md#script) |


## potentialStarter

| Property | Value |
|---|---|
| **Description** | Defines which users or groups can start the process. |
| **Attributes** | – |
| **Constraints** | – |
| **Parent elements** | Process |
| **Child elements** | resourceAssignmentExpression |

## properties

| Property | Value |
|---|---|
| **Description** | A key value list of properties which be can be interpreted freely. |
| **Attributes** | – |
| **Constraints** | – |
| **Parent elements** | Base Element, [operaton:formField](./extension-elements.md#formfield) |
| **Child elements** | [operaton:property](./extension-elements.md#property) |

## property

| Property | Value |
|---|---|
| **Description** | A key value pair which can be interpreted freely. |
| **Attributes** | `id`: The id of the form field property<br/>`name`: The name of the property<br/>`value`: The value of the property |
| **Constraints** | If the property belongs to a `operaton:formField` extension element, only the attributes `id` and `value` are used.<br/>If the parent `operaton:properties` element is directly added as an extension element, for example by the Operaton Modeler, only the attributes `name` and `value` are used. |
| **Parent elements** | [operaton:properties](./extension-elements.md#properties) |
| **Child elements** | – |


## script

| Property | Value |
|---|---|
| **Description** | A script element. The script is executed and the return value is used as mapping value. |
| **Attributes** | `scriptFormat`: The format identifier, normally the language of the script source code<br/>`resource`: equivalent to [operaton:resource](./extension-attributes.md#resource) |
| **Constraints** | The `scriptFormat` attribute is required |
| **Parent elements** | [operaton:inputParameter](./extension-elements.md#inputparameter), [operaton:outputParameter](./extension-elements.md#outputparameter), [operaton:entry](./extension-elements.md#entry), [operaton:list](./extension-elements.md#list), [operaton:executionListener](./extension-elements.md#executionlistener), [operaton:taskListener](./extension-elements.md#tasklistener) |
| **Child elements** | – |


## string

| Property | Value |
|---|---|
| **Description** | Defines a String value to inject in delegated classes (see [Field Injection](../../../user-guide/process-engine/delegation-code.md#field-injection)). |
| **Attributes** | – |
| **Text Content** | The String value to inject |
| **Constraints** | – |
| **Parent elements** | [operaton:field](./extension-elements.md#field) |
| **Child elements** | – |

## taskListener

| Property | Value |
|---|---|
| **Description** | Adds a task listener to a task event. |
| **Attributes** | `event`: The type of the event for which the listener is called<br/>`class`: see [operaton:class](./extension-attributes.md#class)<br/>`expression`: see [operaton:expression](./extension-attributes.md#expression)<br/>`delegateExpression`: see [operaton:delegateExpression](./extension-attributes.md#delegateexpression)<br/>`id`: The id of the task listener in the parent scope, only required when `event` is set to `timeout` |
| **Constraints** | The `event` attribute is required and must be one of the task events: `create`, `assignment`, `update`, `complete`, `delete` or `timeout`<br/>One of the attributes `class`, `expression` or `delegateExpression` is mandatory<br/>If the attribute `event` is set to `timeout`, the attribute `id` and exactly one child element of type [timerEventDefinition](../events/timer-events.md#defining-a-timer) are mandatory |
| **Parent elements** | [User Task](../tasks/user-task.md) |
| **Child elements** | [operaton:field](./extension-elements.md#field), [operaton:script](./extension-elements.md#script), [timerEventDefinition](../events/timer-events.md#defining-a-timer) |

## validation

| Property | Value |
|---|---|
| **Description** | Metadata to define a list of validation constraints for form fields (see [Form Field Validation](../../../user-guide/task-forms/index.md#form-field-validation)). |
| **Attributes** | – |
| **Constraints** | – |
| **Parent elements** | [operaton:formField](./extension-elements.md#formfield) |
| **Child elements** | [operaton:constraint](./extension-elements.md#constraint) |

## value

| Property | Value |
|---|---|
| **Description** | Possible values of a form field with the type `enum`. |
| **Attributes** | `id`: The id of the value<br/>`name`: The name of the value |
| **Constraints** | – |
| **Parent elements** | [operaton:formField](./extension-elements.md#formfield), [operaton:formProperty](./extension-elements.md#formproperty) |
| **Child elements** | – |
