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
import { ROOSTER, ROOSTER_FRAMES } from "./videos/toon/films/rooster";
import { GIFT, GIFT_FRAMES } from "./videos/toon/films/gift";
import { RACE, RACE_FRAMES } from "./videos/toon/films/race";
import { MONTHS, MONTHS_FRAMES } from "./videos/toon/films/months";
import { FRUIT1, FRUIT1_FRAMES } from "./videos/toon/films/fruit1";
import { TINY1, TINY1_FRAMES } from "./videos/toon/films/tiny1";
import { ODYSSEY, ODYSSEY_FRAMES } from "./videos/toon/films/odyssey";
import { HOLEFILM, HOLE_FRAMES } from "./videos/toon/films/hole";
import { ODYSSEY1, ODYSSEY1_FRAMES } from "./videos/toon/films/odyssey1";
import { BEARS5, BEARS5_FRAMES } from "./videos/toon/films/bears5";

const Riddle = makeToon(RIDDLE);
const Bears = makeToon(BEARS);
const Castle = makeToon(CASTLE);
const Boxes = makeToon(BOXES);
const Bears3 = makeToon(BEARS3);
const Bears4 = makeToon(BEARS4);
const Apples = makeToon(APPLES);
const Daughters = makeToon(DAUGHTERS);
const Polar = makeToon(POLAR);
const Rooster = makeToon(ROOSTER);
const Gift = makeToon(GIFT);
const Race = makeToon(RACE);
const Months = makeToon(MONTHS);
const Fruit1 = makeToon(FRUIT1);
const Tiny1 = makeToon(TINY1);
const Odyssey = makeToon(ODYSSEY);
const Hole = makeToon(HOLEFILM);
const Odyssey1 = makeToon(ODYSSEY1);
const Bears5 = makeToon(BEARS5);

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Riddle" component={Riddle} durationInFrames={RIDDLE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Boxes" component={Boxes} durationInFrames={BOXES_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Castle" component={Castle} durationInFrames={CASTLE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Bears" component={Bears} durationInFrames={BEARS_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Apples" component={Apples} durationInFrames={APPLES_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Bears5" component={Bears5} durationInFrames={BEARS5_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Gift" component={Gift} durationInFrames={GIFT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Race" component={Race} durationInFrames={RACE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Months" component={Months} durationInFrames={MONTHS_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Fruit1" component={Fruit1} durationInFrames={FRUIT1_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Tiny1" component={Tiny1} durationInFrames={TINY1_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Odyssey" component={Odyssey} durationInFrames={ODYSSEY_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Hole" component={Hole} durationInFrames={HOLE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Odyssey1" component={Odyssey1} durationInFrames={ODYSSEY1_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Rooster" component={Rooster} durationInFrames={ROOSTER_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Polar" component={Polar} durationInFrames={POLAR_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Daughters" component={Daughters} durationInFrames={DAUGHTERS_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Bears3" component={Bears3} durationInFrames={BEARS3_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Bears4" component={Bears4} durationInFrames={BEARS4_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
