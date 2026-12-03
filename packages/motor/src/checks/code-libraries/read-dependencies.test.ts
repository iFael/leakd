import { describe, expect, it } from "vitest";

import { readDependencies } from "./read-dependencies";

function packagesIn(path: string, text: string): readonly string[] {
  return readDependencies([{ path, text }]).dependencies.map(
    (item) => `${item.package.ecosystem}:${item.package.name}@${item.package.version}`,
  );
}

describe("readDependencies, npm", () => {
  it("reads the modern and the old package-lock.json", () => {
    const modern = JSON.stringify({
      lockfileVersion: 3,
      packages: {
        "": { name: "loja" },
        "node_modules/next": { version: "15.0.0" },
        "node_modules/a/node_modules/@scope/b": { version: "1.2.3" },
        "packages/local": { version: "0.0.0" },
      },
    });
    const old = JSON.stringify({
      lockfileVersion: 1,
      dependencies: { lodash: { version: "4.17.15", dependencies: { x: { version: "1.0.0" } } } },
    });

    expect(packagesIn("package-lock.json", modern)).toEqual([
      "npm:next@15.0.0",
      "npm:@scope/b@1.2.3",
    ]);
    expect(packagesIn("web/package-lock.json", old)).toEqual(["npm:lodash@4.17.15", "npm:x@1.0.0"]);
  });

  it("reads pnpm-lock.yaml in the old and the new formats", () => {
    const lock =
      "packages:\n\n  /next@14.2.3:\n    resolution: {}\n  '@scope/b@1.0.0':\n    x: y\n  react@18.3.1(x@1):\n";

    expect(packagesIn("pnpm-lock.yaml", lock)).toEqual([
      "npm:next@14.2.3",
      "npm:@scope/b@1.0.0",
      "npm:react@18.3.1",
    ]);
  });

  it("reads yarn.lock in the classic and the new formats", () => {
    const classic = 'lodash@^4.17.0, lodash@^4.17.15:\n  version "4.17.15"\n  resolved "x"\n';
    const berry = '"@scope/b@npm:^1.0.0":\n  version: 1.0.2\n  resolution: "x"\n';

    expect(packagesIn("yarn.lock", classic + "\n" + berry)).toEqual([
      "npm:lodash@4.17.15",
      "npm:@scope/b@1.0.2",
    ]);
  });
});

describe("readDependencies, Python", () => {
  it("reads only exact versions from requirements.txt", () => {
    const text =
      "# comentário\nDjango==4.2.1\nrequests>=2.0\nflask[async] == 2.0.1 ; python_version>'3'\n";

    expect(packagesIn("requirements.txt", text)).toEqual(["PyPI:Django@4.2.1", "PyPI:flask@2.0.1"]);
  });

  it("reads poetry.lock and Pipfile.lock", () => {
    const poetry = '[[package]]\nname = "pyyaml"\nversion = "5.3"\n';
    const pipfile = JSON.stringify({ default: { jinja2: { version: "==2.10" } }, develop: {} });

    expect(packagesIn("poetry.lock", poetry)).toEqual(["PyPI:pyyaml@5.3"]);
    expect(packagesIn("Pipfile.lock", pipfile)).toEqual(["PyPI:jinja2@2.10"]);
  });
});

describe("readDependencies, what it ignores", () => {
  it("ignores other files, unread files and broken lock files, and repeats nothing", () => {
    const lock = JSON.stringify({ packages: { "node_modules/a": { version: "1.0.0" } } });
    const result = readDependencies([
      { path: "package.json", text: '{"dependencies":{"a":"^1"}}' },
      { path: "big/package-lock.json", text: null },
      { path: "broken/package-lock.json", text: "{nada" },
      { path: "a/package-lock.json", text: lock },
      { path: "b/package-lock.json", text: lock },
    ]);

    expect(result.hasDependencyFile).toBe(true);
    expect(result.dependencies).toEqual([
      { package: { ecosystem: "npm", name: "a", version: "1.0.0" }, file: "a/package-lock.json" },
    ]);
    expect(readDependencies([{ path: "src/a.ts", text: "x" }]).hasDependencyFile).toBe(false);
  });
});
