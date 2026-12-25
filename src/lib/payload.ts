import "server-only";

import config from "@payload-config";
import { getPayload as initializePayload } from "payload";

let payloadPromise: ReturnType<typeof initializePayload> | undefined;

export function getPayloadClient() {
  payloadPromise ??= initializePayload({ config });
  return payloadPromise;
}
