/**
 * Optimizes generated imagery in public/images in place (sharp):
 * caps width per asset role, center-crops avatars to square, recompresses JPEG.
 * Budgets (Step 12/13): <=200 kB each, hero <=350 kB. Run: node scripts/optimize-images.mjs
 */
import { readdir, rename, stat } from "fs/promises";
import path from "path";
import sharp from "sharp";

const DIR = path.resolve("public/images");

function targetWidth(name) {
  if (name.startsWith("hero-main")) return 1200;
  if (name.startsWith("auth-panel")) return 1200;
  if (name.startsWith("avatar-")) return 800;
  if (name.startsWith("caregiver-")) return 800;
  return 1200;
}

const files = (await readdir(DIR)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
for (const file of files.sort()) {
  const full = path.join(DIR, file);
  const before = (await stat(full)).size;
  const meta = await sharp(full).metadata();
  let pipeline = sharp(full).rotate();

  const isAvatar = file.startsWith("avatar-");
  if (isAvatar && meta.width && meta.height) {
    const side = Math.min(meta.width, meta.height);
    pipeline = pipeline.extract({
      left: Math.round((meta.width - side) / 2),
      top: Math.round((meta.height - side) / 2),
      width: side,
      height: side,
    });
  }

  const tmp = full + ".opt.jpg";
  await pipeline
    .resize({ width: targetWidth(file), withoutEnlargement: true })
    .jpeg({ quality: 80, mozjpeg: true })
    .toFile(tmp);
  await rename(tmp, full);
  const after = (await stat(full)).size;
  console.log(
    `${file}: ${Math.round(before / 1024)}kB -> ${Math.round(after / 1024)}kB (${meta.width}x${meta.height})`,
  );
}
