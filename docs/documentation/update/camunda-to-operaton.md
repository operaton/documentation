---

title: "Camunda to Operaton Migration"
sidebar_position: 10

---

# Migration Guide from Camunda 7 CE to Operaton

Operaton is a fork of the Camunda 7 platform and adopts the database schema and
REST API from **Camunda 7.24**. Migrating an existing Camunda 7 CE application to
Operaton requires no data conversion. You update your code dependencies and
prepare your existing database for the target Operaton version before starting
the runtime.

A migration consists of two independent parts:

1. **[Runtime data](#runtime-data)** — reuse your engine database and apply any
   schema updates required by the target Operaton version.
2. **[Application code](#application-code)** — your Java sources and build files.
   An [OpenRewrite](https://docs.openrewrite.org/) recipe automates this.

## Prerequisites

- **Upgrade your existing application to Camunda 7.24 first**, then migrate to
  Operaton. This provides a common starting point for the schema and API before
  applying any Operaton-specific updates. Follow the
  [Camunda 7 update guide](https://docs.camunda.org/manual/7.24/update/) to reach
  7.24.
- **Java 17 or later.** Operaton requires Java 17 as a minimum and is tested on
  Java 17, 21, and 25.

## Runtime data

Your existing engine data can be reused without data conversion. The required
schema version depends on the target Operaton release:

- Database tables keep the `ACT_` prefix — no tables are renamed.
- Operaton 1.0, 1.1, 2.0, and 2.1 use schema version 7.24. No schema upgrade is
  needed when switching from Camunda 7.24 to these releases.
- Operaton 2.2 uses schema version 7.25. It has the same tables, columns and
  indexes as 7.24. Run the `<database>_engine_7.24_to_7.25.sql` upgrade script or
  apply the Liquibase changelog so that `ACT_GE_SCHEMA_LOG` records the matching
  version. Follow the [schema update procedure](../installation/database-schema.md#update).
- Already-deployed BPMN, DMN, and CMMN models continue to work. The engine
  accepts both the `operaton:` and the legacy `camunda:` extension namespaces, so
  process definitions deployed under Camunda remain valid.

Check the [schema version mapping](../user-guide/process-engine/database/database-schema/index.md#schema-version-mapping)
for the Operaton release you are migrating to.

:::warning[Back up your database first]
Always create a backup of your database before switching the runtime, so you can
roll back if needed.
:::

To switch the runtime:

1. Stop the Camunda application.
2. Apply any schema updates required by the target Operaton release, as described
   above.
3. Start Operaton configured against the **same datasource**.

## Application code

Use the [Operaton migration recipe](https://github.com/operaton/migrate-from-camunda-recipe),
an OpenRewrite recipe that rewrites your sources and build files. The meta recipe
`org.operaton.rewrite.MigrateFromCamunda` applies all migration steps:

- Replaces Camunda Maven/Gradle dependencies with their Operaton equivalents.
- Renames Camunda packages, types, constants, and methods to their Operaton
  counterparts (for example `getCamundaExpression()` → `getOperatonExpression()`).
- Updates XML namespace declarations in deployment descriptors.
- Renames `META-INF/services` ServiceLoader files and resolves deprecated APIs.

:::note[Recipe version]
The examples below use recipe version `1.0.1` and plugin versions current at the
time of writing. Check
[Maven Central](https://central.sonatype.com/artifact/org.operaton/migrate-camunda-recipe)
for the latest recipe version and the
[recipe README](https://github.com/operaton/migrate-from-camunda-recipe) for the
matching OpenRewrite plugin versions.
:::

The recipe can be run without modifying your build files.

### Maven

```bash
mvn org.openrewrite.maven:rewrite-maven-plugin:6.28.1:run \
  -Drewrite.recipeArtifactCoordinates=org.operaton:migrate-camunda-recipe:1.0.1 \
  -Drewrite.activeRecipes=org.operaton.rewrite.MigrateFromCamunda
```

For Spring Boot applications use `org.operaton.rewrite.spring.MigrateSpringBootApplication`,
for Quarkus use `org.operaton.rewrite.quarkus.MigrateQuarkusApplication`.

### Gradle

Create an `init.gradle` file in your project directory:

```groovy
initscript {
  repositories {
    maven { url "https://plugins.gradle.org/m2" }
  }
  dependencies {
    classpath("org.openrewrite:plugin:7.25.0")
  }
}

rootProject {
  plugins.apply(org.openrewrite.gradle.RewritePlugin)
  dependencies {
    rewrite("org.operaton:migrate-camunda-recipe:1.0.1")
  }

  afterEvaluate {
    if (repositories.isEmpty()) {
      repositories {
        mavenLocal()
        mavenCentral()
      }
    } else {
      repositories {
        mavenLocal()
      }
    }
  }
}
```

Then run:

```bash
./gradlew --init-script init.gradle rewriteRun \
  -Drewrite.activeRecipe=org.operaton.rewrite.MigrateFromCamunda
```

### Review the changes

The recipe modifies source and build files in place. After running it:

1. Review the diff and run your build and test suite.
2. Commit the changes.

## Known issues

**ServiceLoader file contents.** When a renamed `META-INF/services` file
references a class that is itself relocated from a `camunda` to an `operaton`
package, the file is renamed but its content may not be updated. Check the
recipe output for warnings such as:

```text
[WARNING]     org.operaton.rewrite.RenameServiceLoader
[WARNING]         org.openrewrite.RenameFile: {fileMatcher=**/META-INF/services/org.camunda.spin.spi.DataFormatProvider, fileName=org.operaton.spin.spi.DataFormatProvider}
```

If ServiceLoader files were renamed, verify their contents and make sure the
referenced classes are available.

## Reference

- [Operaton migration recipe](https://github.com/operaton/migrate-from-camunda-recipe)
  — full recipe documentation, individual recipes, and command-line usage.
- [Camunda to Operaton artifact mapping](https://github.com/operaton/migrate-from-camunda-recipe/blob/main/camunda-to-operaton-mapping.md)
  — the complete mapping of Camunda artifacts, packages, types, and constants to
  their Operaton equivalents.
