// Sets package.json to the next unpublished prerelease version without touching git.
// Usage: node scripts/set-prerelease-version.mjs <major|minor|patch|x.y.z-preid.n> <preid>
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const [increment, preid] = process.argv.slice(2);

if (!increment || !preid) {
    console.error(
        "Usage: node scripts/set-prerelease-version.mjs <major|minor|patch|x.y.z-preid.n> <preid>"
    );
    process.exit(1);
}

const npm = (args) =>
    execFileSync("npm", args, {
        encoding: "utf8",
        shell: process.platform === "win32",
    });

const { name, version } = JSON.parse(
    readFileSync(new URL("../package.json", import.meta.url), "utf8")
);

let next;

if (/^\d+\.\d+\.\d+-.+$/.test(increment)) {
    next = increment;
} else {
    const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);

    if (!match) {
        console.error(
            `package.json version ${version} must be a release version.`
        );
        process.exit(1);
    }

    const [major, minor, patch] = match.slice(1).map(Number);
    const base = {
        major: `${major + 1}.0.0`,
        minor: `${major}.${minor + 1}.0`,
        patch: `${major}.${minor}.${patch + 1}`,
    }[increment];

    if (!base) {
        console.error(`Unknown increment "${increment}".`);
        process.exit(1);
    }

    const prefix = `${base}-${preid}.`;
    const published = [].concat(
        JSON.parse(npm(["view", name, "versions", "--json"]))
    );
    const numbers = published
        .filter((v) => v.startsWith(prefix))
        .map((v) => Number(v.slice(prefix.length)))
        .filter(Number.isInteger);

    next = `${prefix}${numbers.length ? Math.max(...numbers) + 1 : 0}`;
}

npm(["version", next, "--no-git-tag-version"]);
console.log(next);
