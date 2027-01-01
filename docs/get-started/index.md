---
sidebar_position: 1
---
# Get started with Operaton

Operaton is an open source platform for workflow and decision automation. You model processes in BPMN 2.0 and decisions in DMN 1.3, and the Operaton engine executes them. You can run it as a standalone server or embed it in your own Java application.

This page helps you pick a starting point, lists what you need, and shows how to get a running engine in a few minutes.

## Prerequisites

* **Java 17 or higher.** We recommend an LTS version, preferably Java 21 or 25. Check your version with `java -version`. See the [supported environments](/docs/documentation/introduction/supported-environments/#java-runtime) for details.
* **[Operaton Modeler](/docs/documentation/installation/operaton-modeler)** to create BPMN and DMN models.
* **Maven or Gradle**, if you want to build your own application.
* **Docker** (optional), if you want to run Operaton without installing it locally.

## Choose your path

| You want to… | Start here |
|---|---|
| Create a new Spring Boot project with Operaton in seconds | [start.operaton.org](https://start.operaton.org) |
| Try Operaton without writing code, with a standalone engine and web apps | [Run Operaton in 5 minutes](#option-2-run-operaton-in-5-minutes) |
| Learn the basics step by step: model, deploy and run a process | [Quick Start tutorial](./quick-start/index.md) |
| Embed the engine in a Spring Boot application | [Spring Boot tutorial](./spring-boot/index.md) |
| Deploy a process application to the WildFly application server | [WildFly tutorial](./wildfly/index.md) |
| Automate decisions with DMN decision tables | [DMN tutorial](./dmn/index.md) |
| Add Operaton dependencies to an existing build | [Maven coordinates](apache-maven.md) |

## Option 1: Generate a project with start.operaton.org

[Operaton Starter](https://start.operaton.org) generates a project that builds and starts on first run. Choose a project type and build system, enter your Group ID and Artifact ID, and download the archive. The site also has a gallery of runnable examples.

Unpack the archive and start the application. For a Maven-based process application:

```sh
./mvnw spring-boot:run
```

Then open [http://localhost:8080](http://localhost:8080). More options, such as the command line and the REST API, are described in [Operaton Starter](/docs/documentation/user-guide/process-applications/operaton-starter).

## Option 2: Run Operaton in 5 minutes

Operaton Run is a ready-to-use distribution with the engine, the REST API and the web applications (Cockpit, Tasklist and Admin).

**With Docker:**

```sh
docker run -d --name operaton -p 8080:8080 operaton/operaton:latest
```

**Without Docker:** download the Operaton Run distribution from the [latest release](https://github.com/operaton/operaton/releases/latest), unpack it, and run `start.sh` (Linux, macOS) or `start.bat` (Windows).

Open [http://localhost:8080](http://localhost:8080) and log in with the demo user `demo` / `demo`. The REST API is available at `http://localhost:8080/engine-rest`.

:::caution
The default configuration is for trying Operaton out. Before you use Operaton Run in production, read [Operaton Run](/docs/documentation/user-guide/operaton-bpm-run) and the [security instructions](/docs/documentation/user-guide/security).
:::

## Tutorials

### [Quick Start (Java / JS)](./quick-start/index.md)

Model a BPMN 2.0 process in the Operaton Modeler, implement a service task with a Java or JavaScript external task worker, add a user task and a gateway, and integrate a DMN decision. Deploy it all to Operaton Run.

### [Spring Boot](./spring-boot/index.md)

Build a Spring Boot application with an embedded Operaton engine and web applications, model a process, and configure the engine.

### [WildFly](./wildfly/index.md)

Install the Operaton distribution for WildFly, build a process application with a Java delegate, deploy it as a WAR and complete a user task in Tasklist.

### [DMN](./dmn/index.md)

Create a DMN 1.3 decision table and a decision requirements graph, package them as a web application, and deploy them to Apache Tomcat.

## Where to go next

* [Documentation](/docs/documentation/): user guide, reference and installation guides.
* [Examples](/docs/documentation/examples/): runnable example projects.
* [Migrating from Camunda 7](/docs/documentation/update/camunda-to-operaton): Operaton is a fork of Camunda 7.
* [Forum](https://forum.operaton.org): ask questions and get help from the community.
