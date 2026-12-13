import { useLayoutEffect, useRef, type ReactNode } from "react";
import { cx } from "@/lib/utils";
import styles from "./aurvana.module.css";

// Native modal dialogs handle focus trapping, Escape and returning focus to the opener.
export function Modal({ label, className, onDismiss, children }: {
  label: string;
  className: string;
  onDismiss: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className={cx(styles.modal, className)}
      aria-label={label}
      onCancel={onDismiss}
      onClick={(event) => { if (event.target === event.currentTarget) onDismiss(); }}
    >
      {children}
    </dialog>
  );
}
