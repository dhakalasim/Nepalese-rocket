import * as THREE from "three";

/**
 * Draws a simplified Nepal-flag-inspired band: crimson field, indigo
 * border, and a stylised sun/moon pair — used as a decal texture on the
 * rocket body rather than a literal (non-rectangular) flag shape.
 */
export function createNepalBandTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;

  // Crimson field
  ctx.fillStyle = "#DC143C";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Indigo border top/bottom
  const borderWidth = 8;
  ctx.fillStyle = "#003893";
  ctx.fillRect(0, 0, canvas.width, borderWidth);
  ctx.fillRect(0, canvas.height - borderWidth, canvas.width, borderWidth);

  // Moon (left)
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.arc(120, 64, 30, 0, Math.PI * 2);
  ctx.fill();

  // Sun (right) — simple 12-point rays
  const sunX = 380;
  const sunY = 64;
  const outerR = 34;
  const innerR = 18;
  ctx.beginPath();
  for (let i = 0; i < 24; i++) {
    const angle = (Math.PI / 12) * i;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = sunX + Math.cos(angle) * r;
    const y = sunY + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  // Label
  ctx.fillStyle = "#003893";
  ctx.font = "bold 30px 'Segoe UI', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("NEPAL", canvas.width / 2, canvas.height / 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  return texture;
}
