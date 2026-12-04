import Link from "next/link";
import React from "react";

// "I agree to the Terms and Privacy Policy". The links open in a new tab so the form keeps its state.
const TermsCheckbox = ({ checked, onChange }) => (
  <label className="flex cursor-pointer items-start gap-3 text-sm text-fg-muted">
    <input
      type="checkbox"
      required
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-primary"
    />
    <span>
      I agree to the{" "}
      <Link href="/terms" target="_blank" className="font-medium text-primary-text hover:underline">
        Terms of Service
      </Link>{" "}
      and the{" "}
      <Link href="/privacy" target="_blank" className="font-medium text-primary-text hover:underline">
        Privacy Policy
      </Link>
      .
    </span>
  </label>
);

export default TermsCheckbox;
