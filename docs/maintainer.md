# Maintainer guide

Anubhav Mishra maintains RustTrail. Start larger design changes in GitHub Issues and record the rationale in the pull request or linked issue.

## Before opening the repository

- Review every branch and tag you will publish for credentials, private artifacts and personal information. The current commit history includes an author email. Decide whether to publish it. If it needs removal, coordinate a clean publication history before changing visibility. Deleting a file from the current tree does not remove it from older commits.
- Confirm the copyright holder and permission to redistribute the hero artwork, illustrations and branding assets. Review any curriculum adapted from references. Keep the [license scope and notices](../THIRD_PARTY_NOTICES.md) accurate.
- Confirm that CI runs successfully on GitHub. Configure a `main` ruleset to require pull requests and the CI check on Node 24. Block force pushes and branch deletion. If you are the only maintainer, make sure you can still merge your own contributions without an unavailable second approver.
- Enable private vulnerability reporting and verify the report link in [SECURITY.md](../SECURITY.md). Enable GitHub’s available secret scanning and push protection. Review Dependabot alerts and keep workflow permissions read-only unless a job needs more.
- Review the connected deployment. Give fork pull requests no production secrets, review any automatic external previews and make sure a contributor can build the repo without private dependencies. Keep the native Cargo helper local.
- Once the owner approves publication, review GitHub’s visibility consequences and switch the repo to public. Check the README, license detection, issue templates and contributor instructions from a signed-out session. [GitHub repository visibility](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility).

## Review and release

1. Review the source diff, verify the lockfile and run `npm test`. When the compiler, storage or cache changes, test a first install and an offline update path. Verify the same content still opens on a previously saved progress backup.
2. Preview the deployment over HTTPS. Check one lesson, one accepted and one rejected submission, installation, compiler download and offline compile. Check desktop and phone layouts. Test an installed PWA on a phone if the change touches permissions, storage or notifications.
3. For a release tag, summarize learner-visible changes, contributor changes and any compatibility notes. Ship the license and notices with any distributed build.
4. If production breaks, restore the last verified Vercel deployment. Reopen the PWA online and confirm which build the service worker serves. Keep versioned compiler URLs available when cached clients may still request them. Use a follow-up fix or revert in Git to bring source and production back into sync.

## Refresh the browser toolchain

1. Compare upstream package license and provenance files, pinned versions and output hashes. Check that every redistributed binary continues to have its required notices and any necessary source availability.
2. Update the chunk names in `tools/prepare.mjs` and review the patch points in `tools/terminal.mjs`. Preserve original binary bytes when copying assets.
3. Update the asset directory, Vercel cache rules, runtime URL and expected cache sizes as needed. Run the full browser and curriculum tests on a clean preview origin.
4. Update the attribution inventory if a redistributable component changed. Keep upstream copyright statements and license text intact.

[GitHub rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets) · [Private vulnerability reporting](https://docs.github.com/en/code-security/how-tos/report-and-fix-vulnerabilities/configure-vulnerability-reporting/configure-for-a-repository)
