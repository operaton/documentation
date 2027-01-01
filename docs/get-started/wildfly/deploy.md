---

title: 'Deploy and Run'
sidebar_position: 40
description: 'Deploy the process application to WildFly, start process instances and complete the user task in Tasklist.'

---
# Deploy and Run (4/4)

## Build and deploy

Build the WAR file:

```sh
mvn package
```

Copy `target/document-approval.war` to the deployment folder of WildFly:

```sh
# Linux, macOS
cp target/document-approval.war $WILDFLY_HOME/standalone/deployments/

# Windows
copy target\document-approval.war %WILDFLY_HOME%\standalone\deployments\
```

WildFly deploys the WAR automatically. The server log shows that the process application registered its process with the engine:

```
ENGINE-07021 ProcessApplication 'document-approval' registered for DB deployments [...]. Will execute process definitions
        document-approval[version: 1, id: document-approval:1:...]
WFLYSRV0010: Deployed "document-approval.war" (runtime-name : "document-approval.war")
```

To deploy a new version after a change, build again and copy the WAR again. WildFly redeploys it, and the engine deploys changed processes as a new version.

## Check the deployment in Cockpit

Open [Cockpit](http://localhost:8080/operaton/app/cockpit/) and log in as `demo` / `demo`. The process **Document Approval** is listed on the dashboard under *Processes*.

## Start process instances

Start two process instances with the REST API, one for an invoice and one for a contract:

```sh
curl -X POST http://localhost:8080/engine-rest/process-definition/key/document-approval/start \
  -H "Content-Type: application/json" \
  -d '{"variables": {"documentType": {"value": "invoice", "type": "String"}}}'

curl -X POST http://localhost:8080/engine-rest/process-definition/key/document-approval/start \
  -H "Content-Type: application/json" \
  -d '{"variables": {"documentType": {"value": "contract", "type": "String"}}}'
```

The invoice does not need a review: its process instance ends immediately. The contract waits in the user task *Review document*. In Cockpit, the process shows one running instance.

You can also start the process in Tasklist with *Start process*. The process then starts without the `documentType` variable and needs no review.

## Complete the user task

Open [Tasklist](http://localhost:8080/operaton/app/tasklist/). The task **Review document** is in the filter *My Tasks*, as it is assigned to `demo`. Select it and click *Complete*. The process instance ends, and Cockpit shows no running instance anymore. The history of both instances remains available.

:::note[Forms]
The user task has no form, so Tasklist shows a generic form, in which you can add variables, and the *Complete* button. Read [User Task Forms](/docs/documentation/user-guide/task-forms/) to add a form, for example an Operaton Form created in the Operaton Modeler.
:::

## Next steps

* Use CDI beans in your process application, see [CDI and Jakarta EE Integration](/docs/documentation/user-guide/cdi-java-ee-integration/).
* Learn more about [process applications](/docs/documentation/user-guide/process-applications/).
* Configure the distribution, for example the database, in the [installation guide for WildFly](/docs/documentation/installation/full/wildfly/).
* The [WildFly example](https://github.com/operaton/operaton-examples/tree/main/examples/platform-integration/distribution-wildfly) in the Operaton examples repository shows the same kind of process application with a PostgreSQL database and an integration test.
