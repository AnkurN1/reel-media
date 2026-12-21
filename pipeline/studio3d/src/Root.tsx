import React from "react";
import { Composition } from "remotion";
import { makeToon } from "./videos/toon/Toon";
import { RIDDLE, RIDDLE_FRAMES } from "./videos/toon/films/riddle";
import { BEARS, BEARS_FRAMES } from "./videos/toon/films/bears";
import { CASTLE, CASTLE_FRAMES } from "./videos/toon/films/castle";
import { BOXES, BOXES_FRAMES } from "./videos/toon/films/boxes";

const Riddle = makeToon(RIDDLE);
const Bears = makeToon(BEARS);
const Castle = makeToon(CASTLE);
const Boxes = makeToon(BOXES);

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Riddle" component={Riddle} durationInFrames={RIDDLE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Boxes" component={Boxes} durationInFrames={BOXES_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Castle" component={Castle} durationInFrames={CASTLE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Bears" component={Bears} durationInFrames={BEARS_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
