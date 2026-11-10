import {z} from "zod";

export const RenderRequest = z.object({
  compositionId: z.string(),
  inputProps: z.record(z.string(), z.unknown()).default({}),
});

export type SSEMessage =
  | {type: "phase"; phase: string; progress: number; subtitle?: string}
  | {type: "done"; url: string; size: number}
  | {type: "error"; message: string};
