/**
 * Type: http-response
 * Purpose: Recursively remove specified fields from a JSON response body (for example ads, sponsored content, or tracking fields).
 *
 * Config example:
 *   [Script]
 *   StripFields = type=http-response, script-path=/path/to/strip-json-fields.js, pattern=^https://httpbin\.org/json, requires-body=true, argument="ads,sponsored,banner"
 *
 * Argument: optional; comma-separated field names (case-insensitive). Default: "ads,sponsored,banner".
 * Notes: Non-JSON bodies pass through unchanged. Removing fields may break features that depend on them; adjust for the target API.
 * Requirements: Chute Pro; HTTPS requests require MitM for the target host.
 */
var DEFAULT_FIELDS = "ads,sponsored,banner";
var fields = {};

($argument || DEFAULT_FIELDS).split(",").forEach(function (name) {
    var key = name.trim();
    if (key) {
        fields[key.toLowerCase()] = true;
    }
});

function clean(value) {
    if (Array.isArray(value)) {
        return value.map(clean);
    }
    if (value && typeof value === "object") {
        var out = {};
        Object.keys(value).forEach(function (key) {
            if (!fields[key.toLowerCase()]) {
                out[key] = clean(value[key]);
            }
        });
        return out;
    }
    return value;
}

if (!$response.body) {
    $done({});
} else {
    try {
        var parsed = JSON.parse($response.body);
        $done({ body: JSON.stringify(clean(parsed)) });
    } catch (e) {
        console.warn("strip-json-fields: response body is not JSON, pass through");
        $done({});
    }
}
