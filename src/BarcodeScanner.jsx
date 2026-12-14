import { useEffect, useRef, useState } from "react";
import { Box, Stack, Text } from "lism-css/react";
import { normalizeScannedCode } from "../scanner.js";

/**
 * Full-screen camera barcode scanner.
 * ZXing (@zxing/browser) is loaded lazily on first open so the main
 * bundle stays light, and it works on iOS Safari where the native
 * BarcodeDetector API is unavailable.
 */
export function BarcodeScanner({ onDetect, onClose }) {
  const videoRef = useRef(null);
  const controlsRef = useRef(null);
  const detectedRef = useRef(false);
  const onDetectRef = useRef(onDetect);
  onDetectRef.current = onDetect;
  const [status, setStatus] = useState("loading");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function start() {
      try {
        const { BrowserMultiFormatReader } = await import("@zxing/browser");
        if (cancelled) return;
        const reader = new BrowserMultiFormatReader();
        const controls = await reader.decodeFromConstraints(
          { video: { facingMode: "environment" }, audio: false },
          videoRef.current,
          (result) => {
            if (detectedRef.current || !result) return;
            const code = normalizeScannedCode(result.getText());
            if (!code) return;
            detectedRef.current = true;
            controls.stop();
            onDetectRef.current(code);
          },
        );
        if (cancelled) {
          controls.stop();
          return;
        }
        controlsRef.current = controls;
        setStatus("scanning");
      } catch (error) {
        if (cancelled) return;
        setStatus("error");
        setErrorMessage(cameraErrorMessage(error));
      }
    }

    void start();

    return () => {
      cancelled = true;
      try {
        controlsRef.current?.stop();
      } catch {
        // Ignore cleanup errors.
      }
    };
  }, []);

  return (
    <div
      className="scanner-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="バーコード読み取り"
    >
      <Box className="scanner-frame-wrap">
        <video
          ref={videoRef}
          className="scanner-video"
          autoPlay
          muted
          playsInline
        />
        <div className="scanner-frame" aria-hidden="true" />
        <Stack className="scanner-status" g="10" ai="center">
          <Text as="p" className="scanner-status-text" fz="s" fw="600">
            {status === "loading"
              ? "カメラを起動しています…"
              : status === "scanning"
                ? "バーコードを枠内に合わせてください"
                : errorMessage}
          </Text>
          <button
            className="scanner-cancel -py:10 -px:20 -bdrs:99 -fz:s -fw:700"
            type="button"
            onClick={onClose}
          >
            キャンセル
          </button>
        </Stack>
      </Box>
    </div>
  );
}

function cameraErrorMessage(error) {
  if (error?.name === "NotAllowedError") {
    return "カメラの使用が許可されていません。ブラウザの設定をご確認ください。";
  }
  if (error?.name === "NotFoundError") {
    return "カメラが見つかりませんでした。";
  }
  if (error?.name === "NotReadableError") {
    return "カメラが他のアプリで使用中です。";
  }
  return "カメラを起動できませんでした。手入力でお試しください。";
}
