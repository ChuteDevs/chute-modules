/**
 * Type: http-request-before-send
 * Purpose: Recursively replace sensitive fields in a JSON request body with "[REDACTED]". Useful for debugging and demos.
 *
 * Config example:
 *   [Script]
 *   SanitizePayload = type=http-request-before-send, script-path=/path/to/redact-json-fields.js, pattern=^https://httpbin\.org/anything, requires-body=true, argument="password,token,secret"
 *
 * Argument: optional; comma-separated field names (case-insensitive). Default: "password,token,secret".
 * Notes: Only enable this when you intentionally want to modify request bodies. Non-JSON bodies pass through unchanged.
 * Requirements: Chute Pro; HTTPS requests require MitM for the target host.
 */
var DEFAULT_FIELDS = "password,token,secret";
var fields = {};

($argument || DEFAULT_FIELDS).split(",").forEach(function (name) {
    var key = name.trim();
    if (key) {
        fields[key.toLowerCase()] = true;
    }
});

function redact(value) {
    if (Array.isArray(value)) {
        return value.map(redact);
    }
    if (value && typeof value === "object") {
        var out = {};
        Object.keys(value).forEach(function (key) {
            out[key] = fields[key.toLowerCase()] ? "[REDACTED]" : redact(value[key]);
        });
        return out;
    }
    return value;
}

if (!$request.body) {
    $done({});
} else {
    try {
        var parsed = JSON.parse($request.body);
        $done({ body: JSON.stringify(redact(parsed)) });
    } catch (e) {
        console.warn("redact-json-fields: request body is not JSON, pass through");
        $done({});
    }
}
