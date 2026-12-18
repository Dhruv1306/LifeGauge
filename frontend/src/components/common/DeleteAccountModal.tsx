import React, { useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";

interface DeleteAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

export const DeleteAccountModal: React.FC<DeleteAccountModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
}) => {
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isDeleting) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isDeleting, onClose]);

  if (!isOpen) return null;

  const handleConfirm = async () => {
    if (isDeleting) return;
    setIsDeleting(true);
    try {
      await onConfirm();
    } catch {
      setIsDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={() => {
        if (!isDeleting) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-account-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-sm max-h-[calc(100vh-2rem)] overflow-y-auto rounded-2xl border border-olive-200 dark:border-white/10 bg-white dark:bg-[#16171b] px-6 pb-6 pt-7 shadow-2xl text-center"
      >
        {/* Top centered red accent bar */}
        <span
          aria-hidden="true"
          className="absolute top-0 left-1/2 -translate-x-1/2 h-1 w-20 rounded-b-full bg-rose-500"
        />

        <div className="mx-auto mb-3 flex items-center justify-center">
          <AlertTriangle className="h-9 w-9 text-rose-500" strokeWidth={2.2} />
        </div>

        <h2
          id="delete-account-title"
          className="text-xl font-bold text-rose-500 tracking-tight"
        >
          Delete Account?
        </h2>

        <p className="mt-2.5 text-sm leading-relaxed text-olive-700 dark:text-slate-400">
          This will permanently delete your account and all your data from the
          database. This action{" "}
          <span className="font-semibold text-rose-500">cannot be undone</span>.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={isDeleting}
            onClick={onClose}
            className="rounded-xl border border-olive-300 dark:border-white/10 bg-olive-50 dark:bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-olive-900 dark:text-slate-200 hover:bg-olive-100 dark:hover:bg-white/[0.08] transition-colors disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={isDeleting}
            onClick={handleConfirm}
            className="rounded-xl bg-rose-600 hover:bg-rose-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-600/20 transition-colors disabled:opacity-60 leading-tight"
          >
            {isDeleting ? "Deleting..." : "Yes, Delete My Account"}
          </button>
        </div>
      </div>
    </div>
  );
};
