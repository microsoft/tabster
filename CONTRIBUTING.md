# Contributing

This project welcomes contributions and suggestions. Most contributions require you to agree to a
Contributor License Agreement (CLA) declaring that you have the right to, and actually do, grant us
the rights to use your contribution. For details, visit https://cla.opensource.microsoft.com.

When you submit a pull request, a CLA bot will automatically determine whether you need to provide
a CLA and decorate the PR appropriately (e.g., status check, comment). Simply follow the instructions
provided by the bot. You will only need to do this once across all repos using our CLA.

This project has adopted the [Microsoft Open Source Code of Conduct](https://opensource.microsoft.com/codeofconduct/).
For more information see the [Code of Conduct FAQ](https://opensource.microsoft.com/codeofconduct/faq/) or
contact [opencode@microsoft.com](mailto:opencode@microsoft.com) with any additional questions or comments.

## Setup

- Use Node.js 24, matching `.nvmrc` and CI.
- npm install

Dependency upgrades should use stable releases rather than alpha or beta
dist-tags. TypeScript stays on 6.0.x in the library and docs because the current
typescript-eslint release requires TypeScript below 6.1 (TypeScript 7 is out).
Babel stays on the latest compatible 7.x releases (Babel 8 is out) because
Jest's `babel-preset-current-node-syntax` still depends on Babel 7-only syntax
plugins.

Docusaurus now resolves the official `image-size` 2.0.4 release, which includes
the fixes for GHSA-w3rx-r6r6-pgpr and GHSA-5p2g-fcmc-qvqq. The temporary
PNG-only replacement has been removed; the docs tests retain Docusaurus
integration coverage and bounded malformed-image regression checks. The
`qs` and `webpack` overrides have also been removed because their consumers
now accept the fixed releases.

Dependency ranges still require overrides for `basic-ftp` in the root and
`postcss-selector-parser`, `serialize-javascript`, `tinypool` and `uuid` in the
docs to resolve fixed official releases. Jest 30 still requires `glob` 13 and
`minimatch` 10, and `test-exclude` requires `minimatch` 10 and 9, so the root
overrides them to the patched `glob` 14 and `minimatch` 11 (GHSA-qxr8-q827-836c,
GHSA-g3hv-75wg-m249). These overrides are scoped to those packages because
`copyfiles` needs `minimatch` 3; if a regenerated lockfile hoists `minimatch` 11
where `glob` 7 resolves it, `npm ls` reports it as invalid. Recheck these
overrides at each dependency bump.
The root also overrides `@istanbuljs/load-nyc-config` to use `js-yaml` 4.3.2,
matching the YAML version used by the other tooling and removing the
vulnerable `sprintf-js` dependency. The loader uses the supported `load` API.
The local `brace-expansion` adapters remain necessary for older
minimatch consumers that expect a callable CommonJS export.

## Available commands

### build

`npm run build` - builds codebase.

### start

`npm start` - runs storybook.

`npm start:storybook` - to run storybook in the uncontrolled codepath of tabster.

### test

`npm run test` - to run all tests

`npm run test:uncontrolled` - to run all tests in the uncontrolled codepath of tabster.

The browser test runner builds and serves the Vite test page automatically;
no separate Storybook server is required.

`npm run test:dom -- --runInBand` - runs isolated JSDOM focus-discovery and
instance-lifetime regressions using real DOM and focus APIs, without starting a
browser. These cover the opt-in non-layout policy, not browser-equivalent
rendering, keyboard navigation, or assistive technologies.

`npm run build-bundle && npm run test:modules` - builds and checks actual ESM
imports and CJS requires with JSDOM discovery/focus and default-policy controls.
Keep the existing browser suites as controls for layout-aware behavior.

`npm test --prefix docs` - checks Docusaurus image-size integration and
malformed-image regressions without a browser.

### format

`npm run format` - to use prettier to format the codebase.

### lint

`npm run lint` - runs eslint on the codebase.

## Releasing

The "Tabster release" Azure pipeline publishes to npm but cannot push to GitHub.

### Official release

1. On a new branch from an up-to-date `master`, run
   `npm run release -- <patch|minor|major|x.y.z>`. This bumps the version,
   updates `CHANGELOG.md` and commits locally (no tag, push or publish).
2. Push the branch and merge it to `master` through a pull request. The
   "Tag release" GitHub workflow then tags the merge commit as `vX.Y.Z`.
3. Run the release pipeline on `master` with `prerelease=false`. It publishes
   the version from `package.json` and fails if that version is already on npm.

### Prerelease

Run the release pipeline with `prerelease=true`, `prereleaseTag` (e.g.
`canary`) and `publishVersion` set to `major`, `minor`, `patch` or an explicit
version such as `8.9.0-canary.3`. The pipeline publishes the next unpublished
`<next version>-<prereleaseTag>.N` under the `prereleaseTag` dist-tag without
changing git.
