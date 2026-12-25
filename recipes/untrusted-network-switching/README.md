# Network-Aware Routing: Trusted Networks vs Untrusted Wi-Fi and Cellular

## Goal

Use one profile that:

- treats known trusted networks (home Wi-Fi, wired) as trusted, using the local router DNS and defaulting to `DIRECT`;
- forces any other Wi-Fi, unknown network, and cellular connection through an encrypted-DNS + proxy path;
- avoids UDP leaks by blocking QUIC on proxies and rejecting UDP when the selected policy cannot relay it;
- fails safe on platforms that cannot read the network identity (Apple TV always uses the `subnet` group's `default`, which is the proxy path here).

## How It Works

- `[Proxy Group]` `Network-Group` is a `subnet` (SSID) group. It chooses a policy from the current network identity:
  - `"Home Wi-Fi"` and `SSID:Corp*` → `Trusted-Group` (`select`, defaults to `DIRECT`, can be switched to `Auto-Proxy` in the app);
  - `TYPE:WIRED` → `Trusted-Group`;
  - everything else (unknown Wi-Fi, cafe Wi-Fi, cellular, Apple TV) → `Auto-Proxy`.
- `[SSID Setting]` overrides DNS per network:
  - on trusted networks, `dns-server=192.168.1.1` and `encrypted-dns-server=off` use the local router resolver;
  - everywhere else, the global `doh = cloudflare, google` encrypted resolvers are used, and `hijack-dns = *:53` captures apps that hardcode their own DNS server.
- `[General] block-quic = auto` blocks QUIC on proxies so HTTP/3 clients fall back to TCP; `udp-policy-not-supported-behaviour = REJECT` ensures UDP never silently falls back to a direct connection when the selected proxy cannot relay it.
- `RULE-SET,LAN,DIRECT` and `DOMAIN-SUFFIX,local,DIRECT` keep local network traffic local.

Replace the placeholder proxies (`Edge-Reality`, `Edge-Trojan`), the SSID (`Home Wi-Fi`), the corporate SSID pattern (`Corp*`), and the router DNS (`192.168.1.1`) with your own values. If you already have working `[Proxy]` entries, merge them into this profile instead.

## Platform Notes

- **SSID/subnet features** are available on iOS, macOS, and Android (Chute Android requires location or nearby Wi-Fi permission; macOS 14+ requires location permission for Wi-Fi names; iOS needs the relevant location permission). Entries are preserved on Apple TV but ignored there; `Network-Group` always uses `default` on tvOS, so the profile is deliberately fail-safe.
- On iOS, wildcard SSID entries and `BSSID:`/`ROUTER:` entries cannot be expressed as On-Demand rules for `suspend=true`; this recipe uses `subnet` groups and per-network DNS instead of suspend.
- An SSID is easy to spoof: a rogue access point can advertise `"Home Wi-Fi"`. For stronger matching, add `BSSID:<your-ap-mac>` or `ROUTER:<your-gateway-ip>` entries before the `TYPE:WIFI` fallback and remove the plain SSID match if needed. Prefer WPA3/WPA2-Enterprise on trusted networks.
- Keeping more than one profile requires Chute Pro on every platform (iOS, tvOS, macOS, and Android), but this base configuration uses no Pro-only feature. If you later add MitM/scripts/rewrites, those require Chute Pro.
- Do not enable MitM or install a MitM CA while using untrusted networks; this recipe leaves MitM disabled.

## Verification

1. Import `profile.conf` as a test profile and replace all placeholders.
2. On a trusted network, confirm `Network-Group` selects `Trusted-Group` (via the app's policy list, Web console Policies page, or `GET /api/status` network fields such as `kind`, `ssid`, and `router_ip`).
3. On a phone hotspot or cafe Wi-Fi, confirm it selects `Auto-Proxy` and that the Web console DNS page shows encrypted resolver answers instead of the local router.
4. Use `chute rule match example.com --network wifi --ssid "Cafe-Free"` (or the app's rule tester) to preview matching behavior for a simulated network. Check that `RULE-SET,LAN,DIRECT` still sends LAN traffic direct.
5. Check that DNS queries are not going to the local DNS on untrusted networks (Web console DNS page or a DNS leak test).
6. When done, remove the test profile or keep only the entries you need.

## Limitations

- The trust decision is based on network identity (SSID/BSSID/router/type), not on a security audit of the network. A compromised trusted network still sees direct traffic; switch to `Auto-Proxy` or use the hardening recipe when in doubt.
- `[SSID Setting]` and `subnet` groups do not help if the app on the device ignores system routing; Chute's tunnel still captures it in VPN/TUN mode, and the selected policy still applies.
- HTTP proxy clients on the LAN are not covered by `subnet` groups; network-aware recipes apply to the device running Chute.
