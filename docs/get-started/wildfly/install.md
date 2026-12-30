---

title: 'Install the Distribution'
sidebar_position: 10
description: 'Download and start the Operaton distribution for WildFly.'

---
# Install the Distribution (1/4)

The Operaton distribution for WildFly is a WildFly application server with the Operaton engine, the REST API and the web applications already installed and configured. It uses an embedded H2 database, which is fine for trying Operaton out.

## Download and unpack

Download `operaton-bpm-wildfly-<version>.zip` or `operaton-bpm-wildfly-<version>.tar.gz` from the [latest Operaton release](https://github.com/operaton/operaton/releases/latest) and unpack it to a folder of your choice, for example `~/operaton-wildfly`. The application server is in the `server/wildfly-<wildfly-version>` folder of the unpacked distribution. This tutorial refers to it as `$WILDFLY_HOME`.

## Start the server

Start WildFly with:

```sh
# Linux, macOS
$WILDFLY_HOME/bin/standalone.sh

# Windows
%WILDFLY_HOME%\bin\standalone.bat
```

The server is ready when the log shows a line like `WildFly ... started in ...ms`. Keep the terminal open: the server log shows the deployments of the next steps.

## Check the installation

Open [http://localhost:8080/operaton-welcome/](http://localhost:8080/operaton-welcome/). The welcome page links to the web applications. Open Cockpit and log in with the demo user `demo` / `demo`.

The REST API is available at `http://localhost:8080/engine-rest`.

:::caution
The distribution is configured for trying Operaton out, with demo users and an embedded database. Read the [installation guide for WildFly](/docs/documentation/installation/full/wildfly/) and the [security instructions](/docs/documentation/user-guide/security) before you use it in production.
:::

## Alternative: Docker

If you prefer Docker, start the distribution as a container:

```sh
docker run -d --name operaton-wildfly -p 8080:8080 operaton/wildfly:latest
```

Instead of copying files to `$WILDFLY_HOME`, you then copy the WAR file of the [deployment step](./deploy.md) into the container:

```sh
docker cp target/document-approval.war operaton-wildfly:/operaton/standalone/deployments/
```
