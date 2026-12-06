import { readdirSync, readFileSync } from "node:fs";
import { extname, relative, resolve } from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const rootDir = fileURLToPath(new URL("../", import.meta.url));
const require = createRequire(import.meta.url);
const espree = require("espree");
const postcss = require("postcss");
const ignoredDirectories = new Set([
  ".git",
  ".vite",
  "build",
  "coverage",
  "dist",
  "graphify-out",
  "node_modules",
]);
const sourceExtensions = new Set([".js", ".jsx", ".mjs", ".css"]);
const sourceFiles = [];
const violations = [];
const parseErrors = [];

const collectSourceFiles = (directory) => {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) {
      if (!ignoredDirectories.has(entry.name)) {
        collectSourceFiles(path);
      }
    } else if (sourceExtensions.has(extname(entry.name))) {
      sourceFiles.push(path);
    }
  }
};

const isAllowedComment = (value, beforeComment) => {
  const text = value.replace(/^\s*\* ?/gm, "").trim();
  const headerPrefix = beforeComment
    .replace(/^\uFEFF?#![^\r\n]*(?:\r?\n|$)/, "")
    .trim();
  return (
    /^(?:eslint(?:[-\s:]|$)|global(?:\s|$)|exported(?:\s|$))/i.test(text) ||
    /^!/.test(text) ||
    (headerPrefix.length === 0 &&
      /(?:@license|SPDX-License-Identifier|copyright|\blicense\b|licensed under)/i.test(text))
  );
};

const reportComment = (path, line, type, value, beforeComment) => {
  if (!isAllowedComment(value, beforeComment)) {
    violations.push(`${relative(rootDir, path)}:${line}: ${type} comment`);
  }
};

collectSourceFiles(rootDir);
sourceFiles.sort();

for (const path of sourceFiles) {
  const source = readFileSync(path, "utf8");
  try {
    if (extname(path) === ".css") {
      const root = postcss.parse(source, { from: path });
      root.walkComments((comment) => {
        reportComment(
          path,
          comment.source.start.line,
          "CSS",
          comment.text,
          source.slice(0, comment.source.start.offset)
        );
      });
    } else {
      const ast = espree.parse(source, {
        allowHashBang: true,
        comment: true,
        ecmaFeatures: { jsx: true },
        ecmaVersion: "latest",
        loc: true,
        range: true,
        sourceType: "module",
      });
      for (const comment of ast.comments) {
        reportComment(
          path,
          comment.loc.start.line,
          "JavaScript",
          comment.value,
          source.slice(0, comment.range[0])
        );
      }
    }
  } catch (error) {
    parseErrors.push(`${relative(rootDir, path)}: ${error.message}`);
  }
}

for (const error of parseErrors) {
  console.error(`Unable to parse source file: ${error}`);
}

for (const violation of violations) {
  console.error(`Disallowed ${violation}`);
}

if (parseErrors.length || violations.length) {
  process.exitCode = 1;
} else {
  console.log(`No disallowed comments found in ${sourceFiles.length} source files.`);
}
