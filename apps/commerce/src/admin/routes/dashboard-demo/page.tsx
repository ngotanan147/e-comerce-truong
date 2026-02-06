import { defineRouteConfig } from "@medusajs/admin-sdk"

import DashboardDemoPage from "../../extensions/routes/dashboard-demo/dashboard-demo-page"

export const config = defineRouteConfig({
  label: "Dashboard Demo",
})

export default DashboardDemoPage
