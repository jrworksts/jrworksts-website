# SAM.gov opportunity intake (Render cron job)

Lives only on the `sam-intake` branch; it is not part of the website build.

- `sam_intake.py` searches the official SAM.gov Opportunities API v2 (direct NAICS codes, HUBZone
  and small-business set-asides, keywords) and prints `SAM_NOTICE {json}` lines plus a final
  `SAM_INTAKE_DONE {json}` summary to the job log. It writes nowhere else.
- Needs `SAM_API_KEY` in the cron job's environment. Rotate the key every 90 days.
- Render cron: runtime python, build `true`, start `python3 -I intake/sam_intake.py`,
  schedule `45 12 * * 2,5` (UTC; 6:45 AM CST Tue/Fri).
- Tests: `python3 -I intake/test_sam_intake.py`
