import { Composition } from "remotion";
import { Reel } from "./Reel";

// Audio is 61.88s long
export const MyComposition = () => {
  return (
    <Composition
      id="BaianoCristaoReel"
      component={Reel}
      durationInFrames={1856}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
