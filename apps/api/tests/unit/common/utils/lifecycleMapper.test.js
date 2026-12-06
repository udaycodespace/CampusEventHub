import { describe, test, expect } from "@jest/globals";
import { deriveLifecycleState } from "../../../../src/common/utils/lifecycleMapper.js";

describe("Lifecycle state mapping", () => {
  test("deriveLifecycleState maps current enum correctly", () => {
    const now = new Date();
    const past = new Date(now.getTime() - 2 * 3600 * 1000);
    const future = new Date(now.getTime() + 2 * 3600 * 1000);
    const farFuture = new Date(now.getTime() + 4 * 3600 * 1000);

    expect(deriveLifecycleState({ status: "pending_approval", startDate: future, endDate: farFuture }).uiStatus).toBe("pending");
    expect(deriveLifecycleState({ status: "approved", startDate: future, endDate: farFuture }).uiStatus).toBe("approved");
    expect(deriveLifecycleState({ status: "approved", startDate: past, endDate: farFuture }).uiStatus).toBe("active");
    expect(deriveLifecycleState({ status: "approved", startDate: past, endDate: new Date(past.getTime() + 1000) }).uiStatus).toBe("completed");
    expect(deriveLifecycleState({ status: "cancelled" }).uiStatus).toBe("cancelled");
    expect(deriveLifecycleState({ status: "paused" }).uiStatus).toBe("archived");
    expect(deriveLifecycleState({ status: "rejected" }).uiStatus).toBe("rejected");
  });

  test("update_pending surfaces as approved with hasPendingUpdate flag", () => {
    const future = new Date(Date.now() + 3600 * 1000);
    const farFuture = new Date(Date.now() + 7200 * 1000);

    const result = deriveLifecycleState({ status: "update_pending", startDate: future, endDate: farFuture });
    expect(result.uiStatus).toBe("approved");
    expect(result.hasPendingUpdate).toBe(true);
  });
});
