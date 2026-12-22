# Contributing

Contributions of modules, scripts, configuration templates, and rule sets for Chute are welcome. The goal of this repository is to be **reliable, readable, and reviewable**, not a bulk mirror of lists from elsewhere on the internet.

## What We Accept

- `.sgmodule` modules for real use cases, tested in Chute.
- Minimal, working JavaScript examples covering a script type or API feature.
- Configuration templates and policy group examples with no real nodes.
- Rule set snippets for ad blocking, privacy, DNS, debugging, or automation.

## What We Do Not Accept

- Real nodes, subscription URLs, proxy provider details, passwords, UUIDs, private keys, licenses, or cookies.
- Obfuscated, minified, `eval`-based, or remote-code-loading scripts.
- Scripts or modules that collect, upload, or exfiltrate user data or credentials.
- Rules or scripts that bypass DRM, paywalls, or regional streaming restrictions, or are intended for piracy or abuse.
- Large copies of third-party rule sets with unclear licensing (link to the upstream project and respect its license).
- Duplicate examples that only rename an existing one.

## Checklist Before Submitting

1. Verify the example in a **test configuration** in Chute, and note the platform and Chute version you tested (if known).
2. Modules:
   - Include `#!name` and `#!desc`, and note when Chute Pro is required.
   - Only use sections supported in modules (`[Rule]`, `[Host]`, `[MITM]`, `[Script]`, rewrite sections, `[Map Local]`, and `[General]` list merging).
   - Keep HTTPS test targets limited to safe domains such as `example.com` and `httpbin.org`.
3. Scripts:
   - Put the script type, purpose, configuration snippet, and parameters in a header comment.
   - Handle invalid input gracefully (for example, pass through when `JSON.parse` fails) instead of corrupting requests or responses.
   - Call `$done()` on every path; call it inside async callbacks, not synchronously before the request finishes.
4. Configs and rules:
   - Use documentation-only addresses (`192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`) or `example.com` for nodes.
   - Rule-set files contain policy-free leaf rules only, with no `FINAL`.
5. Update the relevant `README.md` index.

## Naming and Directories

- Modules: `modules/<kebab-case>.sgmodule`
- Scripts: `scripts/<type>/<kebab-case>.js`
- Configs: `configs/<purpose>.conf`
- Rule sets: `rules/<purpose>.txt`
- Recipes: `recipes/<kebab-case>/README.md` plus `profile.conf` (or a snippet)

## License

By submitting a contribution, you agree to release it under the [MIT](LICENSE) license. When referencing third-party content, keep the original attribution and license notice.
