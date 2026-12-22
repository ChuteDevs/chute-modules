/**
 * Type: dns
 * Purpose: Return fixed answers for internal domains; pass all other domains through to normal DNS resolution.
 *
 * Config example:
 *   [Host]
 *   *.internal.test = script:InternalDNS
 *
 *   [Script]
 *   InternalDNS = type=dns, script-path=/path/to/internal-hosts.js
 *
 * Notes:
 * - .internal.test is a reserved example domain; replace the entries below with your own internal records.
 * - When the script returns no address, resolution falls back to normal DNS.
 * Requirements: Chute Pro.
 */
var HOSTS = {
    "gitlab.internal.test": "10.0.0.10",
    "registry.internal.test": "10.0.0.11",
    "monitor.internal.test": "10.0.0.12"
};

if (Object.prototype.hasOwnProperty.call(HOSTS, $domain)) {
    $done({ address: HOSTS[$domain], ttl: 3600 });
} else {
    $done({});
}
