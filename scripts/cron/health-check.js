// Type: cron
// Purpose: Probe connectivity every 30 minutes and notify once on failure or recovery, without spamming.
//
// Config example:
//   [Script]
//   HealthCheck = type=cron, script-path=/path/to/health-check.js, timeout=15, cron-expression=*/30 * * * *
//
// Notes:
// - Chute only uses the minute field (with */N) of a cron expression, with a minimum interval of 60 seconds; other minute values trigger every 60 seconds.
// - The script timeout (15 seconds) must be greater than the $httpClient timeout (5 seconds here).
// - $done({}) must be called inside the callback, not synchronously before the request finishes.
// Requirements: Chute Pro.
var TEST_URL = "https://www.gstatic.com/generate_204";
var STATE_KEY = "chute-modules.health-check.last";
var last = $persistentStore.read(STATE_KEY);

$httpClient.head(TEST_URL, { timeout: 5 }, function (error, response) {
    var ok = !error && response && response.status === 204;

    if (!ok) {
        var reason = error || (response ? "status " + response.status : "no response");
        console.warn("health-check failed: " + reason);
        if (last !== "fail") {
            $notification.post("Chute Health Check", "Connectivity failed", String(reason));
            $persistentStore.write("fail", STATE_KEY);
        }
    } else {
        console.log("health-check OK");
        if (last === "fail") {
            $notification.post("Chute Health Check", "Connectivity restored", "Probe is reachable again");
            $persistentStore.write("ok", STATE_KEY);
        } else if (last === null) {
            $persistentStore.write("ok", STATE_KEY);
        }
    }

    $done({});
});
