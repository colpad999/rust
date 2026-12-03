# Colpad Rust + JavaScript WhatsApp Bot

Hybrid runtime foundation for an Armbian STB deployment.

## Project status

This repository is being initialized from the supplied source archive. The archive currently available for review contains `lib/` and `database/`, but does not include the bot entry point, `package.json`, or the complete command/plugin directory. The original bot cannot be launched until those missing application files are supplied and integrated.

## Design goals

- JavaScript remains the plugin and command language.
- Rust is an optional native core exposed through Node-API (N-API).
- Keep the WhatsApp transport adapter separate from plugins.
- Target a combined bot RSS ceiling of 512 MiB on Armbian.
- Preserve existing data formats and sessions; never commit credentials, sessions, or private databases.

## Layout

```
src/
  index.js
  runtime/
    plugin-loader.js
    resource-guard.js
  adapters/
    whatsapp.js
native/
  Cargo.toml
  src/lib.rs
plugins/
  .gitkeep
config/
  config.example.json
```

## Development

Requirements: Node.js LTS, npm, Rust stable, and a C/C++ build toolchain for native addons.

```sh
npm install
npm run build:native
npm test
```

The native addon is optional at startup; the JavaScript runtime remains available if it has not been built.

## Memory policy

The 512 MiB limit is a measured process/container budget, not a promise that Rust automatically reduces memory. Heavy media jobs must be bounded and serialized where appropriate. Set the final Node heap limit only after measuring the complete bot under realistic load.

## Source archive note

Do not copy `database/` snapshots, WhatsApp auth state, tokens, or private user data into this repository. Add sanitized fixtures only.
