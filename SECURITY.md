# Security

Report potential vulnerabilities privately through GitHub security reporting if enabled; avoid posting secrets or personal information in issues.

## Initial threat model

External card records and imported local backups are untrusted. The UI uses textContent and explicit DOM APIs instead of inserting remote HTML. Card images and API requests are restricted to explicit HTTPS hosts. Imports have size and quantity bounds. No credentials, payment processing, accounts or third-party analytics are required.

Browser storage is not encrypted and is not a durable backup. Export JSON if preserving deck and collection state matters. A hostile extension or compromised browser can access local state.

GitHub Actions should use least privilege and reviewed actions. Future work includes browser-level security tests, dependency and supply-chain checks when dependencies are introduced, stronger schema validation, and documented static-hosting security limitations.
