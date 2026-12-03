import type { CheckContext } from "../../../check/check";
import type { CheckOutcome } from "../../../check/check-outcome";
import { failedWith, inconclusive, notApplicable } from "../../../check/check-outcome";
import { createFinding } from "../../../finding/finding";
import { toInconclusiveReason } from "../../shared/probe-paths";
import { appTexts, findFirst } from "../../shared/read-json";
import {
  OPEN_DATABASE_CHECK_ID as CHECK_ID,
  OPEN_DATABASE_PROBLEMS as PROBLEMS,
} from "../open-database-problems";

const DATABASE_URL =
  /(https:\/\/[a-z0-9-]{1,100}(?:\.firebaseio\.com|\.[a-z0-9-]{1,40}\.firebasedatabase\.app))\b/;

/** Firebase Realtime Database: pede só os nomes do primeiro nível (shallow), sem login. */
export async function checkFirebaseRealtime(context: CheckContext): Promise<CheckOutcome> {
  const databaseUrl = findFirst(appTexts(context.site), DATABASE_URL);
  if (databaseUrl === undefined) return notApplicable("feature-not-found");
  const url = `${databaseUrl}/.json?shallow=true`;
  const answer = await context.web.fetch({ url }, context.signal);
  if (!answer.isSuccess) return inconclusive(toInconclusiveReason(answer.reason));
  const isOpen = answer.value.status === 200 && answer.value.body.trim() !== "null";
  return failedWith(
    isOpen
      ? [createFinding(CHECK_ID, PROBLEMS.openRealtimeDatabase, { location: databaseUrl })]
      : [],
  );
}
