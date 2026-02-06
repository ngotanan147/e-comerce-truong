import { useEffect, useState } from "react"

type PingState =
  | { status: "loading" }
  | { status: "success"; payload: { ok: boolean; message: string; timestamp: string } }
  | { status: "error"; message: string }

const DashboardDemoPage = () => {
  const [pingState, setPingState] = useState<PingState>({ status: "loading" })

  useEffect(() => {
    let isMounted = true

    const loadPing = async () => {
      try {
        const response = await fetch("/admin/egen/ping", {
          method: "GET",
          credentials: "include",
        })

        if (!response.ok) {
          throw new Error(`Ping failed with status ${response.status}`)
        }

        const payload = (await response.json()) as {
          ok: boolean
          message: string
          timestamp: string
        }

        if (isMounted) {
          setPingState({ status: "success", payload })
        }
      } catch (error) {
        if (!isMounted) {
          return
        }

        const message =
          error instanceof Error ? error.message : "Unable to reach backend ping route."
        setPingState({ status: "error", message })
      }
    }

    void loadPing()

    return () => {
      isMounted = false
    }
  }, [])

  return (
    <div className="m-6 max-w-3xl space-y-4">
      <h1 className="text-2xl font-semibold">Dashboard Demo</h1>
      <p className="text-sm text-ui-fg-subtle">
        This page verifies a custom Admin route and backend connectivity.
      </p>

      <section className="rounded-lg border border-ui-border-base bg-ui-bg-base p-4">
        <h2 className="text-base font-medium">Backend ping</h2>
        {pingState.status === "loading" && (
          <p className="mt-2 text-sm text-ui-fg-subtle">Checking /admin/egen/ping...</p>
        )}
        {pingState.status === "error" && (
          <p className="mt-2 text-sm text-red-600">Ping failed: {pingState.message}</p>
        )}
        {pingState.status === "success" && (
          <pre className="mt-2 overflow-x-auto rounded border border-ui-border-base bg-ui-bg-subtle p-3 text-xs">
            {JSON.stringify(pingState.payload, null, 2)}
          </pre>
        )}
      </section>
    </div>
  )
}

export default DashboardDemoPage
