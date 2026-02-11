import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import {
  createRegionsWorkflow,
  deleteRegionsWorkflow,
  updateProductVariantsWorkflow,
  updateRegionsWorkflow,
  updateStoresWorkflow,
} from "@medusajs/medusa/core-flows"

const TARGET_REGION_NAME = "Vietnam"
const TARGET_COUNTRY_CODE = "vn"
const TARGET_CURRENCY_CODE = "vnd"
const DEFAULT_PAYMENT_PROVIDER = "pp_system_default"
const VARIANT_UPDATE_BATCH_SIZE = 100

type RegionSnapshot = {
  id: string
  name?: string | null
  currency_code?: string | null
  countries?: { iso_2?: string | null }[] | null
}

type VariantPriceSnapshot = {
  id?: string
  amount?: number | string | null
  currency_code?: string | null
}

type VariantSnapshot = {
  id: string
  title?: string | null
  prices?: VariantPriceSnapshot[] | null
}

function normalize(value?: string | null) {
  return value?.trim().toLowerCase() ?? ""
}

function hasVietnamCountry(region: RegionSnapshot) {
  return (region.countries ?? []).some(
    (country) => normalize(country?.iso_2) === TARGET_COUNTRY_CODE
  )
}

function parseAmount(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value
  }

  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value.trim())
    if (Number.isFinite(parsed)) {
      return parsed
    }
  }

  return null
}

function pickTargetAmount(variant: VariantSnapshot) {
  const prices = variant.prices ?? []
  const vndPrice = prices.find(
    (price) =>
      normalize(price.currency_code) === TARGET_CURRENCY_CODE &&
      parseAmount(price.amount) != null
  )
  if (vndPrice) {
    return parseAmount(vndPrice.amount)!
  }

  const firstUsable = prices.find((price) => parseAmount(price.amount) != null)
  if (!firstUsable) {
    return null
  }

  return parseAmount(firstUsable.amount)!
}

async function listRegions(query: {
  graph: (input: Record<string, unknown>) => Promise<{ data?: unknown[] }>
}) {
  const { data } = await query.graph({
    entity: "region",
    fields: ["id", "name", "currency_code", "countries.iso_2"],
  })

  return (data as RegionSnapshot[] | undefined) ?? []
}

async function resolveTargetRegionId(
  container: ExecArgs["container"],
  query: {
    graph: (input: Record<string, unknown>) => Promise<{ data?: unknown[] }>
  },
  logger: { info: (message: string) => void; warn: (message: string) => void }
) {
  const fixedRegionId =
    process.env.NEXT_PUBLIC_COMMERCE_REGION_ID?.trim() ||
    process.env.COMMERCE_REGION_ID?.trim() ||
    null

  const regions = await listRegions(query)

  if (fixedRegionId) {
    const matched = regions.find((region) => region.id === fixedRegionId)
    if (matched) {
      logger.info(`Using fixed region ID from env: ${fixedRegionId}`)
      return fixedRegionId
    }

    logger.warn(
      `Configured COMMERCE region ID ${fixedRegionId} was not found. A Vietnam region will be selected/created.`
    )
  }

  const byVndCountry = regions.find(
    (region) =>
      normalize(region.currency_code) === TARGET_CURRENCY_CODE &&
      hasVietnamCountry(region)
  )
  if (byVndCountry) {
    return byVndCountry.id
  }

  const byCountry = regions.find((region) => hasVietnamCountry(region))
  if (byCountry) {
    return byCountry.id
  }

  const byName = regions.find((region) =>
    normalize(region.name).includes("vietnam")
  )
  if (byName) {
    return byName.id
  }

  const { result } = await createRegionsWorkflow(container).run({
    input: {
      regions: [
        {
          name: TARGET_REGION_NAME,
          currency_code: TARGET_CURRENCY_CODE,
          countries: [TARGET_COUNTRY_CODE],
          payment_providers: [DEFAULT_PAYMENT_PROVIDER],
        },
      ],
    },
  })

  const createdRegionId = result[0]?.id
  if (!createdRegionId) {
    throw new Error("Failed to create a Vietnam region.")
  }

  logger.info(`Created Vietnam region: ${createdRegionId}`)
  return createdRegionId
}

async function normalizeStoreCurrencies(
  container: ExecArgs["container"],
  storeModuleService: {
    listStores: () => Promise<{ id: string }[]>
  }
) {
  const stores = await storeModuleService.listStores()

  for (const store of stores) {
    await updateStoresWorkflow(container).run({
      input: {
        selector: { id: store.id },
        update: {
          supported_currencies: [
            {
              currency_code: TARGET_CURRENCY_CODE,
              is_default: true,
            },
          ],
        },
      },
    })
  }

  return stores.length
}

async function normalizeVariantPrices(
  container: ExecArgs["container"],
  query: {
    graph: (input: Record<string, unknown>) => Promise<{ data?: unknown[] }>
  },
  logger: { info: (message: string) => void; warn: (message: string) => void }
) {
  const { data } = await query.graph({
    entity: "variant",
    fields: ["id", "title", "prices.id", "prices.amount", "prices.currency_code"],
  })

  const variants = (data as VariantSnapshot[] | undefined) ?? []
  const updates = variants
    .map((variant) => {
      const targetPrice = pickTargetAmount(variant)
      if (!targetPrice) {
        logger.warn(
          `Skipping variant ${variant.id} (${variant.title ?? "untitled"}) because it has no usable price amount.`
        )
        return null
      }

      return {
        id: variant.id,
        prices: [
          {
            amount: targetPrice,
            currency_code: TARGET_CURRENCY_CODE,
          },
        ],
      }
    })
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry))

  if (!updates.length) {
    return 0
  }

  for (let index = 0; index < updates.length; index += VARIANT_UPDATE_BATCH_SIZE) {
    const batch = updates.slice(index, index + VARIANT_UPDATE_BATCH_SIZE)
    await updateProductVariantsWorkflow(container).run({
      input: {
        product_variants: batch,
      },
    })
  }

  return updates.length
}

async function deleteNonTargetRegions(
  container: ExecArgs["container"],
  query: {
    graph: (input: Record<string, unknown>) => Promise<{ data?: unknown[] }>
  },
  targetRegionId: string,
  logger: { info: (message: string) => void; warn: (message: string) => void }
) {
  const regions = await listRegions(query)
  const removableIds = regions
    .filter((region) => region.id !== targetRegionId)
    .map((region) => region.id)

  let deletedCount = 0
  for (const regionId of removableIds) {
    try {
      await deleteRegionsWorkflow(container).run({
        input: {
          ids: [regionId],
        },
      })
      deletedCount += 1
    } catch (error) {
      const message =
        error instanceof Error && error.message
          ? error.message
          : "Unknown error"
      logger.warn(
        `Could not delete region ${regionId}. Keep only one Vietnam region manually if this persists. (${message})`
      )
    }
  }

  return deletedCount
}

export default async function enforceVietnamOnly({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const storeModuleService = container.resolve(Modules.STORE)

  logger.info("Enforcing Vietnam-only region and pricing configuration...")

  const targetRegionId = await resolveTargetRegionId(container, query, logger)

  await updateRegionsWorkflow(container).run({
    input: {
      selector: { id: targetRegionId },
      update: {
        name: TARGET_REGION_NAME,
        currency_code: TARGET_CURRENCY_CODE,
        countries: [TARGET_COUNTRY_CODE],
        payment_providers: [DEFAULT_PAYMENT_PROVIDER],
      },
    },
  })

  const updatedStoreCount = await normalizeStoreCurrencies(
    container,
    storeModuleService
  )
  const normalizedVariants = await normalizeVariantPrices(
    container,
    query,
    logger
  )
  const deletedRegionCount = await deleteNonTargetRegions(
    container,
    query,
    targetRegionId,
    logger
  )

  logger.info(
    `Vietnam-only enforcement finished. target_region=${targetRegionId}, stores_updated=${updatedStoreCount}, variants_normalized=${normalizedVariants}, non_target_regions_deleted=${deletedRegionCount}`
  )

  logger.info(
    `Set NEXT_PUBLIC_COMMERCE_REGION_ID / COMMERCE_REGION_ID to ${targetRegionId} in every environment.`
  )
}
