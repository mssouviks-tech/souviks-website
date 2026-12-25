import { cp, mkdir, readdir, rm, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUTPUT = path.join(ROOT, "dist");

// Publish only the public website tree. Keep source, tests, migrations and
// repository documentation out of the Pages asset bundle. Cloudflare Pages
// Functions are discovered separately from the repository-root functions/ dir.
const PUBLIC_DIRECTORIES = [
    ".well-known",
    "assets",
    "bn",
    "en",
    "hi",
    "openapi",
    "sitemaps",
];

const PUBLIC_FILES = [
    "404.html",
    "_headers",
    "_redirects",
    "_routes.json",
    "ads.txt",
    "index.html",
    "robots.txt",
    "sitemap.xml",
];

const REQUIRED_OUTPUT = [
    "index.html",
    "404.html",
    "_headers",
    "_redirects",
    "_routes.json",
    "robots.txt",
    "sitemap.xml",
    ".well-known/api-catalog",
    "openapi/catalog.json",
    "assets/data/products.json",
    "assets/js/site-core.js",
    "assets/css",
    "en/index.html",
    "en/exports.html",
    "hi/index.html",
    "hi/exports.html",
    "bn/index.html",
    "bn/exports.html",
    "sitemaps/pages.xml",
    "sitemaps/products.xml",
];

const EXCLUDED_OUTPUT = [
    "functions",
    "docs",
    "scripts",
    "supabase",
    "node_modules",
    "package.json",
    "package-lock.json",
];

async function exists(target) {
    try {
        await stat(target);
        return true;
    } catch (error) {
        if (error && error.code === "ENOENT") return false;
        throw error;
    }
}

async function countFiles(directory) {
    let count = 0;
    for (const entry of await readdir(directory, { withFileTypes: true })) {
        const target = path.join(directory, entry.name);
        if (entry.isDirectory()) {
            count += await countFiles(target);
        } else {
            count += 1;
        }
    }
    return count;
}

async function main() {
    for (const relative of [...PUBLIC_DIRECTORIES, ...PUBLIC_FILES]) {
        const source = path.join(ROOT, relative);
        if (!(await exists(source))) {
            throw new Error(`Required public source path is missing: ${relative}`);
        }
    }

    await rm(OUTPUT, { recursive: true, force: true });
    await mkdir(OUTPUT, { recursive: true });

    for (const relative of PUBLIC_DIRECTORIES) {
        await cp(path.join(ROOT, relative), path.join(OUTPUT, relative), {
            recursive: true,
            force: true,
            dereference: false,
        });
    }

    for (const relative of PUBLIC_FILES) {
        await cp(path.join(ROOT, relative), path.join(OUTPUT, relative), {
            force: true,
            dereference: false,
        });
    }

    for (const relative of REQUIRED_OUTPUT) {
        if (!(await exists(path.join(OUTPUT, relative)))) {
            throw new Error(`Cloudflare Pages output is missing required path: ${relative}`);
        }
    }

    for (const relative of EXCLUDED_OUTPUT) {
        if (await exists(path.join(OUTPUT, relative))) {
            throw new Error(`Non-public repository path leaked into Pages output: ${relative}`);
        }
    }

    const fileCount = await countFiles(OUTPUT);
    console.log(
        `Prepared Cloudflare Pages output at dist: ${fileCount} files, ${PUBLIC_DIRECTORIES.length} public directories and ${PUBLIC_FILES.length} root files.`,
    );
}

main().catch((error) => {
    console.error(error instanceof Error ? error.stack : error);
    process.exitCode = 1;
});
