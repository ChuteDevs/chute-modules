# Apple TV as a Home Proxy Hub (LAN HTTP/SOCKS Proxy)

## Goal

Run Chute on an Apple TV and let other devices on the same LAN use it as their HTTP and SOCKS5 proxy. Combined with the Mac remote-management recipe, the Apple TV becomes a small, always-on "home proxy hub" that you can monitor and control from a Mac.

> [!IMPORTANT]
> This is a **proxy server for LAN clients**, not a transparent router/gateway. Client devices must point their HTTP/SOCKS proxy settings at the Apple TV (or apps must honor those settings). Chute tvOS does not do DHCP, NAT, transparent forwarding, or automatic policy routing for other devices.

## What It Combines

- `allow-wifi-access = true` plus explicit `interface = 0.0.0.0` / `socks-interface = 0.0.0.0` to expose the HTTP (`port`) and SOCKS5 (`socks-port`) listeners on the LAN;
- `http-auth` credentials so arbitrary LAN devices cannot use the proxy;
- placeholder upstream proxy nodes and policy groups, with local/LAN rules kept direct;
- optional remote-management listeners (`external-controller-access` for Chute Dashboard, `external-http-controller` for CLI/Web console) left commented out by default.

## Prerequisites

- **Chute Pro on the Apple TV**: serving LAN clients (`allow-wifi-access`) is a Pro feature; without it, both listeners stay on loopback and do not start on tvOS.
- Apple TV and client devices on the same trusted LAN. Reserve a fixed IP for the Apple TV in your router's DHCP settings.
- A working upstream proxy config; replace the placeholder `[Proxy]` entries or merge in your own subscription/nodes.
- Apple TV kept awake/connected; the tunnel stops if the Apple TV sleeps or the app is updated. Check Apple TV sleep settings and do not expose this service on untrusted networks.

## Files

- `profile.conf` - Apple TV profile with LAN proxy listeners, authentication, placeholder upstream proxies, and commented remote-management keys.

## Setup

1. Edit `profile.conf` and replace:
   - `http-auth` credentials with a long random password (the username cannot contain `:`);
   - `[Proxy]` placeholders (or merge in your working `[Proxy]` / `[Proxy Group]` sections).
2. Import the profile on the Apple TV (URL download, Wi-Fi upload, or Chute iOS remote upload).
3. Start Chute on the Apple TV. Verify the listeners from a Mac on the same LAN:

```bash
# Replace 192.168.1.50 and credentials with your values.
curl -x http://media:REPLACE_WITH_PASSWORD@192.168.1.50:8118 -I https://example.com
curl -x socks5h://media:REPLACE_WITH_PASSWORD@192.168.1.50:8119 -I https://example.com
```

If the requests succeed, point client devices' Wi-Fi/system proxy settings at `192.168.1.50:8118` (HTTP) or `192.168.1.50:8119` (SOCKS5) with the same username and password. On iPhone/iPad/macOS, configure the proxy under the Wi-Fi network settings; on Android, configure it per Wi-Fi network; on desktop apps, set the app's proxy setting.

4. Watch traffic from the Mac: Chute Dashboard shows a `Remote` group for clients using the Apple TV as a proxy, and the Web console/CLI show the same connections.

## Remote Management (Optional)

Chute on Apple TV can be managed from a Mac while the engine is running:

- **Chute Dashboard**: uncomment `external-controller-access = REPLACE_WITH_LONG_PASSWORD@0.0.0.0:6155` in `profile.conf`, set a strong password, then connect from Chute Dashboard on the Mac (network connection). This is the binary control channel used by Dashboard.
- **`chute` CLI / Web console**: uncomment the `external-http-controller` / `external-http-secret` / `external-http-ui` lines, set a long random token, reload the config, then from the Mac:

```bash
chute remote add tv 192.168.1.50:9090 --token-file ~/.config/chute/tv.token
chute top --remote tv
chute --remote tv status
```

The HTTP control API is plaintext HTTP. Bind it only on a trusted LAN (or a private overlay such as Tailscale/WireGuard) and never port-forward it to the internet. See [`../remote-macos-management/`](../remote-macos-management/) for the full CLI/Dashboard/MCP workflow and security checklist.

## Security Notes

- **Do not enable LAN access without `http-auth`**. The proxy listeners have no authentication unless `http-auth` is set.
- Use WPA2/WPA3 on the LAN, keep guest/IoT devices separated, and disable this recipe on networks you do not control. Do not expose ports 8118, 8119, 6155, 9090, or 6180 to the WAN.
- `allow-wifi-access` makes the HTTP and SOCKS5 proxies available to every device that can reach the Apple TV's IP. Treat the proxy credentials like a Wi-Fi password.
- LAN clients that resolve DNS locally or use their own DoH bypass Chute's resolver; the HTTP proxy still tunnels connections, but full DNS control requires clients to use Chute's tunnel or a configured private DNS. If a client app does not honor system proxy settings, configure that app's proxy setting explicitly (or use another solution for transparent routing).
- The Apple TV has no SSID/subnet matching (a `subnet` group always uses `default`) and no UI LAN toggle; use the config flag above. There is also no MitM row in the tvOS UI, but this recipe does not need MitM.
- Chute's SOCKS5/HTTP listeners do not provide TLS encryption to LAN clients; credentials and client-to-Apple-TV traffic stay on the LAN. Do not use this over an untrusted network.
