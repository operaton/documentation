---
title: 'Download and Installation'
sidebar_position: 1
---
# Download and Installation (1/6)

First, you need to install the Operaton Platform and the Operaton Modeler.

In the following section, we'll describe how to install the Operaton Platform locally on your machine.

:::note[Hint]
If you prefer, you can also run the Operaton Platform with Docker:

```sh
docker pull operaton/operaton:latest
docker run -d --name operaton -p 8080:8080 operaton/operaton:latest
```

Afterwards, you can [install the Operaton Modeler](#operaton-modeler).

[More information regarding the docker image](https://hub.docker.com/r/operaton/operaton)
:::


## Prerequisites

Please make sure you have the following installed:

* Java 17 or higher (preferably an LTS version, 21 or 25)

You can verify this by using your terminal, shell, or command line:

```sh
java -version
```
If you need to install Java Runtime Environment, you can [find the download from Oracle here](https://www.oracle.com/java/technologies/downloads/).

:::note[Supported Java versions]
Make sure to use a Java version from [Operaton's list of supported environments](/docs/documentation/introduction/supported-environments/#java-runtime).
:::

## Operaton Platform

First, download a distribution of the Operaton Platform. You can choose from different distributions for [various application servers](/docs/documentation/installation/full/). In this tutorial, we'll use Operaton Platform Run. Download it from [the latest Operaton release](https://github.com/operaton/operaton/releases/latest).

After downloading the distribution, unpack it inside a directory of your choice.

After you've successfully unpacked your distribution of the Operaton Platform, execute the script named `start.bat` (for Windows users) or `start.sh` (for Unix users).

This script will start the application server. Open your web browser and navigate to [http://localhost:8080/](http://localhost:8080/) to visit the Welcome Page.

## Operaton Modeler

Follow the instructions in the [Operaton Modeler](/docs/documentation/installation/operaton-modeler) section.

:::note[Next Step]
Once you've installed the Operaton Platform and the Operaton Modeler, you can move to the next step to [model and execute your first process](/docs/get-started/quick-start/service-task/).
:::
