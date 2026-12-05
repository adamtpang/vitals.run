// Draws the app icons with sharp. Run: node scripts/make-icons.mjs
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#0b0f14"/>
  <circle cx="256" cy="256" r="150" fill="none" stroke="#263140" stroke-width="34"/>
  <path d="M256 106 A150 150 0 1 1 113 301" fill="none" stroke="#f2617f" stroke-width="34" stroke-linecap="round"/>
  <path d="M176 262 h44 l22 -48 l30 92 l22 -44 h42" fill="none" stroke="#e8eef6" stroke-width="18"
    stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

await mkdir("public/icons", { recursive: true });
for (const size of [192, 512]) {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(`public/icons/icon-${size}.png`);
}
await sharp(Buffer.from(svg)).resize(180, 180).png().toFile("app/apple-icon.png");
await sharp(Buffer.from(svg)).resize(64, 64).png().toFile("app/icon.png");
console.log("icons written");
