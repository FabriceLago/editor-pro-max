import {execSync} from "child_process";

// In production the Sandbox is restored from a snapshot that already has a
// bundle inside it (built once in create-snapshot.ts during `vercel build`).
// Locally there's no snapshot, so this runs `remotion bundle` fresh before
// every render. bundleDir is always the literal ".remotion" passed by our
// own callers below, never user input.
export function bundleRemotionProject(bundleDir: string): void {
  try {
    execSync(`node_modules/.bin/remotion bundle --out-dir ./${bundleDir}`, {
      cwd: process.cwd(),
      stdio: "inherit",
    });
  } catch (e) {
    const stderr = (e as {stderr?: Buffer}).stderr?.toString() ?? "";
    throw new Error(`Remotion bundle failed: ${stderr}`);
  }
}

export type RenderProgress =
  | {type: "phase"; phase: string; progress: number; subtitle?: string}
  | {type: "done"; url: string; size: number}
  | {type: "error"; message: string};

export function formatSSE(message: RenderProgress): string {
  return `data: ${JSON.stringify(message)}\n\n`;
}
