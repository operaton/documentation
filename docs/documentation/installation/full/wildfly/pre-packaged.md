---

title: 'Pre-Packaged Distribution'
sidebar_position: 10
description: "Download and install WildFly Application Server with the Full Distribution pre-deployed and pre-configured."

---
## Install the pre-packaged Distribution

### Installation Procedure

1. Download the pre-packaged distribution for WildFly from the [latest Operaton release](https://github.com/operaton/operaton/releases/latest).
   Release assets are named `operaton-bpm-wildfly-<version>.tar.gz` or `operaton-bpm-wildfly-<version>.zip`;
   snapshot assets are published in the [Operaton GitHub releases](https://github.com/operaton/operaton/releases)
   as prereleases with tags such as `2.2.0-SNAPSHOT`.
2. Unpack the distro to a directory.
3. Adjust the datasource according to your needs (see [Manual Installation](manual.md)).
4. Start the server by running `start.bat` (Windows) or `start.sh` (Linux, macOS) in the unpacked distribution, or by using the `$WILDFLY_HOME/bin/standalone.{bat/sh}` script.
