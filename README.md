<div align="center">

<a href="https://chute.life"><img src="https://chute.life/images/icon.png" alt="Chute" width="96" height="96"></a>

# Chute Modules

**Modules, scripts, rule sets, and full setup recipes for [Chute](https://chute.life), the rule-based network debugging proxy.**

[![License: MIT](https://img.shields.io/badge/license-MIT-1eaffb)](LICENSE) [![Platforms](https://img.shields.io/badge/platforms-iOS%20%7C%20macOS%20%7C%20tvOS%20%7C%20Android-333333)](#get-chute) [![Manual](https://img.shields.io/badge/docs-Chute%20Manual-1eaffb)](https://manual.chute.life/en/) [![PRs welcome](https://img.shields.io/badge/PRs-welcome-333333)](CONTRIBUTING.md)

[Quick start](#quick-start) · [Modules](#modules) · [Scripts](#scripts) · [Rule sets](#rule-sets) · [Templates](#configuration-templates) · [Recipes](#recipes) · [Compatibility](#compatibility-notes)

</div>

---

Every example here is short, commented, and written against the [Chute Manual](https://manual.chute.life/en/). Use it to:

- **Get started** with rules, scripts, rewrites, or MitM once Chute is installed and your own configuration is imported.
- **Look up how Chute behaves** before you port a configuration from another client.

Nothing here collects or uploads your data. The only scripts that open connections of their own are the health check and the network switch, and both only probe a public test URL.

> [!WARNING]
> Scripts and MitM modules can read and change your traffic. Read the code before you enable any script, from here or anywhere else. Never post real nodes, subscription URLs, passwords, licenses, or cookies in an issue or pull request.

## What's inside

| Directory | Contents | Chute Pro |
|---|---|---|
| [`modules/`](modules/) | `.sgmodule` files you can add by URL | Only for MitM, rewrites, Map Local, and scripts |
| [`scripts/`](scripts/) | JavaScript examples for all eight script types | Required |
| [`rules/`](rules/) | Rule lists for `RULE-SET` | Not needed |
| [`configs/`](configs/) | Starter configurations with placeholder nodes | Not needed, except for the script examples |
| [`recipes/`](recipes/) | Complete setups that combine all of the above | Depends on the recipe |

## Quick start

### Add a module

Paste the URL into the `[Module]` section of your configuration, then reload:

```ini
[Module]
https://raw.githubusercontent.com/ChuteDevs/chute-modules/master/modules/ad-block-basic.sgmodule
```

### Add a rule set

A rule set has no policy of its own, so you choose what happens to the matches:

```ini
[Rule]
RULE-SET,https://raw.githubusercontent.com/ChuteDevs/chute-modules/master/rules/ads.txt,REJECT
```

Place the line above any broader rule that would match first, and always above `FINAL`.

### Run a script

Scripts need Chute Pro. A script that handles HTTPS also needs its host decrypted, so [generate and trust a CA certificate](https://manual.chute.life/en/http/https-decryption) first.

```ini
[MITM]
enable = true
hostname = httpbin.org

[Script]
MockJSON = type=http-request, script-path=https://raw.githubusercontent.com/ChuteDevs/chute-modules/master/scripts/http-request/mock-json-response.js, pattern=^https://httpbin\.org/mock/script, argument=hello
```

Open `https://httpbin.org/mock/script`. The script answers in place of the server:

```json
{"ok":true,"message":"hello","source":"chute-modules"}
```

> [!TIP]
> Chute downloads a remote script again on every run. For anything that runs often, clone this repository and use a local path instead:
>
> ```bash
> git clone https://github.com/ChuteDevs/chute-modules.git
> ```
>
> Local paths also help when `raw.githubusercontent.com` is slow or blocked on your network. Modules accept an absolute path or `~/...`.

## Modules

| Module | What it does | Pro | URL |
|---|---|:---:|:---:|
| [Ad Block (Basic)](modules/ad-block-basic.sgmodule) | Rejects common ad domains | | [Raw](https://raw.githubusercontent.com/ChuteDevs/chute-modules/master/modules/ad-block-basic.sgmodule) |
| [Privacy & Telemetry](modules/privacy-telemetry.sgmodule) | Rejects common analytics, attribution, and crash-reporting domains | | [Raw](https://raw.githubusercontent.com/ChuteDevs/chute-modules/master/modules/privacy-telemetry.sgmodule) |
| [HTTP Playground](modules/http-playground.sgmodule) | Tries out MitM, header rewrite, URL rewrite, and Map Local on `httpbin.org` | ✓ | [Raw](https://raw.githubusercontent.com/ChuteDevs/chute-modules/master/modules/http-playground.sgmodule) |
| [Local DNS Demo](modules/local-dns-demo.sgmodule) | Maps hosts to addresses and domains to DNS servers | | [Raw](https://raw.githubusercontent.com/ChuteDevs/chute-modules/master/modules/local-dns-demo.sgmodule) |
| [Argument Template](modules/argument-template.sgmodule) | Shows `#!arguments` variables and `[General]` list merging | | [Raw](https://raw.githubusercontent.com/ChuteDevs/chute-modules/master/modules/argument-template.sgmodule) |

The last two are templates: copy them and put in your own domains and addresses.

## Scripts

All scripts require Chute Pro. [`scripts/README.md`](scripts/README.md) has the configuration line for each one.

| Type | Script | What it does |
|---|---|---|
| `http-request` | [mock-json-response.js](scripts/http-request/mock-json-response.js) | Answers with a JSON response of your own |
| `http-request` | [redirect-mobile.js](scripts/http-request/redirect-mobile.js) | Redirects mobile browsers with a 302 |
| `http-request-before-send` | [redact-json-fields.js](scripts/http-request-before-send/redact-json-fields.js) | Redacts sensitive fields in a JSON request body |
| `http-response` | [strip-json-fields.js](scripts/http-response/strip-json-fields.js) | Removes fields from a JSON response body |
| `rule` | [time-based-rule.js](scripts/rule/time-based-rule.js) | Matches traffic by time of day |
| `dns` | [internal-hosts.js](scripts/dns/internal-hosts.js) | Returns fixed addresses for internal domains |
| `cron` | [health-check.js](scripts/cron/health-check.js) | Probes connectivity and notifies on failure and recovery |
| `event` | [network-switch.js](scripts/event/network-switch.js) | Switches a policy group after a network change |
| `generic` | [diagnostics.js](scripts/generic/diagnostics.js) | Logs device and network details when you run it |

## Rule sets

| List | Covers | URL |
|---|---|:---:|
| [ads.txt](rules/ads.txt) | Common ad domains | [Raw](https://raw.githubusercontent.com/ChuteDevs/chute-modules/master/rules/ads.txt) |
| [privacy.txt](rules/privacy.txt) | Common analytics, attribution, and crash-reporting domains | [Raw](https://raw.githubusercontent.com/ChuteDevs/chute-modules/master/rules/privacy.txt) |

Both are short starter lists, not full blocklists. See [`rules/README.md`](rules/README.md) for automatic updates, local files, and inline rule sets.

## Configuration templates

| Template | Start here when you want to |
|---|---|
| [minimal.conf](configs/minimal.conf) | Check syntax or build a configuration from scratch. All traffic goes `DIRECT`. |
| [proxy-groups.conf](configs/proxy-groups.conf) | See how `[Proxy]`, `[Proxy Group]`, and `[Rule]` fit together |
| [modules-and-scripts.conf](configs/modules-and-scripts.conf) | Connect the modules and scripts in this repository |

Nodes in the templates use reserved documentation addresses and `REPLACE_ME` credentials, so they will not connect until you fill in your own.

## Recipes

Each recipe explains the goal, the setup, how to check that it works, and its limits, and comes with a configuration to adapt.

| Recipe | Use it to | Pro |
|---|---|:---:|
| [Inspect and rewrite](recipes/inspect-and-rewrite/) | See what an app sends and receives, then change or mock a response | ✓ |
| [Trusted and untrusted networks](recipes/untrusted-network-switching/) | Go direct at home, and use a proxy with encrypted DNS everywhere else | |
| [Hostile network hardening](recipes/hostile-network-hardening/) | Keep DNS and traffic inside the proxy on networks that filter or tamper | |
| [Apple TV home proxy](recipes/apple-tv-home-proxy/) | Share one Apple TV as the HTTP and SOCKS5 proxy for your home network | ✓ |
| [Manage devices from a Mac](recipes/remote-macos-management/) | Control Chute on other devices with Dashboard, the CLI, a browser, or MCP | |

## Compatibility notes

These are the differences most likely to surprise you when you adapt a configuration from another client.

<details>
<summary><b>Free edition and Chute Pro</b></summary>

<br>

JavaScript, URL/Header/Body Rewrite, Map Local, and MitM are Chute Pro features. The free edition keeps these entries in your configuration but does not apply them, and `SCRIPT` rules never match. See [License and Activation](https://manual.chute.life/en/other/license).

</details>

<details>
<summary><b>Modules</b></summary>

<br>

- **Rule order.** Module rules run before the rules in your own configuration, and after the automatic Tailscale rules. A blocking module is therefore not shadowed by your earlier rules.
- **Updates.** Remote modules are fetched when the tunnel starts, and again on reload if the `[Module]` list has changed.
- **`#!arguments`.** No app has a screen for overriding module arguments yet, so `{{{variable}}}` always expands to the default. To change a value, edit your own copy of the module.
- **`[General]` lists.** Always write `%APPEND%` or `%INSERT%`. A plain `key = value` is appended in some Chute versions and replaces the whole list in newer ones.
- **`#!system`.** Some versions treat it as a label only, while newer ones skip the module on platforms it does not list. Leave it out unless the module really is platform-specific.
- **Other clients.** `.sgmodule` is a shared format, so these modules should also load in other apps that support it. Script APIs and rewrite options may differ.

</details>

<details>
<summary><b>Scripts</b></summary>

<br>

- **`generic` scripts** never start by themselves. Run them from the script list in the app, or with `POST /api/scripts/run` on the [HTTP Control API](https://manual.chute.life/en/other/http-api).
- **Remote scripts** are downloaded on every run, and the download counts toward the script's `timeout`.
- **`script-update-interval`** is an on/off switch for a check every 10 minutes. The number itself is not used as an interval.
- **`cron-expression`** only honors `*/N` in the minute field. Any other minute value runs the script every 60 seconds, so the script has to check the time itself.

</details>

## Get Chute

| iPhone and iPad | Mac | Apple TV | Android |
|:---:|:---:|:---:|:---:|
| [App Store](https://apps.apple.com/app/id1515248945) | [chute.life](https://chute.life/mac) | [App Store](https://apps.apple.com/app/id6450844707) | [Google Play](https://play.google.com/store/apps/details?id=com.r3studio.chute) |

## Contributing

New examples and fixes are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first: it covers what fits here and what to check before you open a pull request. Obfuscated or minified scripts are not accepted.

Found a security problem in one of the examples? Follow [SECURITY.md](SECURITY.md) instead of opening a public issue.

## License

[MIT](LICENSE). The examples come without warranty, so try them in a separate test configuration before you rely on them.
