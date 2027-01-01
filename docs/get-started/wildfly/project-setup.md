---

title: 'Set Up a Process Application'
sidebar_position: 20
description: 'Create a Maven project for a process application that runs on the Operaton distribution for WildFly.'

---
# Set Up a Process Application (2/4)

A process application is a WAR file that the engine recognizes as such. It needs three things: a process application class, a `META-INF/processes.xml` file and the engine API on the compile classpath.

## Create the Maven project

Create a folder `document-approval` with this structure:

```
document-approval
|-- pom.xml
`-- src/main
    |-- java/org/example/documentapproval
    |   `-- DocumentApprovalApplication.java
    |-- resources/META-INF
    |   `-- processes.xml
    `-- webapp/WEB-INF
        `-- jboss-deployment-structure.xml
```

## pom.xml

The project builds a WAR file. The Operaton bill of materials (BOM) manages the versions of the Operaton artifacts. The engine and the Servlet API are `provided`: the distribution contains them, so they must not be packaged into the WAR.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
  <modelVersion>4.0.0</modelVersion>

  <groupId>org.example</groupId>
  <artifactId>document-approval</artifactId>
  <version>1.0.0-SNAPSHOT</version>
  <packaging>war</packaging>

  <properties>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
    <maven.compiler.release>17</maven.compiler.release>
    <!-- use the version of the distribution you installed -->
    <operaton.version>2.2.3</operaton.version>
  </properties>

  <dependencyManagement>
    <dependencies>
      <dependency>
        <groupId>org.operaton.bpm</groupId>
        <artifactId>operaton-bom</artifactId>
        <version>${operaton.version}</version>
        <type>pom</type>
        <scope>import</scope>
      </dependency>
    </dependencies>
  </dependencyManagement>

  <dependencies>
    <dependency>
      <groupId>org.operaton.bpm</groupId>
      <artifactId>operaton-engine</artifactId>
      <scope>provided</scope>
    </dependency>
    <dependency>
      <groupId>jakarta.servlet</groupId>
      <artifactId>jakarta.servlet-api</artifactId>
      <version>6.1.0</version>
      <scope>provided</scope>
    </dependency>
  </dependencies>

  <build>
    <finalName>document-approval</finalName>
  </build>
</project>
```

Set `operaton.version` to the version of the distribution you installed. `maven.compiler.release` must not be higher than the Java version that runs WildFly.

## Process application class

The process application class marks the WAR as a process application. Create `src/main/java/org/example/documentapproval/DocumentApprovalApplication.java`:

```java
package org.example.documentapproval;

import org.operaton.bpm.application.ProcessApplication;
import org.operaton.bpm.application.impl.JakartaServletProcessApplication;

@ProcessApplication("document-approval")
public class DocumentApprovalApplication extends JakartaServletProcessApplication {
}
```

The class needs no code. When WildFly deploys the WAR, the Operaton subsystem finds the class, registers the process application with the engine and deploys its processes.

## processes.xml

`src/main/resources/META-INF/processes.xml` defines how the processes of the application are deployed:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<process-application
    xmlns="http://www.operaton.org/schema/1.0/ProcessApplication"
    xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">

  <process-archive name="document-approval">
    <process-engine>default</process-engine>
    <properties>
      <property name="isDeleteUponUndeploy">false</property>
      <property name="isScanForProcessDefinitions">true</property>
    </properties>
  </process-archive>

</process-application>
```

* `process-engine` names the engine of the distribution, which is called `default`.
* `isScanForProcessDefinitions` deploys every BPMN, DMN and form file in the WAR.
* `isDeleteUponUndeploy` set to `false` keeps the deployment, its process instances and their history when you undeploy the WAR.

The [processes.xml reference](/docs/documentation/reference/deployment-descriptors/processes-xml) lists all options.

## jboss-deployment-structure.xml

`src/main/webapp/WEB-INF/jboss-deployment-structure.xml` makes the engine module of the distribution visible to the application:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<jboss-deployment-structure>
  <deployment>
    <dependencies>
      <module name="org.operaton.bpm.operaton-engine" />
    </dependencies>
  </deployment>
</jboss-deployment-structure>
```

## Build

Build the project to check the setup:

```sh
mvn package
```

The build creates `target/document-approval.war`. It does not contain a process yet. You add one in the next step.
