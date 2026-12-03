import { useRef, useState } from "react";

/**
 * Spam protection for public forms (see server/runtime/spamGuard.ts).
 * Returns the extra fields to send with a submission and a hidden honeypot input.
 * People never see or fill the honeypot; form-filling bots usually do.
 */
export function useSpamTrap() {
  const startedAt = useRef(Date.now());
  const [companyFax, setCompanyFax] = useState("");

  const trap = (
    <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", top: "auto", width: 1, height: 1, overflow: "hidden" }}>
      <label>
        Company fax (leave blank)
        <input
          type="text"
          name="companyFax"
          tabIndex={-1}
          autoComplete="off"
          value={companyFax}
          onChange={event => setCompanyFax(event.target.value)}
        />
      </label>
    </div>
  );

  return { spamFields: { companyFax, startedAt: startedAt.current }, trap };
}
