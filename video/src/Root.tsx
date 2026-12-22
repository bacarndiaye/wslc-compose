import React from "react";
import { Composition, Still } from "remotion";
import { ComposeVideo, Thumbnail, frames } from "./ComposeVideo";

export const Root: React.FC = () => (
  <>
    {(["fr", "en"] as const).map((lang) => (
      <React.Fragment key={lang}>
        <Composition id={`Compose-${lang}`} component={ComposeVideo} durationInFrames={frames(lang)} fps={30} width={1920} height={1080} defaultProps={{ lang }} />
        <Still id={`Thumbnail-${lang}`} component={Thumbnail} width={1280} height={720} defaultProps={{ lang }} />
      </React.Fragment>
    ))}
  </>
);
