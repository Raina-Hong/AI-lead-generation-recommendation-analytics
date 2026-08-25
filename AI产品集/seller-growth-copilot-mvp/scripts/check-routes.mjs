const baseUrl = process.env.ROUTE_CHECK_BASE_URL ?? "http://localhost:3000";

const routes = [
  { path: "/", expectedStatus: [307, 308], redirect: "manual" },
  { path: "/leads", marker: "data-route=\"leads\"" },
  { path: "/leads?priority=high&stage=cart&sort=priority_desc&page=1", marker: "正在载入今日线索工作台" },
  { path: "/leads?evidenceId=EV-20260805-0842", marker: "正在载入今日线索工作台" },
  { path: "/leads/C-1048", marker: "data-route=\"lead-detail\"" },
  { path: "/leads/C-1048?returnTo=%2Fleads%3Fpriority%3Dhigh&evidenceId=EV-20260805-0842", marker: "data-evidence-overlay" },
  { path: "/leads/C-2187?returnTo=%2Fleads%3Fpage%3D2", marker: "周可" },
  { path: "/leads/C-1048/recommendations", marker: "data-route=\"recommendations\"" },
  { path: "/leads/C-1048/recommendations?selectedProduct=SKU-2841", marker: "人工选择｜待确认" },
  { path: "/leads/C-1048/recommendations?selectedProduct=SKU-3610", marker: "便携榨汁杯升级款｜SKU-3610" },
  { path: "/leads/C-1048/recommendations?selectedProduct=SKU-2841&evidenceId=EV-PRODUCT-2841-QUALITY", marker: "data-evidence-overlay" },
  { path: "/leads/C-1048/recommendations?decision=no_recommendation", marker: "安全放弃" },
  { path: "/leads/C-1048/recommendations?preview=loading", marker: "role=\"status\"" },
  { path: "/leads/C-1048/recommendations?preview=empty", marker: "推荐候选为空" },
  { path: "/leads/C-1048/recommendations?preview=error", marker: "role=\"alert\"" },
  { path: "/leads/C-1048/recommendations?preview=no-safe", marker: "没有通过安全护栏的候选商品" },
  { path: "/leads/C-1048/action", marker: "data-route=\"action-review\"" },
  { path: "/leads/C-1048/action?selectedProduct=SKU-2841&customerId=C-1048&returnTo=%2Fleads%3Fpage%3D2", marker: "data-route=\"action-review\"" },
  { path: "/leads/C-1048/action?selectedProduct=SKU-9999", marker: "data-route=\"action-review\"" },
  { path: "/leads/C-1048/action?selectedProduct=SKU-2841&testState=generating", marker: "data-route=\"action-review\"" },
  { path: "/leads/C-1048/action?selectedProduct=SKU-2841&testState=validation_failed", marker: "data-route=\"action-review\"" },
  { path: "/leads/C-1048/action?selectedProduct=SKU-2841&testState=abstained", marker: "data-route=\"action-review\"" },
  { path: "/leads/C-1048/action?selectedProduct=SKU-2841&testState=fallback", marker: "data-route=\"action-review\"" },
  { path: "/leads/C-1048/action?selectedProduct=SKU-2841&testState=decided", marker: "data-route=\"action-review\"" },
  { path: "/leads/C-1048/action/confirm?draftId=DRAFT-C1048-001&selectedProduct=SKU-2841", marker: "data-route=\"action-confirm\"" },
  { path: "/evaluation?tab=adoption", marker: "data-tab-panel=\"adoption\"" },
  { path: "/evaluation?tab=quality", marker: "data-tab-panel=\"quality\"" },
  { path: "/evaluation?tab=failures", marker: "data-tab-panel=\"failures\"" },
  { path: "/evaluation?tab=versions", marker: "data-tab-panel=\"versions\"" },
  { path: "/evaluation/failures/EVAL-005", marker: "data-route=\"evaluation-failure-detail\"" },
];

let failed = 0;

for (const route of routes) {
  try {
    const response = await fetch(`${baseUrl}${route.path}`, { redirect: route.redirect ?? "follow" });
    const expectedStatus = route.expectedStatus ?? [200];
    const statusOk = expectedStatus.includes(response.status);
    const body = route.marker ? await response.text() : "";
    const markerOk = route.marker ? body.includes(route.marker) : true;
    if (!statusOk || !markerOk) {
      failed += 1;
      console.error(`FAIL ${route.path} status=${response.status} marker=${markerOk}`);
    } else {
      console.log(`PASS ${route.path} status=${response.status}`);
    }
  } catch (error) {
    failed += 1;
    console.error(`FAIL ${route.path}`, error instanceof Error ? error.message : error);
  }
}

if (failed > 0) {
  console.error(`Route check failed: ${failed}/${routes.length}`);
  process.exit(1);
}

console.log(`Route check passed: ${routes.length}/${routes.length}`);
