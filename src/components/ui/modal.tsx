"use client";

import { useEffect, type ReactNode } from "react";
import { twMerge } from "tailwind-merge";
import { Button } from "./button";
import { CloseButton } from "./close-button";

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
  showClose?: boolean;
}

export function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  className,
  showClose = true,
}: ModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="fixed inset-0 bg-black/80"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={twMerge(
          "relative z-10 w-full max-w-md overflow-hidden border border-ui-panel-border bg-ui-modal p-5 text-left text-base-fg shadow-2xl",
          className,
        )}
      >
        {(title || showClose) && (
          <div className="mb-4 flex items-start justify-between gap-4">
            <div className="min-w-0">
              {title && (
                <h4 className="font-display text-xl tracking-tight text-base-fg">
                  {title}
                </h4>
              )}
              {subtitle && (
                <p className="mt-1 text-xs text-base-fg/60">{subtitle}</p>
              )}
            </div>
            {showClose && <CloseButton onClick={onClose} />}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

export interface ConfirmationModalProps {
  open: boolean;
  title: string;
  text: ReactNode;
  onClose: () => void;
  onOk?: () => void;
  okText?: string;
  okVariant?: "primary" | "destructive";
  onCancel?: () => void;
  cancelText?: string;
}

export function ConfirmationModal({
  open,
  title,
  text,
  onClose,
  onOk,
  okText = "Confirm",
  okVariant = "primary",
  onCancel,
  cancelText = "Cancel",
}: ConfirmationModalProps) {
  return (
    <Modal isOpen={open} onClose={onClose} title={title}>
      <div className="text-sm leading-relaxed text-base-fg/70">{text}</div>
      <div className="mt-6 flex justify-end gap-2">
        <Button
          variant="secondary"
          onClick={() => {
            onCancel?.();
            onClose();
          }}
        >
          {cancelText}
        </Button>
        {onOk && (
          <Button
            variant={okVariant}
            onClick={() => {
              onOk();
              onClose();
            }}
          >
            {okText}
          </Button>
        )}
      </div>
    </Modal>
  );
}
