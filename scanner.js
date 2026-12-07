/**
 * Barcode scan helpers (pure, testable).
 * Camera decoding itself lives in src/BarcodeScanner.jsx and loads
 * @zxing/browser lazily, so the main bundle stays light.
 */

/** Normalize a scanned barcode value into a tracking-number candidate. */
export function normalizeScannedCode(raw) {
  return String(raw ?? "")
    .replace(/[\s-]/g, "")
    .trim()
    .toUpperCase();
}

/** True when this browser can open a camera stream for scanning. */
export function isBarcodeScanSupported() {
  return (
    typeof navigator !== "undefined" &&
    typeof navigator.mediaDevices?.getUserMedia === "function"
  );
}
