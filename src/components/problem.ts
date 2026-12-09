import { useCallback } from "react";
import { problemMessageKey } from "@/api/problems";
import { useI18n } from "@/i18n/provider";
import { lookup, catalogues, type MessageKey } from "@/i18n/messages";

// The web's message for the platform's problem code, or the general one when the copied catalogue lacks it.
export function useProblemText(): (error: unknown) => string {
  const { t } = useI18n();
  return useCallback(
    (error: unknown) => {
      const key = problemMessageKey(error);
      return t(
        (lookup(catalogues.en, key) ? key : "problems.common_unexpected_error") as MessageKey,
      );
    },
    [t],
  );
}
