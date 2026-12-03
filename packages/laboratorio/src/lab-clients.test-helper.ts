import type { DnsClient, WebClient } from "@leakd/motor";
import { createLabWebClient } from "@leakd/sonda/testing";

import { createLabDnsClient } from "./lab-dns";
import type { LabSite } from "./lab-site";
import type { RunningLabSite } from "./start-lab-site";

/** Os clientes de internet e de DNS que enxergam o site de exemplo que está no ar. */
export function createLabClients(
  site: LabSite,
  lab: RunningLabSite,
): { readonly web: WebClient; readonly dns: DnsClient } {
  return {
    web: createLabWebClient({ trustedCertificates: lab.trustedCertificates }),
    dns: createLabDnsClient(site, new URL(lab.url).hostname),
  };
}
