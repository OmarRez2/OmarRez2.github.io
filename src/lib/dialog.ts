import type { MouseEvent, RefObject } from "react";

/**
 * Open a modal and make sure focus returns to its trigger on close. Safari does not
 * focus a button when it is clicked, so the browser would otherwise restore focus to
 * the page body and keyboard users would lose their place.
 */
export function openDialog(event: MouseEvent<HTMLElement>, dialog: RefObject<HTMLDialogElement | null>) {
  event.currentTarget.focus({ preventScroll: true });
  dialog.current?.showModal();
}
