import { Composition } from "remotion";
import { Reel, type Edl } from "./Reel";
import edl from "./edl.json";

export const RemotionRoot: React.FC = () => (
  <Composition id="Reel" component={Reel} width={1080} height={1920} fps={30} durationInFrames={edl.total} defaultProps={{ edl: edl as Edl }} />
);
