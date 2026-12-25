import { cp, copyFile, lstat, mkdir, readdir, rm } from "node:fs/promises";
import { basename, dirname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const OUTPUT = resolve(ROOT, "dist");

const PUBLIC_DIRECTORIES = [
  "assets",
  "en",
  "bn",
  "hi",
  ".well-known",
  "openapi",
  "sitemaps",
];

const PUBLIC_FILES = [
  "index.html",
  "404.html",
  "ads.txt",
  "robots.txt",
  "sitemap.xml",
  "_headers",
  "_redirects",
  "_routes.json",
];

const REQUIRED_FUNCTION_FILES = [
  "functions/_middleware.js",
  "functions/robots.txt.js",
];

const FILTERED_FILENAMES = new Set([".DS_Store", "Thumbs.db"]);
const IN_PLACE = process.argv.includes("--in-place");

async function assertType(path, type) {
  const absolute = resolve(ROOT, path);
  const metadata = await lstat(absolute).catch((error) => {
    throw new Error(`Required Pages source path is missing: ${path} (${error.code || error.message})`);
  });

  if (metadata.isSymbolicLink()) {
    throw new Error(`Pages source path must not be a symlink: ${path}`);
  }

  const valid = type === "directory" ? metadata.isDirectory() : metadata.isFile();
  if (!valid) {
    throw new Error(`Expected a regular ${type}: ${path}`);
  }
}

async function countFiles(directory) {
  let files = 0;
  let bytes = 0;

  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name);

    if (entry.isSymbolicLink()) {
      throw new Error(`Symlink found in Pages output: ${path}`);
    }

    if (entry.isDirectory()) {
      const nested = await countFiles(path);
      files += nested.files;
      bytes += nested.bytes;
      continue;
    }

    if (!entry.isFile()) {
      throw new Error(`Unsupported filesystem entry in Pages output: ${path}`);
    }

    const metadata = await lstat(path);
    files += 1;
    bytes += metadata.size;
  }

  return { files, bytes };
}

async function main() {
  if (OUTPUT === ROOT || !OUTPUT.startsWith(`${ROOT}${sep}`)) {
    throw new Error("Refusing to use an unsafe Pages output directory.");
  }

  for (const directory of PUBLIC_DIRECTORIES) {
    await assertType(directory, "directory");
  }

  for (const file of PUBLIC_FILES) {
    await assertType(file, "file");
  }

  for (const file of REQUIRED_FUNCTION_FILES) {
    await assertType(file, "file");
  }

  await rm(OUTPUT, { recursive: true, force: true });
  await mkdir(OUTPUT, { recursive: true });

  for (const directory of PUBLIC_DIRECTORIES) {
    await cp(resolve(ROOT, directory), resolve(OUTPUT, directory), {
      recursive: true,
      force: true,
      filter: (source) => !FILTERED_FILENAMES.has(basename(source)),
    });
  }

  for (const file of PUBLIC_FILES) {
    await copyFile(resolve(ROOT, file), resolve(OUTPUT, file));
  }

  // Pages Functions stay as a sibling of dist at repository root. Pages
  // discovers and compiles ./functions separately from the static output.
  for (const excluded of ["functions", "node_modules", ".github", "docs", "scripts", "supabase"]) {
    const destination = resolve(OUTPUT, excluded);
    try {
      await lstat(destination);
      throw new Error(`Internal directory unexpectedly copied into Pages output: ${excluded}`);
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
  }

  for (const page of ["index.html", "en/index.html", "bn/index.html", "hi/index.html", "_headers", "_redirects", "_routes.json"]) {
    await assertOutputFile(page);
  }

  const { files, bytes } = await countFiles(OUTPUT);
  const isWranglerV4 = process.env.PAGES_WRANGLER_MAJOR_VERSION === "4";
  const defaultLimit = isWranglerV4 ? 100000 : 20000;
  const configuredLimit = Number.parseInt(process.env.PAGES_MAX_FILES || String(defaultLimit), 10);

  if (!Number.isSafeInteger(configuredLimit) || configuredLimit < 1) {
    throw new Error("PAGES_MAX_FILES must be a positive integer.");
  }

  if (files > configuredLimit) {
    throw new Error(
      `Cloudflare Pages output contains ${files.toLocaleString("en-US")} files, exceeding the configured ${configuredLimit.toLocaleString("en-US")} file limit. Reduce the public bundle or use a qualifying paid Pages plan with PAGES_WRANGLER_MAJOR_VERSION=4.`,
    );
  }

  if (IN_PLACE) {
    // Cloudflare's Git integration uploads the configured output directory.
    // The project currently uses the repository root, so replace that build
    // workspace with the exact allowlisted payload rather than exposing
    // repository-only docs, tooling, dependency trees or configuration files.
    for (const directory of PUBLIC_DIRECTORIES) {
      const destination = resolve(ROOT, directory);
      await rm(destination, { recursive: true, force: true });
      await cp(resolve(OUTPUT, directory), destination, { recursive: true, force: true });
    }

    for (const file of PUBLIC_FILES) {
      await copyFile(resolve(OUTPUT, file), resolve(ROOT, file));
    }

    await rm(OUTPUT, { recursive: true, force: true });

    // Pages Functions are discovered from the root /functions directory,
    // separately from the static assets; preserve them for Worker compilation.
    const keepDirectories = new Set([...PUBLIC_DIRECTORIES, "functions"]);
    const keepFiles = new Set(PUBLIC_FILES);
    for (const entry of await readdir(ROOT, { withFileTypes: true })) {
      if (keepDirectories.has(entry.name) || keepFiles.has(entry.name)) continue;
      await rm(resolve(ROOT, entry.name), { recursive: true, force: true });
    }

    const rootOutput = await countFiles(ROOT);
    if (rootOutput.files > configuredLimit) {
      throw new Error(
        `Sanitized Cloudflare Pages root contains ${rootOutput.files.toLocaleString("en-US")} files, exceeding the configured ${configuredLimit.toLocaleString("en-US")} file limit.`,
      );
    }

    console.log(
      `Cloudflare Pages root prepared: ${rootOutput.files.toLocaleString("en-US")} files, ${(rootOutput.bytes / (1024 ** 2)).toFixed(1)} MiB (limit: ${configuredLimit.toLocaleString("en-US")}).`,
    );
    console.log(
      "Only allowlisted public pages, assets, locale bundles, sitemap/discovery files and routing metadata remain.",
    );
    console.log(
      "The root ./functions directory is preserved separately for Cloudflare Pages Functions compilation.",
    );
  } else {
    console.log(
      `Cloudflare Pages output ready: ${files.toLocaleString("en-US")} files, ${(bytes / (1024 ** 2)).toFixed(1)} MiB in dist/ (limit: ${configuredLimit.toLocaleString("en-US")}).`,
    );
    console.log(
      "Only public site content, locale pages, assets, sitemap/discovery files and Pages routing metadata are included.",
    );
    console.log(
      "The root ./functions directory remains outside dist/ and is compiled separately by Cloudflare Pages.",
    );
  }
}

async function assertOutputFile(relativePath) {
  const path = resolve(OUTPUT, relativePath);
  const metadata = await lstat(path).catch(() => null);
  if (!metadata?.isFile()) {
    throw new Error(`Required file was not copied to Pages output: ${relativePath}`);
  }
}

main().catch((error) => {
  console.error(`Cloudflare Pages output preparation failed: ${error.message}`);
  process.exitCode = 1;
});
