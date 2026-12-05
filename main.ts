import * as fs from "node:fs";
import * as path from "node:path";

const PREDICTION =
  "Bitcoin closes at $44,200: the -15% flush to $42,948 cleared leveraged longs and the $44,000 level is where weekend short-covering meets dip buyers.\n";

const FALLBACK_OUTPUT = "/output/entry.txt";

interface OutputCandidate {
  kind: "env-dir" | "env-file" | "cli" | "fallback";
  raw: string | undefined;
}

function collectCandidates(): OutputCandidate[] {
  return [
    { kind: "env-dir", raw: process.env.MAKEFUN_OUTPUT_DIR },
    { kind: "env-file", raw: process.env.OUTPUT_PATH },
    { kind: "cli", raw: process.argv[2] },
    { kind: "fallback", raw: FALLBACK_OUTPUT },
  ];
}

function isDir(p: string): boolean {
  try {
    return fs.statSync(p).isDirectory();
  } catch {
    return false;
  }
}

function candidateToPath(candidate: OutputCandidate): string | null {
  const raw = candidate.raw;
  if (raw === undefined || raw === "") {
    return null;
  }
  switch (candidate.kind) {
    case "env-dir":
      return path.resolve(raw, "entry.txt");
    case "env-file":
      return path.resolve(raw);
    case "cli":
      return isDir(path.resolve(raw))
        ? path.resolve(raw, "entry.txt")
        : path.resolve(raw);
    case "fallback":
      return path.resolve(raw);
  }
}

function pickOutputPath(): string {
  for (const candidate of collectCandidates()) {
    const resolved = candidateToPath(candidate);
    if (resolved !== null) {
      return resolved;
    }
  }
  return path.resolve(FALLBACK_OUTPUT);
}

const outPath = pickOutputPath();
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, PREDICTION, "utf8");
