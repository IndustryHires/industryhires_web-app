import { createFlangeScene, type FlangeScene, type SceneSize } from "@/components/home/flange-scene";

export type FlangeMessage =
  | { type: "start"; canvas: OffscreenCanvas; size: SceneSize }
  | { type: "progress"; value: number }
  | { type: "pointer"; x: number; y: number }
  | { type: "resize"; size: SceneSize };

let scene: FlangeScene | undefined;

self.onmessage = ({ data }: MessageEvent<FlangeMessage>) => {
  switch (data.type) {
    case "start":
      scene = createFlangeScene(data.canvas, data.size);
      void scene.ready.then(() => self.postMessage("ready"));
      break;
    case "progress":
      scene?.setProgress(data.value);
      break;
    case "pointer":
      scene?.setPointer(data.x, data.y);
      break;
    case "resize":
      scene?.resize(data.size);
  }
};
