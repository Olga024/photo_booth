import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Button, Card, Space, Typography, Alert, Image } from 'antd';

const { Title, Text } = Typography;

const LAST_PHOTO_KEY = 'lastPhoto';

const CameraCapture: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  const [isCameraStarted, setIsCameraStarted] = useState(false);
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startCamera = useCallback(() => {
    setError(null);

    navigator.mediaDevices
      .getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user',
        },
      })
      .then((stream) => {
        mediaStreamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setIsCameraStarted(true);
      })
      .catch((err) => {
        console.error('Camera error:', err);
        setError('Не удалось включить камеру. Проверь разрешение браузера или HTTPS.');
      });
  }, []);

  const stopCamera = useCallback(() => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraStarted(false);
  }, []);

  const capturePhoto = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas) return;
    if (video.videoWidth === 0 || video.videoHeight === 0) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.scale(-1, 1);
    ctx.drawImage(video, -canvas.width, 0, canvas.width, canvas.height);
    ctx.restore();

    const dataUrl = canvas.toDataURL('image/png');

    setPhotoDataUrl(dataUrl);

    localStorage.setItem(LAST_PHOTO_KEY, dataUrl);
  }, []);

  const downloadPhoto = useCallback(() => {
    if (!photoDataUrl) return;

    const link = document.createElement('a');
    link.href = photoDataUrl;
    link.download = `selfie-${Date.now()}.png`;
    link.click();
  }, [photoDataUrl]);

  const clearPhoto = useCallback(() => {
    setPhotoDataUrl(null);

    localStorage.removeItem(LAST_PHOTO_KEY);
  }, []);

  useEffect(() => {

    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  return (
    <Card style={{ maxWidth: 760, margin: '0 auto' }}>
      <Space orientation="vertical" size="large" style={{ width: '100%' }}>
        <Title level={2} style={{ marginBottom: 0 }}>
          Photo Booth
        </Title>

        <Text type="secondary">
          Сначала включи камеру кнопкой, потом сделай фото.
        </Text>

        {error && <Alert type="error" title={error} showIcon />}

        <Space wrap>
          {!isCameraStarted ? (
            <Button type="primary" onClick={startCamera}>
              Включить камеру
            </Button>
          ) : (
            <Button danger onClick={stopCamera}>
              Выключить камеру
            </Button>
          )}

          {isCameraStarted && (
            <Button type="primary" onClick={capturePhoto}>
              Сделать фото
            </Button>
          )}

          {photoDataUrl && (
            <>
              <Button onClick={downloadPhoto}>
                Скачать фото
              </Button>
              <Button onClick={clearPhoto}>
                Удалить фото
              </Button>
            </>
          )}
        </Space>

        <div>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            style={{
              width: '100%',
              maxWidth: 640,
              borderRadius: 12,
              background: '#111',
              transform: 'scaleX(-1)',
            }}
          />
        </div>

        <canvas ref={canvasRef} style={{ display: 'none' }} />

        {photoDataUrl && (
          <div>
            <Title level={4}>Последнее фото</Title>
            <Image
              src={photoDataUrl}
              alt="Сделанное фото"
              style={{ borderRadius: 12 }}
            />
          </div>
        )}
      </Space>
    </Card>
  );
};

export default CameraCapture;