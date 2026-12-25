# Manage Other Chute Devices from a Mac

## Goal

Use a Mac as the control station for Chute running on an iPhone, iPad, Apple TV, Android device, or another Mac:

- **Chute Dashboard** for live traffic, headers/bodies, runtime MitM/rewrite toggles, HAR export, and device switching;
- **`chute` CLI** for status, policies, rules, connection inspection, diagnostics, HAR/CSV export, and `chute top` from a terminal;
- **Web console** in a browser for connections, DNS, rules, policies, and diagnostics;
- **MCP** (optional) to let an AI agent read/control the engine through the same API.

The target device keeps running Chute normally; this recipe only enables the control surfaces on it and shows how to connect from the Mac.

## Components

| Surface | Target config / setting | Mac tool | Notes |
|---|---|---|---|
| Chute Dashboard | `external-controller-access = password@0.0.0.0:6155` | Chute Dashboard app | Binary control channel; supports USB for iOS/Android and network for iOS/tvOS/Android/Mac |
| CLI + Web console + REST API | `external-http-controller = 0.0.0.0:9090`, `external-http-secret = <token>`, `external-http-ui = true` | `chute` CLI (bundled with Chute Mac), browser | Plaintext HTTP; requires a strong secret on non-loopback binds |
| MCP | `external-mcp-server = 0.0.0.0:6180` (same token as HTTP API) | `chute mcp --url …` or an MCP client | Optional; free service, but Pro features remain gated on the target |

> [!WARNING]
> None of these control surfaces is encrypted. Bind them only to loopback, a trusted LAN, or a private overlay such as Tailscale or WireGuard, and never port-forward them from the internet.

## Files

- `target-minimal.conf` - minimal configuration for a target device with remote management enabled. If the target already has a working profile, merge the `[General]` keys into that profile instead of replacing it.

## Target Device Setup

The target engine must be running while you manage it. The control interfaces do not start the app, start the tunnel, or switch profiles for you.

### General (any platform)

Add or merge these keys into the target's `[General]` section:

```ini
[General]
# Chute Dashboard (binary control channel)
external-controller-access = REPLACE_WITH_LONG_PASSWORD@0.0.0.0:6155

# HTTP control API / Web console / chute CLI
external-http-controller = 0.0.0.0:9090
external-http-secret = REPLACE_WITH_LONG_RANDOM_TOKEN
external-http-ui = true

# Optional MCP server for AI agents; uses the same token as the HTTP API.
# external-mcp-server = 0.0.0.0:6180
# external-mcp-mask-secrets = true
```

- On non-loopback bindings (`0.0.0.0`, LAN IP, `*`), both `external-controller-access` and `external-http-controller` require explicit credentials. Empty or `none` secrets are rejected outside loopback.
- On a subscription profile on iOS/Android, these toggles may be read-only because a subscription refresh would overwrite them; use the app's External Controller settings or a static test profile instead.

### Per-platform notes

- **iPhone/iPad**: open **Configuration editor → External Controller**, enable **External Controller Access**, set the port and a strong password. Keep **Allow Access From Wi-Fi** off if you only connect over USB (Dashboard still works over USB; the companion USB port is `port + 1`). Enable it only when you need network access from Dashboard.
- **Android**: same External Controller settings. For USB, `password@127.0.0.1:6170` is enough and Dashboard runs `adb forward`; for network access use `password@0.0.0.0:6170` with Wi-Fi access enabled. CLI/Web console need `external-http-controller` plus an explicit secret when bound beyond loopback.
- **Apple TV**: there is no USB channel for tvOS Dashboard, so use network access. In the configuration editor open **External Controller**, enable **External Controller Access**, set the port and a strong password, and turn **Allow Access From Wi-Fi** on. The MCP server and the secret it shares with the HTTP API are under **Configuration Edit → GENERAL → MCP Server**. Set `external-http-controller` and `external-http-ui` in the configuration file before you import it. For a home proxy setup, see [`../apple-tv-home-proxy/`](../apple-tv-home-proxy/).
- **Mac**: put the keys in the profile's `[General]` section. Chute Mac's own Dashboard and CLI need no `external-controller-access` to control the local Mac; enable the HTTP API for `chute` (**Misc → Command Line Tool**).

## Mac Side

### 1. Install the `chute` CLI

In Chute Mac 1.3.0 or later, open **Misc → Command Line Tool** and click **Install…**, or **Use This Copy** if another copy is already linked. The binary is bundled with Chute Mac and updates with it.

### 2. Save the token safely and add the device

Avoid passing tokens with `--token` (shell history / process list). Store the token in a `0600` file:

```bash
mkdir -p ~/.config/chute
chmod 700 ~/.config/chute
printf '%s\n' 'REPLACE_WITH_LONG_RANDOM_TOKEN' > ~/.config/chute/tv.token
chmod 600 ~/.config/chute/tv.token

chute remote add tv 192.168.1.50:9090 --token-file ~/.config/chute/tv.token
chute remote list
```

Saved remotes live in `~/.config/chute/remotes.json` (mode `0600`) and store only the host, port, and token file path, not the token itself.

### 3. Use it

```bash
# Status and live dashboard
chute --remote tv status
chute top --remote tv

# Connections and captured traffic (Pro on the target for MitM/bodies)
chute --remote tv conn list --mitm --modified
chute --remote tv conn show 42 --headers
chute --remote tv har --bodies --out ~/Desktop/tv.har

# Policies, rules, DNS, diagnostics
chute --remote tv policy list --members
chute --remote tv rule match api.example.com
chute --remote tv dns query example.com
chute --remote tv diag bundle --out ~/Desktop/tv-diag
```

Add `--json` or `--raw` for scripts and automation; `chute --remote tv ...` also accepts `CHUTE_CLI_REMOTE=tv` as the default target.

### 4. Chute Dashboard

Open **Chute Dashboard** on the Mac, choose **Connect to Remote Machine**, and enter the target's LAN IP, the port you configured for `external-controller-access` (`6155` in the example snippet), and the password. For an iPhone with **Allow Access From Wi-Fi** off, or an Android device reached through `adb`, choose **Connect via USB** instead. Dashboard lets you inspect connections, view captured bodies (Pro), add runtime rewrite/MitM rules, export HAR/CSV, and switch between multiple connected devices.

### 5. Web console

With `external-http-controller` enabled, open `http://<target-ip>:9090` in a browser and log in with the token (the app can show a QR/URL with the token). The Web console exposes connections, DNS, rules, policies, diagnostics, logs, and the running config. Treat access to it as equivalent to access to everything the target engine has seen.

### 6. MCP (optional)

Set `external-mcp-server = 0.0.0.0:6180` on the target and use the same `external-http-secret` as the bearer token. Clients supporting Streamable HTTP connect to `http://<target-ip>:6180/mcp` with `Authorization: Bearer <token>`.

For stdio-only clients, run `chute mcp` on the Mac as a relay and point it at the target. Without `--url` it talks to Chute on the Mac itself, not to the remote device:

```bash
chute mcp --url http://192.168.1.50:6180/mcp --token-file ~/.config/chute/tv.token
```

The token comes from `--token-file` or the `CHUTE_MCP_TOKEN` environment variable; `chute mcp` refuses `--token` and `--token-stdin`.

Keep `external-mcp-mask-secrets = true` (the default) so credentials are not exposed to the agent. MCP does not bypass Pro gating on the target device.

## Security Checklist

- Use long random values for `external-controller-access`, `external-http-secret`, and `http-auth`; rotate them if a device is lost or shared.
- Restrict listeners to loopback, a trusted LAN, or a private overlay; use Tailscale/WireGuard (or USB for iOS/Android Dashboard) instead of exposing ports to the internet.
- Never use `external-http-secret = none` or an empty password on a non-loopback binding; Chute rejects this, but do not work around it.
- Prefer `--token-file` or `--token-stdin` over `--token`; keep token files mode `0600`.
- Remember that the HTTP API, Web console, Dashboard, MCP, and `chute profile show` can expose the running config **including credentials**, captured URLs/headers/bodies, and connection metadata. Disable unused surfaces and keep the Mac and target devices updated.
- Dashboard/CLI/MCP changes are often runtime-only until written to the config; review the "runtime only" notices before assuming a setting persists across reloads/restarts.
- Chute Pro features on the target (MitM, Replica/body capture, rewrites, scripts) still require a valid Pro license on that device; the CLI reports this and will not enable them on the free tier.
