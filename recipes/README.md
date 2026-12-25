# Recipes

The files in `modules/`, `scripts/`, `configs/`, and `rules/` are building blocks. The recipes here combine them into complete, scenario-oriented setups: each folder has a `README.md` explaining the goal, prerequisites, wiring, verification, and limitations, plus a ready-to-adapt `profile.conf` (or snippet).

All profiles use placeholder nodes and reserved documentation addresses (`192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`) or reserved example domains (`.test`, `.example`). They will not work until you replace them with your own servers, credentials, and hosts.

| Recipe | Combines | Pro notes |
|---|---|---|
| [`inspect-and-rewrite/`](inspect-and-rewrite/) | MitM, Replica recording, Dashboard/Web console/CLI inspection, Header/Body/URL rewrites, Map Local, scripts | MitM, Replica, rewrites, Map Local, and scripts require Chute Pro |
| [`untrusted-network-switching/`](untrusted-network-switching/) | `subnet` group, `[SSID Setting]` per-network DNS, encrypted DNS, fail-closed UDP handling | No Pro-only feature in the base config (a second profile needs Chute Pro on every platform) |
| [`hostile-network-hardening/`](hostile-network-hardening/) | Encrypted DNS through the proxy, DNS hijacking, REALITY/Trojan transports, QUIC blocking, no direct UDP fallback, disabled remote surfaces | No Pro-only feature in the base config |
| [`apple-tv-home-proxy/`](apple-tv-home-proxy/) | Apple TV LAN HTTP/SOCKS proxy listeners, authentication, rules, remote Dashboard/CLI access | Serving LAN clients from tvOS requires Chute Pro |
| [`remote-macos-management/`](remote-macos-management/) | External controller access, HTTP control API/Web console, `chute` CLI saved remotes, Chute Dashboard, MCP | Management itself is free; Pro features on the target device still require its license |

## How to Use a Recipe

1. Read the recipe's `README.md` and work in a **test profile**, not in your working subscription. Without Chute Pro, Chute keeps a single profile on every platform (iOS, tvOS, macOS, and Android), so a second profile is not available: back up your current profile first, then replace it or merge the recipe's sections into it.
2. Copy the recipe's `profile.conf` into Chute (or merge its sections into your config) and replace all `REPLACE_ME` placeholders.
3. Validate the configuration in the app and verify behavior with Dashboard, the Web console, or the CLI.

> [!CAUTION]
> Never commit real endpoints, credentials, CA certificates, or tokens to this repository.

## Out of Scope

Recipes in this repository do **not** cover and will not accept:

- Bypassing paywalls, Pro/entitlement checks, license verification, DRM, or regional content locks;
- Spoofing app, device, store, or account identity to unlock paid features;
- Distributing real nodes, subscriptions, credentials, or certificate-pinning bypasses for third-party apps;
- Anything that violates local law, provider terms, or the target app's terms of service.

If you are testing **your own app** or an app you are explicitly authorized to test, use the `inspect-and-rewrite/` recipe as a lab for inspecting and mocking responses.
