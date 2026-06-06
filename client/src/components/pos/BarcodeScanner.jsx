import { useEffect, useRef, useState } from 'react';
import { X, Camera } from 'lucide-react';
import toast from 'react-hot-toast';

const BarcodeScanner = ({ isOpen, onClose, onScan }) => {
  const scannerRef = useRef(null);
  const [error, setError] = useState(null);
  const [initializing, setInitializing] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const initScanner = async () => {
      setInitializing(true);
      setError(null);

      try {
        const Quagga = (await import('quagga')).default;

        Quagga.init(
          {
            inputStream: {
              type: 'LiveStream',
              target: scannerRef.current,
              constraints: { facingMode: 'environment', width: 640, height: 480 },
            },
            decoder: {
              readers: ['ean_reader', 'ean_8_reader', 'code_128_reader', 'upc_reader'],
            },
            locate: true,
          },
          (err) => {
            setInitializing(false);
            if (err) {
              setError('Camera access denied or not available');
              toast.error('Camera permission denied');
              return;
            }
            Quagga.start();
          }
        );

        Quagga.onDetected((result) => {
          const code = result.codeResult.code;
          if (code) {
            Quagga.stop();
            onScan(code);
            onClose();
          }
        });

        return () => {
          try { Quagga.stop(); } catch (e) { /* ignore */ }
        };
      } catch (err) {
        setInitializing(false);
        setError('Failed to initialize scanner');
      }
    };

    initScanner();

    return () => {
      import('quagga').then(({ default: Quagga }) => {
        try { Quagga.stop(); } catch (e) { /* ignore */ }
      });
    };
  }, [isOpen, onScan, onClose]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'F2' && !isOpen) {
        e.preventDefault();
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center">
      <div className="bg-pos-card rounded-2xl p-4 max-w-lg w-full mx-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-white">
            <Camera size={20} />
            <span className="font-medium">Barcode Scanner</span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        {initializing && <p className="text-center text-gray-400 py-8">Initializing camera...</p>}
        {error && (
          <div className="text-center py-8">
            <p className="text-red-400 mb-4">{error}</p>
            <button onClick={onClose} className="px-4 py-2 bg-gray-600 rounded-lg text-white">Close</button>
          </div>
        )}
        <div ref={scannerRef} className="w-full overflow-hidden rounded-lg" style={{ minHeight: 300 }} />
        <p className="text-center text-gray-400 text-sm mt-3">Point camera at barcode</p>
      </div>
    </div>
  );
};

export default BarcodeScanner;
