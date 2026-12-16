import fs from "node:fs";
import path from "node:path";

export type SeedManifest = {
  accounts: {
    admin: { email: string; password: string };
    candidateRavi: { email: string; password: string };
    candidateMeera: { email: string; password: string };
    candidateAmit: { email: string; password: string };
    companyOwner: { email: string; password: string };
    companyRecruiter: { email: string; password: string };
    otherCompanyOwner: { email: string; password: string };
    unverifiedCompanyOwner: { email: string; password: string };
    agencyOwner: { email: string; password: string };
    disabledUser: { email: string; password: string };
  };
  ids: {
    narmadaOrgId: string;
    gulfportOrgId: string;
    pendingOrgId: string;
    jobShiftSupervisorId: string;
    jobWarehouseId: string;
    jobDraftId: string;
    jobEhsDahejId: string;
    jobPendingReviewId: string;
    jobAgencyConfidentialId: string;
    appUnreleasedId: string;
    appReleasedId: string;
    ankleshwarLocationId: string;
    dahejLocationId: string;
  };
};

export const SEED_MANIFEST_PATH = path.resolve(
  process.cwd(),
  "tests/e2e/.seed-manifest.json",
);

export function getSeedManifest(): SeedManifest {
  if (!fs.existsSync(SEED_MANIFEST_PATH)) {
    throw new Error(
      `Seed manifest not found at ${SEED_MANIFEST_PATH}. Did Playwright globalSetup run?`,
    );
  }
  return JSON.parse(fs.readFileSync(SEED_MANIFEST_PATH, "utf8")) as SeedManifest;
}
