# VerifAI prototype

Run: unzip, then open index.html in Chrome or Edge. No installation needed.

Demo: Load sample case > Run checks > Confirm or Dismiss a finding.
The sample shows a missing affidavit, an expired certificate, an ID mismatch,
a file edited after issue, a reused photo and an issuer mismatch.

Real: checklist, date and ID rules, duplicate-file detection (SHA-256), hash-chained log.
Simulated: issuer verification (data.js). Not included: OCR, forgery AI, login,
database. Fields are typed by hand. Data is lost on page refresh.
