// Presentation only: keep the 76px simulation cells and combat distances intact.
export const BATTLE_VIEW = Object.freeze({ zoom: 0.9, scrollY: 428 / 9 });

export function setBattleView(scene, active) {
  scene.cameras.main.setZoom(active ? BATTLE_VIEW.zoom : 1);
  scene.cameras.main.setScroll(0, active ? BATTLE_VIEW.scrollY : 0);
}

export function battlePointer(scene, pointer) {
  return scene.cameras?.main?.getWorldPoint?.(pointer.x, pointer.y) ?? pointer;
}

export function battleScreenPoint(scene, point) {
  const camera = scene?.cameras?.main;
  if (!camera) return point;
  return {
    x: (point.x - camera.scrollX) * camera.zoom + camera.width * (1 - camera.zoom) / 2,
    y: (point.y - camera.scrollY) * camera.zoom + camera.height * (1 - camera.zoom) / 2,
  };
}
