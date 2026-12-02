import type { DnsClient } from "@leakd/motor";
import { fail, succeed } from "@leakd/motor";

import type { LabSite } from "./lab-site";

/** O DNS do laboratório: responde só pelo site de exemplo, com os registros que ele declara. */
export function createLabDnsClient(site: LabSite, hostname: string): DnsClient {
  return {
    resolve: (name, type) => {
      if (name !== hostname) return Promise.resolve(fail("name-not-found"));
      return Promise.resolve(succeed(site.dns?.[type] ?? []));
    },
  };
}
