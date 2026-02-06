import { defineRouteConfig } from "@medusajs/admin-sdk"

import EgenPriceEditorPage from "../../extensions/routes/egen-price-editor/egen-price-editor-page"

export const config = defineRouteConfig({
  label: "Egen Price Editor",
})

export default EgenPriceEditorPage
