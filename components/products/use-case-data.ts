import { COMPANY_URL } from "@/lib/site"

/** A job that people use the products for. Shown on /products, and linked from the security cycle. */
export interface UseCase {
  id: string
  title: string
  /** Ids from lib/products.ts. */
  products: string[]
  text: string
  /** The concrete part: two ways, two moments or three steps. */
  steps: { label: string; text: string }[]
  sources: { href: string; label: string }[]
}

export const USE_CASES: UseCase[] = [
  {
    id: "use-case-images",
    title: "Work through a pile of disk images",
    products: ["thor-forensic-lab"],
    text: "In a large incident in 2012, two dozen drives were waiting in a forensic lab. The team began to scan every image with THOR first, and the reports showed which ones deserved an analyst's time.",
    steps: [
      { label: "Before", text: "Three images a day, each analyzed by hand." },
      { label: "After", text: "Every image scanned in one day, and the worst ones analyzed first." },
    ],
    sources: [
      {
        href: "https://cyb3rops.medium.com/the-bicycle-of-the-forensic-analyst-6dc83fb6fb34",
        label: "The Bicycle of the Forensic Analyst",
      },
    ],
  },
  {
    id: "use-case-remediation",
    title: "Make sure the attacker is gone",
    products: ["thor", "thor-forensic-lab"],
    text: "One web shell, backdoor or scheduled task that survives the clean-up is enough for an attacker to come back. Attacks run by AI agents make this check more important.",
    steps: [
      {
        label: "Before the restore",
        text: "Scan the backup with THOR Forensic Lab for web shells and backdoors.",
      },
      {
        label: "After the clean-up",
        text: "Scan the live systems with THOR until the report shows no findings.",
      },
    ],
    sources: [
      {
        href: `${COMPANY_URL}/2025/10/22/beyond-availability-forensic-backup-scanning-with-veeam-and-thor/`,
        label: "Backup scanning with Veeam and THOR",
      },
    ],
  },
  {
    id: "use-case-agentless",
    title: "Check an appliance that can't run an agent",
    products: ["thor-thunderstorm", "thor-forensic-lab"],
    text: "Citrix NetScaler, VMware ESXi and similar systems accept no security agent, and many of them face the internet.",
    steps: [
      {
        label: "Once, right now",
        text: "Mount the appliance over SSH and scan it with THOR. This needs the Forensic Lab license.",
      },
      {
        label: "Regularly",
        text: "A small collector on the appliance sends new and changed files to THOR Thunderstorm on your own server.",
      },
    ],
    sources: [
      { href: "https://github.com/NextronSystems/thunderstorm-collector", label: "The collectors on GitHub" },
      {
        href: `${COMPANY_URL}/2026/10/06/update-on-citrix-netscaler-cve-2026-88771-and-cve-2026-88772-expanded-thor-detection-coverage/`,
        label: "Both ways on a NetScaler",
      },
    ],
  },
  {
    id: "use-case-link",
    title: "Scan an endpoint with one link",
    products: ["thor-cloud"],
    text: "You want a second opinion on a suspicious host, without a scan server, an agent or a rollout. THOR Cloud works on Windows, Linux and macOS.",
    steps: [
      { label: "1", text: "Create a campaign in the web console." },
      { label: "2", text: "Send the launcher link." },
      { label: "3", text: "THOR scans the endpoint, and the report appears in the console." },
    ],
    sources: [
      {
        href: `${COMPANY_URL}/2024/08/02/introducing-thor-cloud-next-level-automated-compromise-assessments/`,
        label: "Introducing THOR Cloud",
      },
    ],
  },
]
