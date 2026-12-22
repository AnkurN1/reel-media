import React from "react";
import { Composition } from "remotion";
import { makeToon } from "./videos/toon/Toon";
import { RIDDLE, RIDDLE_FRAMES } from "./videos/toon/films/riddle";
import { BEARS, BEARS_FRAMES } from "./videos/toon/films/bears";
import { CASTLE, CASTLE_FRAMES } from "./videos/toon/films/castle";
import { BOXES, BOXES_FRAMES } from "./videos/toon/films/boxes";
import { BEARS3, BEARS3_FRAMES } from "./videos/toon/films/bears3";
import { BEARS4, BEARS4_FRAMES } from "./videos/toon/films/bears4";
import { APPLES, APPLES_FRAMES } from "./videos/toon/films/apples";
import { DAUGHTERS, DAUGHTERS_FRAMES } from "./videos/toon/films/daughters";
import { POLAR, POLAR_FRAMES } from "./videos/toon/films/polar";

const Riddle = makeToon(RIDDLE);
const Bears = makeToon(BEARS);
const Castle = makeToon(CASTLE);
const Boxes = makeToon(BOXES);
const Bears3 = makeToon(BEARS3);
const Bears4 = makeToon(BEARS4);
const Apples = makeToon(APPLES);
const Daughters = makeToon(DAUGHTERS);
const Polar = makeToon(POLAR);

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Riddle" component={Riddle} durationInFrames={RIDDLE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Boxes" component={Boxes} durationInFrames={BOXES_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Castle" component={Castle} durationInFrames={CASTLE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Bears" component={Bears} durationInFrames={BEARS_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Apples" component={Apples} durationInFrames={APPLES_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Polar" component={Polar} durationInFrames={POLAR_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Daughters" component={Daughters} durationInFrames={DAUGHTERS_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Bears3" component={Bears3} durationInFrames={BEARS3_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Bears4" component={Bears4} durationInFrames={BEARS4_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
