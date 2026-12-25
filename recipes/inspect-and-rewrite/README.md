# Inspect and Rewrite App Traffic (MitM Lab)

## Goal

Combine Chute's HTTPS decryption (MitM), traffic recording (`[Replica]`), live inspection (Dashboard / Web console / CLI), and rewrite tools to:

1. see what an app actually sends and receives;
2. modify a response or request in a controlled way, for example removing ad fields from a JSON response in an app you own or are authorized to test;
3. verify the change with connection markers and rewrite hit counts before keeping it in your configuration.

The included `profile.conf` uses `httpbin.org` as a safe demo target, so you can test the workflow end to end before touching a real app.

## Prerequisites

- **Chute Pro**: MitM, Replica body capture, URL/Header/Body rewrite, Map Local, and JavaScript scripts all require Chute Pro.
- A test profile and a test device; avoid enabling MitM on your daily profile until you are ready.
- Ability to generate and trust a MitM CA certificate in Chute (**Config editor → MitM**). Chute tvOS cannot generate or install one; see step 2 for Apple TV.

> [!IMPORTANT]
> Only inspect or modify apps and APIs you own or have permission to test. See [Boundaries](#boundaries).

## Files

- `profile.conf` - demo profile that decrypts `httpbin.org`, records only matching bodies, and applies one example of each rewrite tool. It references the repository scripts by placeholder path; replace `/path/to/chute-modules/...` with your local clone path or a reachable URL.
- Reused scripts:
  - [`scripts/http-response/strip-json-fields.js`](../../scripts/http-response/strip-json-fields.js)
  - [`scripts/http-request/mock-json-response.js`](../../scripts/http-request/mock-json-response.js)

## Step-by-Step

### 1. Prepare a test profile

Copy `profile.conf` into a new profile in Chute and replace the script paths. It sends everything `DIRECT` and decrypts only `httpbin.org`, so no proxy nodes are required.

### 2. Generate and trust the MitM CA

On iOS, macOS, and Android, open **MitM** in the configuration editor and generate a new CA certificate, then trust it on the device. Apple TV works differently; see the last item.

- **iOS**: install the certificate profile, then enable full trust under **Settings → General → About → Certificate Trust Settings**.
- **macOS**: Chute can install the CA into the system keychain for you.
- **Android**: user-installed CAs are not trusted by apps targeting Android 7+ unless the app opts in; use a test device/app that accepts user CAs or a macOS/iOS test device.
- **Apple TV**: Chute tvOS cannot generate, import, export, or install a CA. Create the CA in Chute Mac, put the same `ca-p12` and `ca-passphrase` into the Apple TV's configuration, and deliver the certificate (Chute Mac's **Export the Certificate** saves it as a `.pem`) to the Apple TV with MDM or Apple Configurator. There is also no MitM switch in the tvOS UI: `enable = true` in `[MITM]` (as in the profile) or the Dashboard/API toggle turns decryption on.

### 3. Find the app's hosts

Run the app and inspect connections:

```bash
# macOS/CLI: list decrypted connections or filter by process
chute conn list --process "YourApp" --limit 200
chute conn list --host api.example.com

# Live views
# - Chute Mac: Dashboard (Cmd+D) > Recent / Active
# - Any platform: Web console > Connections
# - Remote devices: Chute Dashboard for Mac
```

Add only the specific hostnames you need to `[MITM]` `hostname = ...` and to `[Replica]` `keyword-filter`. Avoid `hostname = *`, which decrypts everything and enlarges the trust surface.

### 4. Record and inspect

`profile.conf` already sets `replica = true` and a whitelist keyword filter. Reproduce the action in the app, then open the captured request/response:

- Dashboard: select a row and open the headers/body tabs; markers `M` (decrypted), `H` (header changed), `B` (body changed), `R` (rewrite hit), `K` (Map Local).
- Web console: **Connections → Inspect** shows the matched rule, DNS source, hit rewrites, and captured bodies.
- CLI: `chute conn show <id> --headers`, `chute conn request <id> --text`, `chute conn response <id> --text`, `chute har --bodies --out capture.har`.

Captured bodies live only for the current run and are deleted when Chute stops; export HAR before stopping if you need to keep them.

### 5. Rewrite

Start with the narrowest tool that works:

- **Header change**: `[Header Rewrite]` (`header-add`, `header-del`, `header-replace`, `header-response-*`).
- **Simple body replacement**: `[Body Rewrite]` with a `regex` or `jsonpath-response`/`jsonpath-request` rule. Inspect the real body first; the URL pattern must match the decrypted URL (`https://...`).
- **Mock a whole response**: `[Map Local]` or the `http-request` script's `response` return value.
- **Structured JSON cleanup**: `[Script]` with `type=http-response` and `requires-body=true`, as in the `StripFields` example. Test with `https://httpbin.org/json` (the demo strips the `slideshow` field).
- **URL redirect or block**: `[URL Rewrite]` (for example, the demo sends `/redirect-to-demo` to `/get`).

Useful runtime tools while iterating:

- Dashboard / Web console can add or remove rewrite rules for the current run; they are not written to the config until you copy them in.
- CLI: `chute rewrite list`, `chute rewrite hits`, `chute rewrite add <family> <rule>`, `chute mitm add <host>`.
- Dashboard/CLI can also switch `record-traffic` and `mitm` on/off at runtime (`chute feature set mitm on`).

### 6. Verify and persist

- Confirm the rewrite appears in the **rewrites** hits list with a non-zero count (if it never matched, the pattern is wrong; if it matched but nothing changed, the replacement did not apply).
- Check connection markers in Dashboard/Web console or `chute conn list --modified`.
- For scripts, raise `loglevel` (for example `loglevel = verbose` or `chute loglevel set verbose`) to see `console.log` output; `console.warn`/`console.error` appear at the default `warning` level.
- Once the rule works, copy only the minimal working rule into your real profile, then remove the MitM host, disable MitM, and delete/stop trusting the CA when you are done.

## Boundaries

- Only inspect or modify apps you own or are explicitly authorized to test. Third-party app terms of service may prohibit traffic modification.
- Do **not** use this recipe to bypass paywalls, Pro/entitlement checks, license validation, DRM, or regional locks, or to spoof app/device identity to unlock paid features. Those use cases are out of scope for this repository.
- Some apps use certificate pinning, hardware-backed attestation, or App Transport Security exceptions; if TLS fails after adding a host to MitM, remove that host and do not try to bypass pinning.
- Never install or trust a MitM CA on an untrusted network or share `ca-p12` / `ca-passphrase`. These secrets can decrypt traffic on any device that trusts them.
- Plain HTTP traffic entering via TUN is forwarded as-is on Android (unless the system HTTP proxy is enabled); only HTTPS requests decrypted via MitM and plain HTTP entering through Chute's HTTP proxy are visible to rewrite rules.
- Body rewrites and body-reading scripts have size limits (see the Chute Manual): large bodies may pass through unmodified.
