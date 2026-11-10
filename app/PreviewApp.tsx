"use client";

import {Player} from "@remotion/player";
import React, {useCallback, useMemo, useState} from "react";
import {ShowcaseComposition} from "../src/compositions/Showcase";
import {BeforeAfterDemo} from "../src/compositions/BeforeAfterDemo";
import {MangaOpening} from "../src/compositions/MangaOpening";
import {
  MielCoteDIvoire,
  mielCoteDIvoireDefaultProps,
} from "../src/compositions/MielCoteDIvoire";
import {TikTokVideo} from "../src/templates/social/TikTokVideo";
import {InstagramReel} from "../src/templates/social/InstagramReel";
import {YouTubeShort} from "../src/templates/social/YouTubeShort";
import {Presentation} from "../src/templates/content/Presentation";
import {Testimonial} from "../src/templates/content/Testimonial";
import {Announcement} from "../src/templates/promo/Announcement";
import type {SSEMessage} from "./api/render/schema";

type PreviewComposition = {
  id: string;
  component: React.ComponentType<any>;
  width: number;
  height: number;
  fps: number;
  durationInFrames: number;
  defaultProps: Record<string, unknown>;
};

// Mirrors the <Composition> entries in src/Root.tsx. Player renders a
// component directly rather than reading the registered Root, so this list
// has to be kept in sync by hand when compositions change there.
// ponytail: no codegen step to derive this from Root.tsx automatically —
// add one if this list drifts out of sync often.
const COMPOSITIONS: PreviewComposition[] = [
  {id: "Showcase", component: ShowcaseComposition, width: 1920, height: 1080, fps: 30, durationInFrames: 300, defaultProps: {}},
  {id: "TikTok", component: TikTokVideo, width: 1080, height: 1920, fps: 30, durationInFrames: 270, defaultProps: {hook: "Did you know this?", body: "AI can edit videos now using just code.", cta: "Follow for more"}},
  {id: "InstagramReel", component: InstagramReel, width: 1080, height: 1920, fps: 30, durationInFrames: 240, defaultProps: {headline: "Your headline here", subtext: "Supporting text goes here", brandName: "Brand"}},
  {id: "YouTubeShort", component: YouTubeShort, width: 1080, height: 1920, fps: 30, durationInFrames: 300, defaultProps: {title: "Your Title Here", subtitle: "Subtitle goes here"}},
  {id: "Presentation", component: Presentation, width: 1920, height: 1080, fps: 30, durationInFrames: 450, defaultProps: {slides: [{title: "Welcome", body: "This is slide one"}, {title: "The Problem", body: "Here's what we're solving"}, {title: "The Solution", body: "Here's how we solve it"}]}},
  {id: "Testimonial", component: Testimonial, width: 1920, height: 1080, fps: 30, durationInFrames: 180, defaultProps: {quote: "This product completely changed how we work. Highly recommended.", author: "Jane Doe", role: "CEO at Company"}},
  {id: "Announcement", component: Announcement, width: 1920, height: 1080, fps: 30, durationInFrames: 300, defaultProps: {preTitle: "Introducing", title: "Something Amazing", subtitle: "The future is here", cta: "Learn More"}},
  {id: "BeforeAfter", component: BeforeAfterDemo, width: 1920, height: 1080, fps: 30, durationInFrames: 180, defaultProps: {}},
  {id: "MangaOpening", component: MangaOpening, width: 1080, height: 1920, fps: 30, durationInFrames: 430, defaultProps: {}},
  {id: "MielCoteDIvoire", component: MielCoteDIvoire, width: 1920, height: 1080, fps: 30, durationInFrames: 810, defaultProps: mielCoteDIvoireDefaultProps as Record<string, unknown>},
];

type RenderState =
  | {status: "idle"}
  | {status: "rendering"; phase: string; progress: number; subtitle?: string}
  | {status: "error"; message: string}
  | {status: "done"; url: string; size: number};

function useRendering(compositionId: string, inputProps: Record<string, unknown>) {
  const [state, setState] = useState<RenderState>({status: "idle"});

  const render = useCallback(async () => {
    setState({status: "rendering", phase: "Starting...", progress: 0});
    try {
      const response = await fetch("/api/render", {
        method: "POST",
        headers: {"content-type": "application/json"},
        body: JSON.stringify({compositionId, inputProps}),
      });
      if (!response.ok || !response.body) {
        throw new Error("Failed to start render");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const {done, value} = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, {stream: true});
        const lines = buffer.split("\n\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const message = JSON.parse(line.slice(6)) as SSEMessage;
          if (message.type === "phase") {
            setState({
              status: "rendering",
              phase: message.phase,
              progress: message.progress,
              subtitle: message.subtitle,
            });
          } else if (message.type === "done") {
            setState({status: "done", url: message.url, size: message.size});
          } else if (message.type === "error") {
            setState({status: "error", message: message.message});
          }
        }
      }
    } catch (err) {
      setState({
        status: "error",
        message: err instanceof Error ? err.message : "Render failed",
      });
    }
  }, [compositionId, inputProps]);

  return {state, render, reset: () => setState({status: "idle"})};
}

export default function PreviewApp() {
  const [compositionId, setCompositionId] = useState(COMPOSITIONS[0].id);
  const composition = useMemo(
    () => COMPOSITIONS.find((c) => c.id === compositionId) ?? COMPOSITIONS[0],
    [compositionId],
  );
  const {state, render, reset} = useRendering(composition.id, composition.defaultProps);

  return (
    <main
      style={{
        maxWidth: 720,
        margin: "0 auto",
        padding: "48px 20px",
        display: "flex",
        flexDirection: "column",
        gap: 24,
      }}
    >
      <div>
        <h1 style={{fontSize: 22, margin: 0}}>Editor Pro Max — preview</h1>
        <p style={{color: "#888", fontSize: 14, marginTop: 4}}>
          Pick a composition, preview it, and render it to a downloadable MP4 via Vercel Sandbox.
        </p>
      </div>

      <select
        value={compositionId}
        onChange={(e) => {
          setCompositionId(e.target.value);
          reset();
        }}
        style={{
          padding: 8,
          fontSize: 14,
          background: "#181818",
          color: "#eee",
          border: "1px solid #333",
          borderRadius: 6,
        }}
      >
        {COMPOSITIONS.map((c) => (
          <option key={c.id} value={c.id}>
            {c.id}
          </option>
        ))}
      </select>

      <div style={{overflow: "hidden", borderRadius: 8, boxShadow: "0 0 60px rgba(0,0,0,0.5)"}}>
        <Player
          key={composition.id}
          component={composition.component}
          inputProps={composition.defaultProps}
          durationInFrames={composition.durationInFrames}
          fps={composition.fps}
          compositionWidth={composition.width}
          compositionHeight={composition.height}
          style={{width: "100%"}}
          controls
          loop
        />
      </div>

      <div>
        <button
          onClick={render}
          disabled={state.status === "rendering"}
          style={{
            padding: "10px 20px",
            fontSize: 14,
            background: "#6366f1",
            color: "#fff",
            border: "none",
            borderRadius: 6,
            cursor: state.status === "rendering" ? "not-allowed" : "pointer",
            opacity: state.status === "rendering" ? 0.6 : 1,
          }}
        >
          {state.status === "rendering" ? "Rendering..." : "Render video"}
        </button>

        {state.status === "rendering" ? (
          <p style={{color: "#888", fontSize: 13, marginTop: 8}}>
            {state.phase} {state.progress < 1 ? `${Math.round(state.progress * 100)}%` : null}
          </p>
        ) : null}

        {state.status === "error" ? (
          <p style={{color: "#f87171", fontSize: 13, marginTop: 8}}>{state.message}</p>
        ) : null}

        {state.status === "done" ? (
          <p style={{fontSize: 13, marginTop: 8}}>
            <a href={state.url} style={{color: "#6366f1"}}>
              Download video ({(state.size / 1024 / 1024).toFixed(1)} MB)
            </a>
          </p>
        ) : null}
      </div>
    </main>
  );
}
