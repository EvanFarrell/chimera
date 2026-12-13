import { initChimera } from "./src/wasm/chimera.ts";
import * as THREE from "three";

export async function portraits() {
  await initChimera();
  const { Anatomy3D, REST_ARTIC } = await import("./src/ui/render/anatomy3d.ts");
  const { VoiceModel } = await import("./src/ui/analysis.ts");
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setSize(384, 384);
  const head = new Anatomy3D();
  head.centred = true;
  head.resize(384, 384);
  head.gazeAtCamera = true;
  const model = new VoiceModel({ female: 0, child: 0 }, 48000);
  const { target } = head.poses(model);
  const faces = [];
  for (const turn of [0.12, 0.57]) {
    const frames = [];
    head.camera.position.copy(target).add(new THREE.Vector3(59 * Math.cos(turn), 3, 59 * Math.sin(turn)));
    head.camera.lookAt(target);
    head.camera.updateMatrixWorld();
    for (let i = 0; i <= 8; i++) {
      const a = { ...REST_ARTIC, jaw: i * 0.265, lipAp: i * 0.27 };
      head.update(model, model.frame(a), a, null, {}, 0);
      renderer.render(head.scene, head.camera);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 384;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(renderer.domElement, 0, 0);
      const pixels = ctx.getImageData(0, 0, 384, 384);
      const p = pixels.data;
      for (let j = 0; j < p.length; j += 4) {
        const max = Math.max(p[j], p[j + 1], p[j + 2]);
        p[j + 3] = Math.min(255, max * 2.8);
        if (!max) continue;
        for (let c = j; c < j + 3; c++) p[c] *= 255 / max;
      }
      ctx.putImageData(pixels, 0, 0);
      frames.push(canvas);
    }
    faces.push(frames);
    await new Promise((resolve) => requestAnimationFrame(resolve));
  }
  renderer.dispose();
  renderer.forceContextLoss();
  return faces;
}
