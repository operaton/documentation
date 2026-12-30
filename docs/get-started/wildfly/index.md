---

title: 'WildFly'
sidebar_position: 4
description: 'Build a process application, deploy it as a WAR to the Operaton distribution for WildFly and work on its user tasks in Tasklist.'

---
# Get started with Operaton and WildFly

This tutorial guides you through your first process application on the Operaton distribution for [WildFly](https://www.wildfly.org/). In this setup, the process engine runs as a shared engine inside the application server. Your process application is a regular WAR file that contains the processes and the Java code they call. The engine and the web applications Cockpit, Tasklist and Admin are already part of the distribution.

**Target audience:** you know the basics of Java and Maven. Experience with Jakarta EE or WildFly helps, but is not required.

You will:

1. [Install and start the distribution](./install.md) for WildFly.
1. [Set up a process application](./project-setup.md) as a Maven project.
1. [Model the process and implement a service task](./model.md) with a Java delegate.
1. [Deploy the process application](./deploy.md) and complete a process instance in Tasklist.

The process checks an incoming document. Contracts and legal documents need a manual review, all other documents are approved automatically:

```
Document received -> Check document -> Review needed? -yes-> Review document -> Document processed
                                                     -no--------------------->
```

## Prerequisites

* Java 17 or higher, see the [supported environments](/docs/documentation/introduction/supported-environments/#java-runtime)
* [Apache Maven](https://maven.apache.org/) 3.9 or higher
* the [Operaton Modeler](/docs/documentation/modeling-bpmn/)
* an IDE for Java, for example Eclipse, IntelliJ IDEA or Visual Studio Code

:::note[Shared engine]
With a shared engine, several process applications run on one engine that the application server provides. Read [Architecture](/docs/documentation/introduction/architecture) to compare this setup with an engine embedded in your application, as in the [Spring Boot tutorial](../spring-boot/index.md).
:::
