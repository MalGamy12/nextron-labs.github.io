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
    text: "In a large incident in 2012, two dozen drives were waiting in a forensic lab, and each finished image pointed to as many as four more systems. Then the team began to scan every image with an early version of THOR before an analyst opened it. The reports showed which images deserved the analyst's time.",
    steps: [
      { label: "Before", text: "Three images a day, each one analyzed by hand." },
      { label: "After", text: "Every image on the desk scanned in a single day, and the worst ones analyzed first." },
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
    text: "Stopping an attack is the first half of the work. One web shell, config backdoor, scheduled task or obfuscated script that survives the clean-up is enough for an attacker to come back. Agentic offensive frameworks, where AI agents run the attack, make this check more important.",
    steps: [
      {
        label: "Before the restore",
        text: "Scan the backup with THOR Forensic Lab. Your antivirus finds the malware in it. THOR looks for the web shells and backdoors.",
      },
      {
        label: "After the clean-up",
        text: "Scan the live systems again with THOR, until the report shows no findings.",
      },
    ],
    sources: [],
  },
  {
    id: "use-case-agentless",
    title: "Check an appliance that can't run an agent",
    products: ["thor-thunderstorm", "thor-forensic-lab"],
    text: "Citrix NetScaler, VMware ESXi and similar systems accept no security agent, and many of them face the internet. Attackers know that. There are two ways to examine their files anyway.",
    steps: [
      {
        label: "Once, right now",
        text: "Mount the appliance over SSH and scan the mount with THOR. This needs SSH access and the Forensic Lab license. In our tests, a NetScaler took 30 to 60 minutes.",
      },
      {
        label: "Regularly",
        text: "A small collector on the appliance sends new and changed files to THOR Thunderstorm on your own server. Collectors exist as a Go binary and as scripts for Bash, POSIX sh, Python, Perl, PowerShell and Batch.",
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
    text: "You want a second opinion on a suspicious host, and you have no scan server, no agent on that host and no time for a rollout. THOR Cloud needs none of them. It works on Windows, Linux and macOS.",
    steps: [
      { label: "1", text: "Create a campaign in the web console." },
      { label: "2", text: "Send the launcher link, or hand out the launcher through your EDR or deployment tool." },
      { label: "3", text: "The launcher fetches THOR, the scan runs on the endpoint, and the report appears in the console." },
    ],
    sources: [],
  },
]
