"use client";

import { useMemo, useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, X } from "lucide-react";
import {
  FUNNEL_STEPS,
  deriveFunnelSelection,
  funnelStageLabel
} from "@/lib/funnel";
import { toPersianDigits } from "@/lib/format";

type Props = {
  ticketId: string;
  searchQueryId: string;
  initialStage: number;
  airlineName: string;
  flightNumber: string;
};

export function FunnelProgressButton({
  ticketId,
  searchQueryId,
  initialStage,
  airlineName,
  flightNumber
}: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [selectedStage, setSelectedStage] = useState(initialStage);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const checkedSteps = useMemo(() => deriveFunnelSelection(selectedStage), [selectedStage]);

  function openModal() {
    setSelectedStage(initialStage);
    setError(null);
    setOpen(true);
  }

  function handleStepChange(stage: number, event: ChangeEvent<HTMLInputElement>) {
    setSelectedStage(event.target.checked ? stage : stage - 1);
  }

  async function saveStage() {
    setSaving(true);
    setError(null);
    try {
      const interactionId = selectedStage > 0 ? createInteractionId() : null;
      const sessionPayload = interactionId
        ? {
            interactionId,
            searchQueryId,
            sessionStage: selectedStage,
            sessionTicketId: ticketId
          }
        : null;

      if (sessionPayload) {
        const beforeResponse = await fetch("/api/ranking/run", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ ...sessionPayload, phase: "before" })
        });

        if (!beforeResponse.ok) {
          throw new Error("Failed to capture the before ranking.");
        }
      }

      const response = await fetch(`/api/tickets/${ticketId}`, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ funnelStage: selectedStage })
      });

      if (!response.ok) {
        throw new Error("Failed to save funnel stage.");
      }

      const rankingResponse = await fetch("/api/ranking/run", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(sessionPayload ? { ...sessionPayload, phase: "after" } : { searchQueryId })
      });

      if (!rankingResponse.ok) {
        router.refresh();
        setError("مرحله قیف ذخیره شد، اما رتبه هوشمند به‌روزرسانی نشد.");
        return;
      }

      setOpen(false);
      router.refresh();
    } catch {
      setError("ذخیره مرحله قیف انجام نشد.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <button className="primary-button" type="button" onClick={openModal}>
        مشاهده پرواز
      </button>

      {open ? (
        <div className="modal-backdrop" role="presentation">
          <div
            className="funnel-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby={`funnel-modal-title-${ticketId}`}
          >
            <div className="funnel-modal-header">
              <div>
                <h2 id={`funnel-modal-title-${ticketId}`}>ثبت مرحله قیف</h2>
                <p>
                  {airlineName} - {flightNumber}
                </p>
              </div>
              <button className="icon-button" type="button" onClick={() => setOpen(false)} aria-label="بستن">
                <X size={18} />
              </button>
            </div>

            <div className="funnel-stage-summary">
              <CheckCircle2 size={18} />
              <span>
                امتیاز فعلی: {toPersianDigits(selectedStage)} - {funnelStageLabel(selectedStage)}
              </span>
            </div>

            <div className="funnel-checklist">
              {FUNNEL_STEPS.map((step, index) => (
                <label className="funnel-step" key={step.key}>
                  <input
                    type="checkbox"
                    checked={checkedSteps[index]}
                    onChange={(event) => handleStepChange(step.stage, event)}
                  />
                  <span className="funnel-step-number">{toPersianDigits(step.stage)}</span>
                  <span>{step.label}</span>
                </label>
              ))}
            </div>

            {error ? <p className="form-error">{error}</p> : null}

            <div className="modal-actions">
              <button className="secondary-button" type="button" onClick={() => setSelectedStage(0)}>
                پاک کردن
              </button>
              <button className="primary-button" type="button" onClick={saveStage} disabled={saving}>
                {saving ? <Loader2 className="spin" size={16} /> : null}
                ذخیره
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

function createInteractionId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
