import { defineWidgetConfig } from "@medusajs/admin-sdk"

import EgenToolsPanel from "../extensions/widgets/egen-tools-panel"

export const config = defineWidgetConfig({
  zone: "product.details.after",
})

export default EgenToolsPanel
