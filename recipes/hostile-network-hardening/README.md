# Hardening for High-Adversarial Networks

## Goal

A fail-closed baseline for networks with active DPI, DNS tampering, or aggressive filtering (for example, environments commonly reported in Russia and similar high-surveillance networks). The recipe combines:

- TLS-based obfuscated proxy transports (VLESS + REALITY, Trojan + TLS) instead of plain or unencrypted protocols;
- encrypted DNS sent through the proxy tunnel, plus DNS hijacking for apps that use hard-coded resolvers;
- QUIC blocked globally so HTTP/3 falls back to TCP, and UDP rejected instead of silently falling back to `DIRECT`;
- a single `FINAL` rule that sends everything except local/loopback traffic through the proxy, with the default direct route for Apple system services (`bypass-system`) turned off;
- remote control surfaces left disabled by default.

> [!IMPORTANT]
> This is a **privacy and resilience baseline**, not an anonymity tool. See [Limitations](#limitations).

## Files

- `profile.conf` - placeholder profile. Replace the endpoints, UUID/password, REALITY `public-key`/`short-id`/`server-name`, and any other `REPLACE_ME` values with your own server's parameters.
- No extra scripts or modules are required; it uses only built-in Chute features and requires no Pro-only feature.

## Before You Start

- Use **numeric IP addresses** for proxy endpoints when possible. Chute never resolves a proxy server's own hostname through the proxy (`#proxy` routes), so a hostname would be resolved outside the tunnel. The placeholder profile uses documentation IPs for this reason.
- Keep TLS certificate verification enabled (`skip-cert-verify=false`). Do not disable verification to "make it work"; fix the SNI/certificate instead.
- REALITY parameters must match your server exactly: `public-key`, `short-id`, and `server-name` (the disguised SNI, for example a real popular site). REALITY replaces TLS, so do not also set `tls=true` on a REALITY line.
- If your server supports Hysteria2 or TUIC, remember they use QUIC/UDP and may be blocked, throttled, or fingerprinted on hostile networks. This baseline keeps TCP/TLS-based transports and blocks QUIC globally; test any UDP-based transport on the actual target network before relying on it.
- `ipv6 = false` is intentional in the profile: it removes AAAA/AAAA-related traffic and avoids IPv6 leaks when the proxy or DNS path is IPv4-only. If your setup supports IPv6 end to end and you have verified that it stays inside the tunnel, you can enable it.

## How the Pieces Work Together

- **Encrypted DNS through the proxy**: `doh` and `dot` entries carry `#proxy=Main-Proxy`, so DNS queries are sent over the proxy tunnel; `hijack-dns = *:53` intercepts apps that bypass system DNS and use their own resolver. Because DNS depends on the proxy, a proxy outage fails closed (no direct DNS fallback) rather than leaking queries. This holds only while these two are the profile's only resolvers: a `dns-server` entry (including `system`) or a `fallback-dns-server` entry without `#proxy` is asked directly whenever the encrypted servers give no answer, so do not add one.
- **QUIC and UDP**: `block-quic = on` rejects detected QUIC flows (including HTTP/3) everywhere, which makes compatible clients fall back to TCP over the proxy. `udp-policy-not-supported-behaviour = REJECT` prevents UDP from silently going direct when the selected proxy cannot relay it.
- **Fail-closed routing**: only `RULE-SET,LAN,DIRECT` and `.local` are direct; `FINAL,Main-Proxy` sends all other traffic to the proxy chain. Do not add public-domain `DIRECT` rules or `skip-proxy` entries for public hosts.
- **No built-in Apple bypass**: `bypass-system` is on by default. It appends a fixed list of Apple hostnames (push, iCloud gateway, captive-portal check, OCSP, and similar) to `skip-proxy` and adds `IP-CIDR,17.0.0.0/8,DIRECT,no-resolve` just before `FINAL`. The profile sets `bypass-system = false`, so those requests follow `FINAL` like everything else and Apple system services depend on the proxy too. If you remove that line, expect direct connections to Apple hosts and `17.0.0.0/8` in step 5 below.
- **No control listeners**: `external-controller-access`, `external-http-controller`, and `external-mcp-server` are intentionally not enabled. If you enable one later, bind it to loopback or a private overlay with a strong secret; none of these control channels is encrypted.
- **No interception**: do not enable MitM, Replica, or install a custom CA on hostile networks. This profile leaves them off.

## Setup and Verification

1. Create a separate test profile from `profile.conf` and replace all placeholders (a second profile needs Chute Pro; without it, back up your current profile and replace it). Validate it in the app (fix any config errors before connecting).
2. Start Chute and verify the proxy is selected: **Web console → Policies**, Dashboard, or `chute policy list --members`.
3. Verify routing: `chute rule match example.com` should show that `FINAL` sends it to `Main-Proxy`; LAN hosts should match the `LAN` rule set and go `DIRECT`.
4. Verify DNS: open the Web console DNS page or run `chute dns query example.com`; answers should come from the encrypted resolver through the proxy, not the local network resolver. Apps' hard-coded DNS queries should be captured by `hijack-dns`.
5. Verify no unexpected direct traffic: Dashboard/Web console Connections should show only LAN/loopback connections with `DIRECT`; any other direct connection indicates an extra rule or a bypass (for example, plain UDP if a policy cannot relay it).
6. Check UDP/QUIC behavior: HTTP/3 sites should fall back to TCP over the proxy; UDP that cannot be relayed should be rejected, not sent directly.
7. Use `chute diag egress` only for local diagnostics; it reports the physical interface address, not the proxy exit, and is not a leak test. Use an external leak-test service over the tunnel to confirm DNS and IP behavior.

## Operational Notes

- Captive portals usually break under fail-closed DNS/proxy settings. Connect to the captive portal and complete its login before enabling Chute, or use a temporary profile without the strict DNS/proxy rules.
- Local hostnames that rely on the router's DNS will not resolve while encrypted DNS is in use; add explicit `[Host]` mappings or per-domain `server:` rules for LAN names you need.
- Avoid editing configs, downloading updates, or entering credentials on an untrusted network. Keep Chute and the OS updated over a trusted network.
- Device-level security still matters: use a screen lock, full-disk encryption, OS updates, and only install trusted profiles/CAs. Chute does not hide your device from local network observers beyond proxying its traffic.
- Keep backup copies of configs offline; config files can contain proxy credentials and secrets. Never sync them to public locations.

## Limitations

- **Not anonymity software**: the proxy operator and the destination see your traffic metadata and exit IP; the local network can still observe connection timing, volume, and the proxy endpoint. If you need anonymity against a capable adversary, use a dedicated tool with an appropriate threat model (for example Tor with bridges) rather than a single proxy hop.
- DPI systems can still block or throttle unknown protocols, known proxy IPs, or traffic patterns; REALITY and browser fingerprints raise the cost of detection but do not guarantee that every network will allow the connection.
- This profile does not protect against a compromised device, malicious apps with broad permissions, or a coerced unlock.
- Follow the laws, regulations, and provider terms that apply to you. This repository provides configuration examples, not legal advice.
