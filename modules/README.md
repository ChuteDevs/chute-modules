# Modules

A `.sgmodule` file adds rules, scripts, MitM hosts, or DNS mappings to your configuration without editing the rest of it. Add one by URL or by local path in the `[Module]` section:

```ini
[Module]
https://raw.githubusercontent.com/ChuteDevs/chute-modules/master/modules/ad-block-basic.sgmodule
~/chute-modules/modules/privacy-telemetry.sgmodule
```

| Module | Pro | Description | URL |
|---|:---:|---|:---:|
| [`ad-block-basic.sgmodule`](ad-block-basic.sgmodule) | | `REJECT` common ad domains | [Raw](https://raw.githubusercontent.com/ChuteDevs/chute-modules/master/modules/ad-block-basic.sgmodule) |
| [`privacy-telemetry.sgmodule`](privacy-telemetry.sgmodule) | | `REJECT` common analytics, attribution, and crash-reporting domains | [Raw](https://raw.githubusercontent.com/ChuteDevs/chute-modules/master/modules/privacy-telemetry.sgmodule) |
| [`http-playground.sgmodule`](http-playground.sgmodule) | ✓ | MitM, header rewrite, URL rewrite, and Map Local demos against `httpbin.org` | [Raw](https://raw.githubusercontent.com/ChuteDevs/chute-modules/master/modules/http-playground.sgmodule) |
| [`local-dns-demo.sgmodule`](local-dns-demo.sgmodule) | | `[Host]` mappings and per-domain DNS servers | [Raw](https://raw.githubusercontent.com/ChuteDevs/chute-modules/master/modules/local-dns-demo.sgmodule) |
| [`argument-template.sgmodule`](argument-template.sgmodule) | | `#!arguments` template variables and `[General]` list merging | [Raw](https://raw.githubusercontent.com/ChuteDevs/chute-modules/master/modules/argument-template.sgmodule) |

> [!NOTE]
> Module rules run before the rules in your own configuration. If a blocking module breaks an app, use a local copy with the matching domain removed.

## Try the HTTP Playground

`http-playground.sgmodule` needs Chute Pro. It adds only `httpbin.org` to the MitM hostname list.

1. [Generate and trust a CA certificate](https://manual.chute.life/en/http/https-decryption), and turn on MitM.
2. Add the module and reload the configuration.
3. Open these addresses:

| Address | Expected result |
|---|---|
| `https://httpbin.org/headers` | The echoed request headers include `X-Chute-Demo` |
| `https://httpbin.org/response-headers` | The response carries an `X-Chute-Module` header |
| `https://httpbin.org/redirect-to-demo` | A 302 redirect to `/get` |
| `https://httpbin.org/mock/text` | A plain-text mock response |
| `https://httpbin.org/mock/json` | A JSON mock response that includes the requested URL |

## Learn more

- [Module format](https://manual.chute.life/en/other/module) in the Chute Manual
- [Compatibility notes](../README.md#compatibility-notes) on `#!system`, `#!arguments`, and `[General]`
