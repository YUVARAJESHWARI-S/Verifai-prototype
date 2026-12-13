// Edit this file to change checklist items and sample data.
const REQUIRED = ["Affidavit", "Fire safety certificate", "Building approval", "Accreditation certificate", "Lab photo 1", "Lab photo 2"];

// Mock issuing-authority register (stands in for a real, authorised API).
const ISSUER = {
  "FS-7781": { validUntil: "2026-08-31" },
  "BA-3302": { issued: "2021-06-10" },
  "AC-9050": { validUntil: "2028-03-31" }
};

const SAMPLE = {
  instId: "INST-2014",
  docs: {
    "Fire safety certificate": { file: "fire.pdf", hash: "a1", instId: "INST-2014", certNo: "FS-7781", issued: "2025-09-01", validUntil: "2026-08-31" },
    "Building approval": { file: "building.pdf", hash: "b2", instId: "INST-2014", certNo: "BA-3302", issued: "2022-06-10", edited: "2026-11-20" },
    "Accreditation certificate": { file: "accreditation.pdf", hash: "c3", instId: "INST-2041", certNo: "AC-9050", issued: "2025-04-01", validUntil: "2028-03-31" },
    "Lab photo 1": { file: "lab-a.jpg", hash: "d4" },
    "Lab photo 2": { file: "lab-b.jpg", hash: "d4" }
  }
};
