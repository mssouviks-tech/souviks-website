// Keep the hardened Pages output validation in the deployment-specific builder.
// Normalize business hours before packaging the 7,000+ static HTML routes.
import { synchronize } from "./audit/sync_business_hours.mjs";

const hoursResult = synchronize();
console.log(
  "Pages build hours check: " +
  hoursResult.changed + "/" + hoursResult.scanned +
  " HTML pages normalized; " + hoursResult.footerLists +
  " footer blocks, " + hoursResult.sundayCards +
  " Sunday contact cards and " + hoursResult.schemas +
  " LocalBusiness schemas checked."
);

// This stable entry point matches the repository's build:pages command.
await import("./deployment/prepare_pages_output.mjs");
