import { Composition } from "remotion";
import { Reel } from "./Reel";
import { IconSheet } from "./IconSheet";
import { Cover } from "./Cover";

// Audio is 54.87s long; the branded outro runs until ~58.8s
export const MyComposition = () => {
  return (
    <>
      <Composition id="BaianoCristaoReel2" component={Reel} durationInFrames={1764} fps={30} width={1080} height={1920} />
      <Composition id="CapaReels" component={Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
      {/* Debug sheet that lays out all the illustrations at once */}
      <Composition id="IconSheet" component={IconSheet} durationInFrames={90} fps={30} width={1400} height={1260} />
    </>
  );
};
