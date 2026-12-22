/**
 * Type: generic
 * Purpose: Log local environment and network details and post a local notification for troubleshooting.
 *
 * Config example:
 *   [Script]
 *   Diagnostics = type=generic, script-path=/path/to/diagnostics.js
 *
 * Notes:
 * - Chute does not run generic scripts automatically. Run it from the script list, or call
 *   POST /api/scripts/run on the HTTP control API.
 * - Everything stays local; nothing is sent over the network.
 * Requirements: Chute Pro.
 */
var info = {
    system: $environment.system,
    appVersion: $environment.appVersion,
    language: $environment.language,
    deviceModel: $environment.deviceModel,
    dns: $network.dns,
    primaryAddress: $network.v4 && $network.v4.primaryAddress ? $network.v4.primaryAddress : null
};

console.warn("Chute diagnostics: " + JSON.stringify(info));

var summary = info.system + " | " + info.appVersion;
if (info.primaryAddress) {
    summary += " | " + info.primaryAddress;
}
$notification.post("Chute Diagnostics", summary, "Details were written to the Chute log");
$done({});
