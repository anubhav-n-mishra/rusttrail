# Security policy

Security fixes target the latest deployment and the current `main` branch.

## Report a vulnerability

Use [GitHub’s private vulnerability reporting form](https://github.com/anubhav-n-mishra/rusttrail/security/advisories/new). If the form is unavailable, contact [Anubhav Mishra](https://github.com/anubhav-n-mishra) through a private method listed on the profile. Please keep vulnerability details, personal data and credentials out of public issues.

Include the affected version or commit, browser and operating system, a description of the security impact and the minimum steps needed to confirm it. The maintainers will acknowledge the report when available and coordinate disclosure with you.

## Execution and data boundaries

The public app serves static files. The browser runner compiles and runs code locally using a worker and WebAssembly. The optional `npm run native` helper runs on loopback and can invoke installed Cargo with the privileges of the local user. Use it only with trusted projects. Keep native execution out of public deployments.

Learner progress and code are stored on the learner’s device. Treat exported backups as private. Reports about escaping a local execution boundary or accessing another learner’s code are relevant here. Hidden practice cases are shipped to the browser and can be inspected by design.
