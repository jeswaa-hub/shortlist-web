"use client";

import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";

interface ConfirmModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "danger" | "success";
  isLoading?: boolean;
  isSuccess?: boolean;
  successMessage?: string;
}

export function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "danger",
  isLoading = false,
  isSuccess = false,
  successMessage = "Done!",
}: ConfirmModalProps) {
  return (
    <Dialog open={open} onOpenChange={isLoading ? undefined : onClose}>
      <DialogContent
        className="bg-white sm:max-w-sm p-0 gap-0 overflow-hidden"
        showCloseButton={!isLoading}
      >
        <div className="px-6 pt-6 pb-2 text-center">
          {/* Icon */}
          <div
            className={`mx-auto mb-4 w-14 h-14 rounded-2xl flex items-center justify-center ${
              isSuccess
                ? "bg-emerald-50"
                : variant === "danger"
                  ? "bg-red-50"
                  : "bg-amber-50"
            }`}
          >
            {isLoading ? (
              <Loader2 className="h-6 w-6 text-navy animate-spin" />
            ) : isSuccess ? (
              <CheckCircle2 className="h-6 w-6 text-emerald-600" />
            ) : (
              <AlertTriangle
                className={`h-6 w-6 ${
                  variant === "danger" ? "text-red-600" : "text-amber-600"
                }`}
              />
            )}
          </div>

          <DialogTitle className="font-heading text-lg text-navy text-center">
            {isSuccess ? "Success" : title}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground text-center text-sm mt-1">
            {isSuccess ? successMessage : description}
          </DialogDescription>
        </div>

        <div className="px-6 pb-6 pt-2">
          {isLoading ? (
            <p className="text-center text-sm text-muted-foreground">
              Processing...
            </p>
          ) : isSuccess ? (
            <button
              type="button"
              onClick={onClose}
              className="w-full bg-lime text-navy hover:bg-lime/90 font-semibold h-10 rounded-lg transition-colors duration-200 cursor-pointer"
            >
              Done
            </button>
          ) : (
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={onClose}
                disabled={isLoading}
                className="flex-1 h-10 rounded-lg border border-border text-sm font-medium text-navy hover:bg-cream transition-colors duration-200 cursor-pointer disabled:opacity-50"
              >
                {cancelText}
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={isLoading}
                className={`flex-1 h-10 rounded-lg text-sm font-semibold transition-colors duration-200 cursor-pointer disabled:opacity-50 ${
                  variant === "danger"
                    ? "bg-red-600 text-white hover:bg-red-700"
                    : "bg-lime text-navy hover:bg-lime/90"
                }`}
              >
                {confirmText}
              </button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
