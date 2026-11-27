import { useEffect, useState } from "react";
import { Button } from "./Button";
import { Modal } from "./Modal";
import { Textarea } from "./fields";

/**
 * Use before deactivating, rejecting, or cancelling anything (required by the contract).
 * Pass reasonLabel when the backend needs a reason (reject driver, cancel trip, cancel booking).
 * onConfirm receives the reason text.
 */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Keep as is",
  tone = "danger",
  loading = false,
  reasonLabel,
  onConfirm,
  onCancel,
}) {
  const [reason, setReason] = useState("");
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (open) {
      setReason("");
      setTouched(false);
    }
  }, [open]);

  const reasonMissing = Boolean(reasonLabel) && reason.trim() === "";

  function handleConfirm() {
    if (reasonMissing) {
      setTouched(true);
      return;
    }
    onConfirm(reason.trim());
  }

  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button variant={tone} onClick={handleConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-ink-soft">{message}</p>
      {reasonLabel && (
        <div className="mt-4">
          <Textarea
            label={reasonLabel}
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            error={touched && reasonMissing ? "Enter a reason to continue." : undefined}
          />
        </div>
      )}
    </Modal>
  );
}
