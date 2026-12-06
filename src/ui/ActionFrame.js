// The authored button PNGs have ~70px of transparent side padding.
// Crop only that padding. Keep the complete ornament's aspect ratio.
export function actionFrame(scene, x, y, key, width, height) {
  const texture = scene.textures.get(key);
  if (!texture.has('action-content')) texture.add('action-content', 0, 70, 0, 244, 160);
  const scale = Math.min(width / 244, height / 160);
  return scene.add.image(x, y, key, 'action-content').setDisplaySize(244 * scale, 160 * scale);
}
