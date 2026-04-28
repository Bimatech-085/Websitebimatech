const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const buildDir = path.join(root, "build");
if (!fs.existsSync(buildDir)) fs.mkdirSync(buildDir, { recursive: true });

const filesToCopy = ["index.html", "style.css"];
filesToCopy.forEach((f) => {
  const src = path.join(root, f);
  const dest = path.join(buildDir, f);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, dest);
    console.log(`Copied ${f} -> build/${f}`);
  } else {
    console.warn(`Skipping ${f}: not found`);
  }
});
