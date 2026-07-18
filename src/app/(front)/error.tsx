'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[Aurore error boundary]', error.message, error.digest, error);
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-red-50 px-4">
      <div className="bg-white shadow-md rounded-lg p-8 max-w-lg w-full text-center border border-red-200">
        <h2 className="text-2xl font-bold text-red-600 mb-4">
          Something went wrong
        </h2>
        <pre className="text-left text-xs bg-gray-900 text-gray-100 rounded-md p-4 mb-4 overflow-auto max-h-64 whitespace-pre-wrap break-words">
          {error.message}
          {error.digest ? `\n\ndigest: ${error.digest}` : ''}
        </pre>
        <button
          onClick={reset}
          className="bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-6 rounded-full transition"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}
