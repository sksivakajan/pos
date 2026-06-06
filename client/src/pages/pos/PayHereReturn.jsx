import { useEffect } from 'react';
import { useParams } from 'react-router-dom';

const PayHereReturn = () => {
  const { orderId } = useParams();

  useEffect(() => {
    if (window.opener && !window.opener.closed) {
      window.opener.postMessage(
        { type: 2, data: orderId, source: 'payhere-return' },
        window.location.origin
      );
    }

    window.close();
  }, [orderId]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
      <p>Closing payment window...</p>
    </div>
  );
};

export default PayHereReturn;
