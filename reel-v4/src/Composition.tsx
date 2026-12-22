import { Composition } from "remotion";
import { Reel } from "./Reel";
import { IconSheet } from "./IconSheet";
import { Cover } from "./Cover";
import { OUTRO_START } from "./data";

const FPS = 30;
// Speech runs until ~OUTRO_START, then a 3.5 s branded outro.
const DURATION = Math.round((OUTRO_START + 3.5) * FPS);

export const MyComposition = () => {
  return (
    <>
      <Composition id="Reel" component={Reel} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} />
      <Composition id="CapaReels" component={Cover} durationInFrames={1} fps={FPS} width={1080} height={1920} />
      {/* Debug sheet that lays out all the illustrations at once */}
      <Composition id="IconSheet" component={IconSheet} durationInFrames={90} fps={FPS} width={1400} height={1260} />
    </>
  );
};
