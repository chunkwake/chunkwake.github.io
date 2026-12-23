import QRCode from 'qrcode';
import type { DonationPalette } from './donations';

/**
 * A small SVG QR renderer with rounded modules and a quiet zone. The built-in
 * `qrcode` renderer only draws square modules; this keeps each donation card
 * visually distinct without losing the QR structure.
 */
export function renderQr(address: string, palette: DonationPalette) {
  const qr = QRCode.create(address, { errorCorrectionLevel: 'H' });
  const { size } = qr.modules;
  const quiet = 2;
  const total = size + quiet * 2;

  const inFinder = (x: number, y: number) =>
    (x < 7 && y < 7) || (x >= size - 7 && y < 7) || (x < 7 && y >= size - 7);

  // One compound path for all data modules keeps the DOM small: a dense QR
  // otherwise costs hundreds of <rect> nodes per coin.
  const modulePath: string[] = [];
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      if (!qr.modules.get(y, x) || inFinder(x, y)) continue;
      modulePath.push(`M${x + quiet} ${y + quiet}h.9v.9h-.9z`);
    }
  }

  const finderParts: string[] = [];
  for (const [x, y] of [
    [0, 0],
    [size - 7, 0],
    [0, size - 7],
  ]) {
    finderParts.push(
      `<rect x="${x + quiet}" y="${y + quiet}" width="7" height="7" rx="1.7" fill="${palette.ink}"/>`,
      `<rect x="${x + quiet + 1}" y="${y + quiet + 1}" width="5" height="5" rx="1.2" fill="${palette.paper}"/>`,
      `<rect x="${x + quiet + 2}" y="${y + quiet + 2}" width="3" height="3" rx="0.75" fill="${palette.ink}"/>`,
    );
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" role="img" aria-hidden="true" focusable="false" shape-rendering="geometricPrecision"><rect width="${total}" height="${total}" rx="2.4" fill="${palette.paper}"/><path d="${modulePath.join('')}" fill="${palette.ink}"/>${finderParts.join('')}</svg>`;
}
