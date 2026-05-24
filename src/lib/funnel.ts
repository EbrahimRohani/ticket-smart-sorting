export const FUNNEL_STEPS = [
  { stage: 1, key: "solution_detail_clicked", label: "مشاهده جزئیات پرواز" },
  { stage: 2, key: "solution_selected", label: "انتخاب پرواز" },
  { stage: 3, key: "passengers_info_confirmed", label: "تایید اطلاعات مسافران" },
  { stage: 4, key: "book_succeed", label: "ثبت رزرو موفق" },
  { stage: 5, key: "payment_created", label: "ایجاد پرداخت" },
  { stage: 6, key: "payment_succeed", label: "پرداخت موفق" },
  { stage: 7, key: "issue_succeed", label: "صدور موفق" }
] as const;

export const MIN_FUNNEL_STAGE = 0;
export const MAX_FUNNEL_STAGE = 7;

export function clampFunnelStage(stage: unknown) {
  const value = Number(stage);
  if (!Number.isFinite(value)) {
    return MIN_FUNNEL_STAGE;
  }
  return Math.min(MAX_FUNNEL_STAGE, Math.max(MIN_FUNNEL_STAGE, Math.trunc(value)));
}

export function deriveFunnelSelection(stage: unknown) {
  const clampedStage = clampFunnelStage(stage);
  return FUNNEL_STEPS.map((step) => step.stage <= clampedStage);
}

export function deriveFunnelStage(checkedSteps: boolean[]) {
  const firstUncheckedIndex = checkedSteps.findIndex((checked) => !checked);
  if (firstUncheckedIndex === -1) {
    return MAX_FUNNEL_STAGE;
  }
  return clampFunnelStage(firstUncheckedIndex);
}

export function funnelStageLabel(stage: unknown) {
  const clampedStage = clampFunnelStage(stage);
  if (clampedStage === 0) {
    return "بدون پیشرفت";
  }
  return FUNNEL_STEPS[clampedStage - 1]?.label ?? "بدون پیشرفت";
}
