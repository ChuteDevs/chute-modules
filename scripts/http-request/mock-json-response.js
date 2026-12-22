/**
 * Type: http-request
 * Purpose: Return a synthetic JSON response without sending the request upstream.
 *
 * Config example:
 *   [Script]
 *   MockJSON = type=http-request, script-path=/path/to/mock-json-response.js, pattern=^https://httpbin\.org/mock/script, argument=hello
 *
 * Argument: optional; returned as the message field (default: "hello from chute-modules").
 * Requirements: Chute Pro; HTTPS requests require MitM for the target host.
 */
var message = $argument || "hello from chute-modules";

$done({
    response: {
        status: 200,
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({ ok: true, message: message, source: "chute-modules" })
    }
});
