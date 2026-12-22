/**
 * Type: event
 * Purpose: Probe connectivity after a network change and switch a policy group between primary and backup policies.
 *
 * Config example:
 *   [Script]
 *   NetSwitch = type=event, script-path=/path/to/network-switch.js, timeout=15, event-name=network-changed, argument="Main-Group,Primary,Backup"
 *
 * Argument: optional; "group name,policy when reachable,policy on failure".
 *           Default: "Main-Group,Primary,Backup". Make sure these names exist in your configuration.
 * Notes: $httpClient is available in event scripts; call $done({}) inside the callback.
 * Requirements: Chute Pro.
 */
var args = ($argument || "Main-Group,Primary,Backup").split(",").map(function (s) {
    return s.trim();
});
var groupName = args[0] || "Main-Group";
var primary = args[1] || "Primary";
var backup = args[2] || "Backup";

$httpClient.head("https://www.gstatic.com/generate_204", { timeout: 5 }, function (error, response) {
    var ok = !error && response && response.status === 204;
    var target = ok ? primary : backup;

    try {
        $klne.selectPolicy(groupName, target);
        console.log("NetSwitch (" + $event.name + "): " + groupName + " -> " + target);
    } catch (e) {
        console.warn("NetSwitch: selectPolicy failed: " + e);
    }

    $done({});
});
