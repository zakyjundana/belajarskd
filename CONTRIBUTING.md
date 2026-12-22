# Contributing to Belajar SKD

Thank you for your interest in contributing to Belajar SKD. Contributions that improve reliability, accessibility, educational quality, security, and maintainability are welcome.

## Before you start

1. Read the [README](README.md) to understand the project and its local checks.
2. Review [CONTENT-LICENSE.md](CONTENT-LICENSE.md). The MIT License covers the project software code only; it does not automatically license the question bank, answer explanations, editorial materials, or media assets.
3. For substantial changes, open an issue first to discuss the proposed approach.
4. Do not include secrets, credentials, personal data, or production configuration in commits, issues, screenshots, or test fixtures.

## What you can contribute

- Bug fixes and regression tests.
- Accessibility, usability, and performance improvements.
- Documentation corrections and improvements.
- Security fixes and responsible vulnerability reports.
- Improvements to question-bank validation and educational quality.

Question-bank contributions require particular care. Do not submit copied or unlicensed exam questions, answer explanations, images, or other protected material. For factual or legal claims, include reliable primary sources and relevant references. Do not present practice questions as official government questions unless that status is verifiable.

## Development workflow

1. Fork the repository and create a focused branch from `main`.
2. Make the smallest coherent change that addresses the issue.
3. Add or update tests for behavior changes and bug fixes.
4. Run the relevant checks locally:
   ```bash
   npm test
   npm run audit:questions
   npm run audit:tkp-scores
   ```
   Run the checks applicable to your change. If a command cannot be run, state that clearly in your pull request.
5. Review your own diff. Remove debug code, generated files that are not intended to be committed, secrets, and unrelated changes.
6. Open a pull request against `main`.

## Continuous integration

`.github/workflows/test.yml` is the single test pipeline. It runs on every pull request, including stacked pull requests whose base branch is not `main`, and on pushes to `main` and `qa/**`. It runs the Node test suite, the Python converter reproduction check, the bank audits, and the bank validators listed in the README.

Keep the pipeline in that one workflow. Add a job there rather than a second workflow file, otherwise every push runs the same tests twice.

## Pull request checklist

Please include:

- A clear summary of the problem and proposed change.
- Related issue link, if applicable.
- The tests and audit commands you ran, with their actual results.
- Screenshots or reproduction steps for user-facing changes, when useful.
- Any migration, deployment, compatibility, or security considerations.
- Confirmation that you have the right to submit the contributed code and materials under the applicable project terms.

Do not claim checks passed unless you ran them and verified the results.

## Code and content expectations

- Preserve existing behavior unless the change intentionally modifies it.
- Prefer clear, maintainable code and focused changes.
- Add regression coverage for fixed bugs.
- Keep authentication, authorization, privacy, and data-ownership boundaries intact.
- Do not weaken security controls merely to make tests pass.
- Keep answer keys, scoring logic, and explanations consistent; document editorial uncertainty rather than guessing.
- Attribute and link authoritative sources when adding factual or legal educational content.

## Reporting security vulnerabilities

Please do not disclose exploitable vulnerabilities in public issues or pull requests. Contact the repository maintainer privately through the contact method listed on the GitHub profile or repository, and include enough detail to reproduce the issue safely. Avoid sending real user data, credentials, or production secrets.

## Review and merge

Submitting a pull request does not guarantee acceptance. The maintainer may request changes, ask for evidence, or close contributions that are out of scope, unsafe, insufficiently tested, or incompatible with the project's goals.

Thank you for helping make Belajar SKD more reliable and useful for learners.
