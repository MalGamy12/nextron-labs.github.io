/** THOR Cloud next to Management Center and Analysis Cockpit. Both scan many endpoints, which is where people mix them up. */
const ROWS = [
  {
    label: "Where it runs",
    cloud: "A web console that Nextron operates",
    onPrem: "Appliances in your own network",
  },
  {
    label: "On the endpoint",
    cloud: "A launcher that runs the scan. No agent stays behind",
    onPrem: "An installed agent",
  },
  {
    label: "Where results go",
    cloud: "Uploaded to THOR Cloud",
    onPrem: "To Analysis Cockpit. Nothing leaves your network",
  },
  {
    label: "Works offline",
    cloud: "No, endpoints have to reach THOR Cloud",
    onPrem: "Yes",
  },
  {
    label: "After a finding",
    cloud: "You read the report. To act on the host, you use your other tools",
    onPrem: "Remote console, file browser, evidence collection, host isolation and playbooks",
  },
]

export function CloudComparison() {
  return (
    <div>
      <h3 className="font-display text-3xl leading-tight text-[var(--color-text-primary)] sm:text-4xl">
        THOR Cloud or Management Center?
      </h3>
      <table role="table" className="mt-7 block w-full text-left text-[15px] leading-relaxed sm:table">
        <thead role="rowgroup" className="block sm:table-header-group">
          <tr role="row" className="grid grid-cols-2 gap-x-5 sm:table-row">
            <td role="cell" className="hidden sm:table-cell sm:w-[22%]" />
            <th role="columnheader" scope="col" className="pb-4 font-medium text-[var(--color-text-primary)] sm:w-[39%] sm:pr-8">
              THOR Cloud
            </th>
            <th role="columnheader" scope="col" className="pb-4 font-medium text-[var(--color-accent)]">
              Management Center and Analysis Cockpit
            </th>
          </tr>
        </thead>
        <tbody role="rowgroup" className="block sm:table-row-group">
          {ROWS.map((row) => (
            <tr
              role="row"
              key={row.label}
              className="grid grid-cols-2 gap-x-5 gap-y-1.5 border-t border-[var(--color-border-strong)] py-4 sm:table-row sm:py-0"
            >
              <th
                role="rowheader"
                scope="row"
                className="col-span-2 font-normal text-[var(--color-text-muted)] sm:py-4 sm:pr-8 sm:align-top"
              >
                {row.label}
              </th>
              <td role="cell" className="text-[var(--color-text-secondary)] sm:py-4 sm:pr-8 sm:align-top">
                {row.cloud}
              </td>
              <td role="cell" className="text-[var(--color-text-primary)] sm:py-4 sm:align-top">
                {row.onPrem}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
