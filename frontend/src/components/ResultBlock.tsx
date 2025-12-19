type ResultBlockProps = {
  data?: unknown;
  error?: string;
};

export function ResultBlock({ data, error }: ResultBlockProps) {
  if (!data && !error) return null;

  return (
    <div className="mt-6 rounded-xl border-2 bg-gradient-to-br from-slate-50 to-white p-5 shadow-lg">
      {error ? (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-100">
              <svg
                className="h-5 w-5 text-red-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </div>
            <p className="text-sm font-bold text-red-600">Error</p>
          </div>
          <div className="rounded-lg bg-red-50 p-4 border border-red-200">
            <p className="text-sm text-red-800 font-medium">{error}</p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100">
              <svg
                className="h-5 w-5 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <p className="text-sm font-bold text-green-600">Success</p>
          </div>
          <div className="rounded-lg bg-white border-2 border-slate-200 p-4 shadow-inner">
            <pre className="max-h-96 overflow-auto whitespace-pre-wrap text-xs text-slate-800 font-mono leading-relaxed">
              {typeof data === 'string' ? data : JSON.stringify(data, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
