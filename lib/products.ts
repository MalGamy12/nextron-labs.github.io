import { COMPANY_URL } from "@/lib/site"

/** A commercial Nextron product as shown on /products and on the home page. */
export interface Product {
  id: string
  name: string
  /** Where the evidence is. Used as the question side of the product index. */
  where: string
  /** One sentence that has to be enough for somebody who reads nothing else. */
  essence: string
  body: string[]
  /** The most common misunderstanding, corrected. */
  isNot: string
  specs: { label: string; text: string }[]
  command?: { code: string; note: string }
  href: string
  linkLabel: string
  /** Second link, for entries that cover two products. */
  secondLink?: { href: string; label: string }
  /** Ids of related open-source projects from the projects page. */
  labProjects: string[]
}

export const PRODUCTS: Product[] = [
  {
    id: "thor",
    name: "THOR",
    where: "On a running system",
    essence: "A portable scanner that examines a running system for traces of an attacker.",
    body: [
      "You copy THOR to a host and start it. Nothing gets installed. It reads files, process memory, the registry, event logs, scheduled tasks and caches such as Shimcache and Amcache, and checks them with the rules it ships with.",
      "Use it when an alert leaves you unsure, after a clean-up, or as a regular sweep of your servers. Attackers often delete their tools, but the tools' output, cache entries and persistence tend to stay behind.",
    ],
    isNot: "THOR is not an agent, and it blocks nothing. It reports what looks wrong and why. An analyst decides what it means.",
    specs: [
      { label: "Runs on", text: "Windows, Linux and macOS, also without a network connection" },
      { label: "Reads", text: "Files, memory, registry, event logs, autostarts, services, forensic caches" },
      { label: "Gives you", text: "Findings with a score and the reasons, as text, JSON or an HTML report" },
    ],
    command: { code: "thor64.exe -e C:\\thor-out", note: "Scan this host and write the reports to C:\\thor-out" },
    href: `${COMPANY_URL}/thor/`,
    linkLabel: "THOR on nextron-systems.com",
    labProjects: ["thor-lens"],
  },
  {
    id: "thor-forensic-lab",
    name: "THOR Forensic Lab",
    where: "In a disk image, backup or memory dump",
    essence: "The same scanner on your forensic workstation, reading evidence instead of a live host.",
    body: [
      "Mount the images and let THOR work through them, several at a time, with a separate report for each. You then start the manual work on the image with the worst findings, not on the one that happens to be on top of the pile.",
      "What you learn from one image becomes a new rule or IOC, and you scan the others again. The same approach checks a backup for web shells and backdoors before you restore it.",
    ],
    isNot: "Forensic Lab is not a scanner with different rules. It is a THOR license that adds the lab functions: mounted images, memory dumps, path mapping and parallel scans.",
    specs: [
      { label: "Runs on", text: "Your workstation. Nothing has to run on the suspect system" },
      { label: "Reads", text: "Mounted images, backups, network drives, SSHFS mounts, memory and crash dumps" },
      { label: "Gives you", text: "One report per image, with the original drive letters and host name" },
    ],
    command: {
      code: "thor64.exe --lab -p S:\\ --virtual-map S:C -j WKS-014 -e C:\\cases\\WKS-014",
      note: "Scan the image mounted at S: as if it were drive C: of WKS-014 (THOR 10.7)",
    },
    href: `${COMPANY_URL}/thor/use-cases/`,
    linkLabel: "THOR use cases",
    labProjects: ["veeam-integration"],
  },
  {
    id: "thor-cloud",
    name: "THOR Cloud",
    where: "On many endpoints, without servers of your own",
    essence: "THOR scans at scale, managed from a web console instead of your own servers.",
    body: [
      "You set up a campaign and hand out a small launcher by link, through your EDR or with any deployment tool. The launcher fetches THOR, the scan runs on the endpoint, and the report appears in the console.",
      "It is a quick way to get a second opinion on one alert, or to check thousands of machines during an incident. Everything the console does is also available through an API.",
    ],
    isNot: "The cloud does not reach into your network to scan disks. THOR runs on the endpoint and uploads its report. That is all it does: to isolate a host or run a playbook, you need Management Center or another tool.",
    specs: [
      { label: "Runs on", text: "Windows, Linux and macOS endpoints that can reach THOR Cloud" },
      { label: "Reads", text: "The same evidence as THOR, with the same modules and rules" },
      { label: "Gives you", text: "All reports in one console, and findings for your own tools through the API" },
    ],
    href: `${COMPANY_URL}/thor-cloud/`,
    linkLabel: "THOR Cloud on nextron-systems.com",
    labProjects: [],
  },
  {
    id: "management-center",
    name: "Management Center and Analysis Cockpit",
    where: "On many endpoints, with all data on your premises",
    essence: "Scans, response and analysis for your whole network, run from your own servers. It works offline, and nothing leaves your network.",
    body: [
      "Management Center controls an agent on every endpoint. The agent starts THOR when you tell it to, once or on a schedule. Analysis Cockpit collects the findings of all scans, where your team can filter them, set a baseline and work on cases. After the first round, you mostly look at what has changed.",
      "The agent can do more than scan. After a finding, you can open a remote console, browse the file system, collect files or memory, isolate the host or run a playbook with your own steps.",
    ],
    isNot: "This is not THOR Cloud on your own servers. THOR Cloud scans and collects reports. Management Center also lets you act on the host, and for that it needs an installed agent.",
    specs: [
      { label: "Runs on", text: "Appliances in your network, with agents for Windows, Linux, macOS and AIX" },
      { label: "Reads", text: "The same evidence as THOR, on up to 25,000 endpoints per Management Center" },
      { label: "Gives you", text: "Findings from all hosts in one place, with baselines, cases, reports and response tasks" },
    ],
    href: `${COMPANY_URL}/management-center/`,
    linkLabel: "Management Center",
    secondLink: { href: `${COMPANY_URL}/analysis-cockpit/`, label: "Analysis Cockpit" },
    labProjects: ["management-center-playbooks"],
  },
  {
    id: "thor-thunderstorm",
    name: "THOR Thunderstorm",
    where: "On a device that can't run a scanner",
    essence: "A scan service in your own network. Devices send their files, and your server does the scanning.",
    body: [
      "Load balancers, firewalls, hypervisors and industrial control systems rarely accept a security agent, which makes them a good place for attackers to stay. With Thunderstorm, a small collector picks files on the device by path, age, size and type, and sends them over HTTP or HTTPS to THOR, which runs as a service on your server.",
      "If nothing may run on the device itself, export its files and submit those. Anything that can make an HTTP request can be a source, so the same service can also check uploads, file shares or the packages in a build pipeline.",
    ],
    isNot: "Thunderstorm is not a cloud service. It runs on a server you control, and no sample is uploaded to Nextron. It sees the files you collect, not the whole device.",
    specs: [
      { label: "Runs on", text: "A server in your network. Collectors exist as binaries for many systems and CPUs, and as scripts" },
      { label: "Reads", text: "Configs, logs, scripts, binaries, EVTX files, registry hives, memory dumps" },
      { label: "Gives you", text: "Findings as JSON, text or syslog, ready for your SIEM" },
    ],
    command: {
      code: "./amd64-linux-thunderstorm-collector -p /var/www -a 1d -s thunderstorm.example.internal",
      note: "Send everything that changed in /var/www during the last day",
    },
    href: `${COMPANY_URL}/thor-thunderstorm/`,
    linkLabel: "Thunderstorm on nextron-systems.com",
    labProjects: ["thunderstorm-collector"],
  },
  {
    id: "aurora",
    name: "Aurora",
    where: "In the live Windows event stream",
    essence: "A lightweight Windows agent that matches Sigma rules on the endpoint, in real time.",
    body: [
      "Aurora reads Event Tracing for Windows (ETW) and builds events much like the ones you know from Sysmon, without an additional kernel driver. It matches Sigma rules and IOCs right there and forwards only the matches.",
      "You get rules you can read and change, and far fewer logs to ship and store. A rule can also carry a response, such as ending the process that triggered it.",
    ],
    isNot: "Aurora is not a THOR scan mode. THOR looks at what has been left on a system. Aurora watches what is happening now.",
    specs: [
      { label: "Runs on", text: "Windows, with limits you set for CPU and output rate" },
      { label: "Reads", text: "ETW channels, enriched with live data from the system" },
      { label: "Gives you", text: "Matches with rule context, in the event log, a file or over UDP/TCP" },
    ],
    command: { code: "aurora-agent.exe --install", note: "Install Aurora as a service on this host" },
    href: `${COMPANY_URL}/aurora/`,
    linkLabel: "Aurora on nextron-systems.com",
    labProjects: ["aurora-linux"],
  },
  {
    id: "valhalla",
    name: "Valhalla",
    where: "In tools you already run",
    essence: "Our YARA and Sigma rules as a feed for your own scanners and your SIEM.",
    body: [
      "You keep your engine and add our detection content: more than 22,000 YARA and 4,000 Sigma rules, tested against goodware and tuned for speed. Rules come as plain text with a description, a reference and a score, so an analyst can see why one matched.",
      "Subscribe to the categories you need and fetch them through the API, filtered for what your product supports.",
    ],
    isNot: "Valhalla is not the complete THOR rule set. The generic hunting and anomaly rules are only available inside THOR.",
    specs: [
      { label: "Works with", text: "Any engine that supports YARA, and SIEMs or pipelines that support Sigma" },
      { label: "Covers", text: "Web shells, hack tools, malware, tools of known threat groups, exploits" },
      { label: "Delivered as", text: "Plain text or JSON, from the website, the API or a Python client" },
    ],
    command: { code: "valhalla-cli -k APIKEY", note: "Fetch all rules in your subscription" },
    href: `${COMPANY_URL}/valhalla/`,
    linkLabel: "Valhalla on nextron-systems.com",
    labProjects: ["valhallaapi"],
  },
]

/** Free editions, for readers who would rather try something first. */
export const FREE_EDITIONS = [
  {
    name: "THOR Lite",
    text: "The command-line scanner with open-source rules and your own.",
    href: `${COMPANY_URL}/thor-lite/`,
  },
  {
    name: "THOR Cloud Lite",
    text: "The web console with open-source rules and 30 scans a month.",
    href: "https://thorcloud-lite.nextron-services.com/",
  },
  {
    name: "Aurora Lite",
    text: "The Windows agent with the open-source Sigma rules.",
    href: `${COMPANY_URL}/aurora/`,
  },
]
