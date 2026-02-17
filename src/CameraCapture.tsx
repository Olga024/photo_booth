import { Button } from 'antd';
import React, { useRef, useEffect, useCallback, useState } from 'react';

const CameraCapture: React.FC = () => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [hasPermission, setHasPermission] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
    const mediaStream = useRef<MediaStream | null>(null);

    useEffect(() => {
        const savedPhoto = localStorage.getItem('lastPhoto');
        if (savedPhoto) {
            setPhotoDataUrl(savedPhoto);
        }
    }, []);

    const startCamera = useCallback(() => {
        navigator.mediaDevices.getUserMedia({
            video: {
                width: { ideal: 1280 },
                height: { ideal: 720 },
                facingMode: 'user'
            }
        })
            .then((stream) => {
                mediaStream.current = stream;
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    setHasPermission(true);
                    setError(null);
                }
            })
            .catch((err) => {
                setError('Доступ к камере запрещен или недоступен');
                console.error('Camera error:', err);
            });
    }, []);

    const capturePhoto = useCallback(() => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (!video || !canvas || video.videoWidth === 0) return;

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.save();
            ctx.scale(-1, 1);
            ctx.drawImage(video, -canvas.width, 0, canvas.width, canvas.height);
            ctx.restore();

            const dataUrl = canvas.toDataURL('image/png');
            setPhotoDataUrl(dataUrl);
            localStorage.setItem('lastPhoto', dataUrl)
        }
    }, []);

    const downloadPhoto = useCallback(() => {
        if (!photoDataUrl) return;
        const link = document.createElement('a');
        link.href = photoDataUrl;
        link.download = `selfie-${Date.now()}.png`;
        link.click();
    }, [photoDataUrl]);

    const stopCamera = useCallback(() => {
        if (mediaStream.current) {
            mediaStream.current.getTracks().forEach(track => track.stop());
            mediaStream.current = null;
        }
        setHasPermission(false);
    }, []);

    useEffect(() => {
        startCamera();
        return () => {
            stopCamera();
        };
    }, [startCamera, stopCamera]);

    const clearPhoto = useCallback(() => {
        setPhotoDataUrl(null);
        localStorage.removeItem('lastPhoto');
    }, []);

    return (
        <div style={{
            textAlign: 'center',
            maxWidth: '700px',
            margin: '0 auto',
            padding: '20px'
        }}>

            <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{
                    width: '100%',
                    maxWidth: '640px',
                    transform: 'scaleX(-1)',
                    borderRadius: '12px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                    background: '#000'
                }}
            />

            <div style={{ marginTop: '20px', gap: '10px', display: 'flex', justifyContent: 'center', flexWrap: 'wrap' }}>
                <Button
                    onClick={capturePhoto}
                    disabled={!hasPermission}
                    type='primary'
                >
                    take a photo
                </Button>

                <Button
                    onClick={stopCamera}
                    disabled={!hasPermission}
                    type='primary'
                >
                    stop
                </Button>
            </div>

            {photoDataUrl && (
                <div style={{ marginTop: '30px' }}>
                    <img
                        src={photoDataUrl}
                        alt="Снимок"
                        style={{
                            maxWidth: '100%',
                            maxHeight: '400px',
                            borderRadius: '12px',
                            boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
                            marginBottom: '20px'
                        }}
                    />

                    <div style={{ gap: '10px', display: 'flex', justifyContent: 'center', flexWrap: 'wrap' }}>
                        <Button
                            onClick={downloadPhoto}
                            type='primary'
                        >
                            download
                        </Button>
                        <Button
                            onClick={clearPhoto}
                            type='primary'
                        >
                            new photo
                        </Button>
                    </div>
                </div>
            )}

            <canvas ref={canvasRef} style={{ display: 'none' }} />

            {error && (
                <div style={{
                    marginTop: '20px',
                    padding: '12px',
                    background: '#ffeaa7',
                    borderRadius: '8px',
                    borderLeft: '4px solid #fdcb6e'
                }}>
                    ⚠️ {error}
                </div>
            )}
        </div>
    );
};

export default CameraCapture;
