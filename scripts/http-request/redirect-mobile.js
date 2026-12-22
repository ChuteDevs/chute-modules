/**
 * Type: http-request
 * Purpose: Redirect mobile devices to a mobile site with a 302; pass other devices through.
 *
 * Config example:
 *   [Script]
 *   RedirectMobile = type=http-request, script-path=/path/to/redirect-mobile.js, pattern=^https://example\.com, argument=https://m.example.com
 *
 * Argument: optional; mobile site base URL (default: "https://m.example.com").
 * Requirements: Chute Pro; HTTPS requests require MitM for the target host.
 */
var mobileBase = ($argument || "https://m.example.com").replace(/\/+$/, "");
var ua = $request.headers["User-Agent"] || "";

if (/Mobile|Android|iPhone|iPad|iPod/i.test(ua)) {
    var pathAndQuery = $request.url.replace(/^https?:\/\/[^/]+/i, "") || "/";
    $done({
        response: {
            status: 302,
            headers: { "Location": mobileBase + pathAndQuery },
            body: ""
        }
    });
} else {
    $done({});
}
