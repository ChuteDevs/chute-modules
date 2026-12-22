# Security Policy

## Reporting a Problem

If you find a security issue in a module or script in this repository (for example, hidden data exfiltration, unexpected request modification, or a dangerous MitM configuration), **please do not** post exploitable details or sensitive information in a public issue.

- Use [**Report a vulnerability**](https://github.com/ChuteDevs/chute-modules/security/advisories/new) to open a private report on GitHub.
- You can also write to [support@chute.life](mailto:support@chute.life).
- Include the affected file, impact, and a minimal reproduction. Do not attach real subscriptions, nodes, or credentials.

## Scope

The following fall within this repository's security scope:

- Sample scripts or modules that contain hidden data exfiltration, credential collection, or other dangerous behavior.
- Examples that expand the MitM decryption scope beyond what they declare.
- Design flaws in configuration files or scripts that leak user-sensitive information.

Vulnerabilities in the Chute apps or Chute services are outside this repository's scope; please report those through official Chute support channels.

## Maintainer Commitment

- Manually review all script and module changes.
- Never merge obfuscated or minified code, and never accept real nodes or subscriptions.
- If malicious content is found after merge, revert it promptly and document the action in the repository.
