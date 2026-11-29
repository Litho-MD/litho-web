"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { CheckIcon, ChevronDownIcon, type SharpIcon } from "@/components/icons/streamline-sharp";
import { twMerge } from "tailwind-merge";
import { Button, type ButtonProps } from "./button";
import { DynamicIcon } from "./dynamic-icon";
import { Modal } from "./modal";

type DialogActionProps = { label?: string } & ButtonProps;

export interface ButtonDropdownOption {
  label: string;
  className?: string;
  icon?: SharpIcon;
  selected?: boolean;
  description?: string;
  onClick?: () => void;
  disabled?: boolean;
  divider?: boolean;
  dialogProps?: {
    title: string;
    content: ReactNode;
    className?: string;
    confirmButtonProps?: DialogActionProps;
    closeButtonProps?: DialogActionProps;
    showClose?: boolean;
    onClose?: () => void;
  };
}

export interface ButtonDropdownProps {
  label: string;
  icon?: SharpIcon;
  align?: "left" | "right";
  showSelected?: boolean;
  options: ButtonDropdownOption[];
  className?: string;
}

export function ButtonDropdown({
  className,
  label,
  options,
  icon,
  align = "left",
  showSelected = false,
}: ButtonDropdownProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dialogIndex, setDialogIndex] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const activeDialog =
    dialogIndex !== null ? options[dialogIndex]?.dialogProps ?? null : null;

  const closeDialog = () => {
    activeDialog?.onClose?.();
    setDialogIndex(null);
  };

  return (
    <div ref={rootRef} className="relative inline-block text-left">
      <Button
        className={className}
        icon={ChevronDownIcon}
        iconFlip
        variant="secondary"
        aria-expanded={menuOpen}
        aria-haspopup="menu"
        onClick={() => setMenuOpen((prev) => !prev)}
      >
        {icon && <DynamicIcon icon={icon} />}
        {label}
      </Button>

      {menuOpen && (
        <div
          role="menu"
          className={twMerge(
            "absolute z-30 mt-2 w-max min-w-48 overflow-hidden rounded-[3px] border border-ui-panel-border bg-ui-controls p-1.5 text-base-fg shadow-xl",
            align === "left" ? "left-0" : "right-0",
          )}
        >
          {options.map((option, index) => (
            <Fragment key={`${option.label}-${index}`}>
              {option.divider && (
                <div className="my-1.5 border-t border-ui-divider" />
              )}
              <button
                type="button"
                role="menuitem"
                disabled={option.disabled}
                onClick={() => {
                  setMenuOpen(false);
                  option.onClick?.();
                  if (option.dialogProps) {
                    setDialogIndex(index);
                  }
                }}
                className={twMerge(
                  "flex w-full cursor-pointer items-center gap-2 rounded-[3px] px-2.5 py-2 text-sm font-medium text-base-fg transition-colors duration-150 hover:bg-base-fg/10",
                  option.disabled && "pointer-events-none opacity-40",
                  option.className,
                )}
              >
                {option.icon && (
                  <DynamicIcon
                    icon={option.icon}
                    className="h-4 w-4 shrink-0"
                  />
                )}
                <span className="grow text-left">{option.label}</span>
                {option.description && (
                  <span className="ml-6 font-mono text-[11px] font-normal text-base-fg/45">
                    {option.description}
                  </span>
                )}
                {showSelected && (
                  <span className="ml-3 flex h-4 w-4 items-center justify-center">
                    {option.selected && (
                      <CheckIcon className="h-3.5 w-3.5 text-ui-accent-ink" />
                    )}
                  </span>
                )}
              </button>
            </Fragment>
          ))}
        </div>
      )}

      {activeDialog && (
        <Modal
          title={activeDialog.title}
          isOpen={dialogIndex !== null}
          onClose={closeDialog}
          className={activeDialog.className}
        >
          {activeDialog.content}
          <div className="mt-6 flex justify-end gap-2">
            {activeDialog.showClose !== false && activeDialog.closeButtonProps && (
              <Button
                variant="secondary"
                {...activeDialog.closeButtonProps}
                onClick={closeDialog}
              >
                {activeDialog.closeButtonProps.label || "Cancel"}
              </Button>
            )}
            {activeDialog.confirmButtonProps && (
              <Button
                {...activeDialog.confirmButtonProps}
                onClick={(e) => {
                  activeDialog.confirmButtonProps?.onClick?.(e);
                  closeDialog();
                }}
              >
                {activeDialog.confirmButtonProps.label || "Confirm"}
              </Button>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
