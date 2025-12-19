type ResultBlockProps = {
  data?: unknown;
  error?: string;
};

export function ResultBlock({ data, error }: ResultBlockProps) {
  if (!data && !error) return null;

  return (
    <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
      {error ? (
        <p className="text-sm font-medium text-red-600">{error}</p>
      ) : (
        <pre className="max-h-64 overflow-auto whitespace-pre-wrap text-xs text-slate-800">
          {typeof data === 'string' ? data : JSON.stringify(data, null, 2)}
        </pre>
      )}
    </div>
  );
}

