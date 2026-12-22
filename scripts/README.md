# Scripts

Examples for all eight Chute script types, each with the configuration line to run it.

> [!IMPORTANT]
> Scripts require **Chute Pro** and do not run on the free edition. Read the code before you use any script. The ones here process data locally and do not upload it.

| Script | Type | Purpose |
|---|---|---|
| [`http-request/mock-json-response.js`](http-request/mock-json-response.js) | [`http-request`](#http-request-return-a-synthetic-json-response) | Return a synthetic JSON response |
| [`http-request/redirect-mobile.js`](http-request/redirect-mobile.js) | [`http-request`](#http-request-redirect-mobile-devices) | Return a 302 redirect for mobile user agents |
| [`http-request-before-send/redact-json-fields.js`](http-request-before-send/redact-json-fields.js) | [`http-request-before-send`](#http-request-before-send-redact-json-fields) | Recursively redact sensitive fields in a JSON request body |
| [`http-response/strip-json-fields.js`](http-response/strip-json-fields.js) | [`http-response`](#http-response-strip-json-fields) | Recursively remove fields from a JSON response body |
| [`rule/time-based-rule.js`](rule/time-based-rule.js) | [`rule`](#rule-script-time-based-routing) | Match a rule based on local time |
| [`dns/internal-hosts.js`](dns/internal-hosts.js) | [`dns`](#dns-script-internal-hosts) | Return fixed answers for internal domains |
| [`cron/health-check.js`](cron/health-check.js) | [`cron`](#cron-scheduled-health-check) | Scheduled connectivity probe with failure/recovery notifications |
| [`event/network-switch.js`](event/network-switch.js) | [`event`](#event-switch-policies-on-network-change) | Probe connectivity and switch policy groups after network changes |
| [`generic/diagnostics.js`](generic/diagnostics.js) | [`generic`](#generic-diagnostics) | Manually triggered environment diagnostics |

## General Notes

- `script-path` accepts a local absolute path or an `http(s)` URL. Remote scripts are fetched on every execution. `script-update-interval` only enables a conditional HEAD poll every 10 minutes.
- HTTP scripts only see HTTPS requests after the host is decrypted by `[MITM]`.
- `http-request-before-send` must set `requires-body=true` to read the body. `http-request` and `http-response` scripts also need `requires-body=true` (or `.body` in the source to trigger auto-detection; setting it explicitly is recommended).
- Quote `argument` values that contain commas, for example `argument="password,token,secret"`.
- `$httpClient` is available in `http-request`, `http-response`, `http-request-before-send`, `cron`, `event`, and `generic` scripts. It is not available in `rule` or `dns` scripts.
- Async scripts (using `$httpClient` or `setTimeout`) must call `$done()` inside the callback. Calling it synchronously first cancels pending requests.
- The examples use `/path/to/chute-modules/...` for local paths; replace it with the actual path on your device. To load a script remotely, use `https://raw.githubusercontent.com/ChuteDevs/chute-modules/master/scripts/...` instead.
- To test against `httpbin.org`, enable [`modules/http-playground.sgmodule`](../modules/http-playground.sgmodule) first (requires MitM).

## HTTP Request: Return a Synthetic JSON Response

```ini
[Script]
MockJSON = type=http-request, script-path=/path/to/chute-modules/scripts/http-request/mock-json-response.js, pattern=^https://httpbin\.org/mock/script, argument=hello
```

## HTTP Request: Redirect Mobile Devices

```ini
[Script]
RedirectMobile = type=http-request, script-path=/path/to/chute-modules/scripts/http-request/redirect-mobile.js, pattern=^https://example\.com, argument=https://m.example.com
```

## HTTP Request Before Send: Redact JSON Fields

```ini
[Script]
SanitizePayload = type=http-request-before-send, script-path=/path/to/chute-modules/scripts/http-request-before-send/redact-json-fields.js, pattern=^https://httpbin\.org/anything, requires-body=true, argument="password,token,secret"
```

Matching fields are replaced with `[REDACTED]`; field names are case-insensitive. Non-JSON bodies pass through unchanged.

## HTTP Response: Strip JSON Fields

```ini
[Script]
StripFields = type=http-response, script-path=/path/to/chute-modules/scripts/http-response/strip-json-fields.js, pattern=^https://httpbin\.org/json, requires-body=true, argument="ads,sponsored,banner"
```

Matching keys are removed recursively from objects. Non-JSON bodies pass through unchanged. Removing fields may break features that depend on them.

## Rule Script: Time-Based Routing

```ini
[Rule]
SCRIPT,OffHoursRule,Proxy-Group
# ...other rules

[Script]
OffHoursRule = type=rule, script-path=/path/to/chute-modules/scripts/rule/time-based-rule.js
```

Place the `SCRIPT` rule before the rules it should influence. `matched: true` uses the policy named on the rule (for example `Proxy-Group` above); otherwise evaluation continues with the next rule. By default it does not match from 09:00 to 18:00 and matches outside those hours; adjust the constants at the top of the script.

## DNS Script: Internal Hosts

```ini
[Host]
*.internal.test = script:InternalDNS

[Script]
InternalDNS = type=dns, script-path=/path/to/chute-modules/scripts/dns/internal-hosts.js
```

The script returns a fixed address only for domains listed in `HOSTS`; everything else calls `$done({})` and falls back to normal resolution.

## Cron: Scheduled Health Check

```ini
[Script]
HealthCheck = type=cron, script-path=/path/to/chute-modules/scripts/cron/health-check.js, timeout=15, cron-expression=*/30 * * * *
```

Chute only uses the minute field (`*/N`) of a cron expression, with a minimum interval of 60 seconds; other minute values trigger every 60 seconds and the script must decide whether to run. The script stores its last state with `$persistentStore` and only notifies on transitions between OK and failure. The script `timeout=15` must be greater than the 5-second `$httpClient` timeout.

## Event: Switch Policies on Network Change

```ini
[Script]
NetSwitch = type=event, script-path=/path/to/chute-modules/scripts/event/network-switch.js, timeout=15, event-name=network-changed, argument="Main-Group,Primary,Backup"
```

`argument` is `"group name,policy when reachable,policy on failure"`. Make sure these names exist in your configuration. Without `event-name=`, the script runs for every event; use `$event.name` to distinguish them.

## Generic: Diagnostics

```ini
[Script]
Diagnostics = type=generic, script-path=/path/to/chute-modules/scripts/generic/diagnostics.js
```

Chute does not run `generic` scripts automatically. Run it from the script list or call the HTTP control API's `POST /api/scripts/run`. The script writes system, version, and network information to the local log and posts a local notification; it does not send anything over the network.

## Learn more

- [JavaScript scripting](https://manual.chute.life/en/other/js-scripting) in the Chute Manual: every parameter, object, and limit
