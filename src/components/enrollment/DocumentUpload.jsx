import React, { useState, useCallback } from 'react';
import { validateDocuments } from '../../services/MockApi';

const REQUIRED_DOCUMENTS = [
  { type: 'Proof of Diagnosis', id: 'doc-diagnosis' },
  { type: 'Medicare Card', id: 'doc-medicare' },
  { type: 'ID Verification', id: 'doc-id' },
  { type: 'Income Verification', id: 'doc-income' },
];

export function DocumentUpload({ onValidationComplete }) {
  const [docs, setDocs] = useState(() =>
    REQUIRED_DOCUMENTS.map((d) => ({ ...d, fileName: '', status: 'pending' }))
  );
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState(null);

  const handleFileNameChange = useCallback((id, fileName) => {
    setDocs((prev) => prev.map((d) => (d.id === id ? { ...d, fileName } : d)));
  }, []);

  const handleUpload = useCallback(
    async (docId) => {
      const doc = docs.find((d) => d.id === docId);
      if (!doc || !doc.fileName.trim()) return;

      setDocs((prev) =>
        prev.map((d) => (d.id === docId ? { ...d, status: 'uploading' } : d))
      );

      await new Promise((r) => setTimeout(r, 800 + Math.random() * 400));

      try {
        const result = await validateDocuments([{ type: doc.type, id: doc.id }]);
        if (result.success && result.data.documents.length > 0) {
          const docResult = result.data.documents[0];
          setDocs((prev) =>
            prev.map((d) =>
              d.id === docId ? { ...d, status: docResult.status } : d
            )
          );
        } else {
          setDocs((prev) =>
            prev.map((d) => (d.id === docId ? { ...d, status: 'invalid' } : d))
          );
        }
      } catch {
        setDocs((prev) =>
          prev.map((d) => (d.id === docId ? { ...d, status: 'invalid' } : d))
        );
      }
    },
    [docs]
  );

  const handleValidateAll = useCallback(async () => {
    const allHaveNames = docs.every((d) => d.fileName.trim());
    if (!allHaveNames) {
      setError('Please enter file names for all documents before validating.');
      return;
    }

    setIsValidating(true);
    setError(null);

    setDocs((prev) => prev.map((d) => ({ ...d, status: 'uploading' })));

    try {
      const docsToValidate = docs.map((d) => ({ type: d.type, id: d.id }));
      const result = await validateDocuments(docsToValidate);
      if (result.success) {
        const updatedDocs = docs.map((d) => {
          const match = result.data.documents.find((r) => r.id === d.id);
          return { ...d, status: match ? match.status : 'invalid' };
        });
        setDocs(updatedDocs);
        if (onValidationComplete) onValidationComplete(updatedDocs);
      } else {
        setDocs((prev) => prev.map((d) => ({ ...d, status: 'invalid' })));
        setError(result.message || 'Validation failed.');
      }
    } catch {
      setDocs((prev) => prev.map((d) => ({ ...d, status: 'invalid' })));
      setError('Validation service unavailable.');
    } finally {
      setIsValidating(false);
    }
  }, [docs, onValidationComplete]);

  const allValid = docs.every((d) => d.status === 'valid');

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {docs.map((doc) => (
          <div
            key={doc.id}
            className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-btn bg-bg ring-1 ring-border"
          >
            <div className="flex-1 min-w-0">
              <label
                htmlFor={`doc-${doc.id}`}
                className="block text-sm font-medium text-text mb-1"
              >
                {doc.type}
              </label>
              <input
                id={`doc-${doc.id}`}
                type="text"
                value={doc.fileName}
                onChange={(e) => handleFileNameChange(doc.id, e.target.value)}
                placeholder="Enter file name"
                disabled={doc.status === 'valid'}
                className="w-full rounded-btn bg-surface ring-1 ring-border px-3 py-2 text-sm text-text placeholder:text-text-muted focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none disabled:opacity-50"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleUpload(doc.id)}
                disabled={
                  !doc.fileName.trim() ||
                  doc.status === 'valid' ||
                  doc.status === 'uploading'
                }
                className="inline-flex items-center justify-center rounded-btn bg-text text-bg px-4 py-2 text-xs font-medium hover:opacity-90 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-[transform,opacity] duration-150 motion-reduce:transition-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {doc.status === 'uploading' ? 'Uploading...' : 'Upload'}
              </button>

              <span aria-live="polite" className="flex-shrink-0">
                {doc.status === 'pending' && (
                  <span className="text-xs text-text-muted">Pending</span>
                )}
                {doc.status === 'uploading' && (
                  <svg
                    className="animate-spin w-5 h-5 text-accent"
                    fill="none"
                    viewBox="0 0 24 24"
                    aria-label="Uploading"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                )}
                {doc.status === 'valid' && (
                  <svg
                    className="w-5 h-5 text-success"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    viewBox="0 0 24 24"
                    aria-label="Valid"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                )}
                {doc.status === 'invalid' && (
                  <svg
                    className="w-5 h-5 text-danger"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    viewBox="0 0 24 24"
                    aria-label="Invalid"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                )}
                {doc.status === 'missing' && (
                  <svg
                    className="w-5 h-5 text-warning"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    viewBox="0 0 24 24"
                    aria-label="Missing"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                )}
              </span>
            </div>
          </div>
        ))}
      </div>

      {error && (
        <div className="flex items-center gap-2 text-sm text-danger" role="alert">
          <svg
            className="w-4 h-4 flex-shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          {error}
        </div>
      )}

      <button
        type="button"
        onClick={handleValidateAll}
        disabled={isValidating || allValid}
        className="inline-flex items-center justify-center gap-2 rounded-btn bg-accent text-accent-fg px-5 py-2.5 text-sm font-medium hover:opacity-90 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-[transform,opacity] duration-150 motion-reduce:transition-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isValidating && (
          <svg
            className="animate-spin w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        )}
        {allValid ? 'All Documents Validated' : 'Validate All Documents'}
      </button>
    </div>
  );
}
