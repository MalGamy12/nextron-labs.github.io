---
title: "Leaky Operators, Part 2: Re-running the Hunt on Hunt.io"
date: 2026-12-15
summary: "The same hunt on Hunt.io across 42 agentic offensive frameworks: 2,800 console and open-directory matches in 30 days, and a look inside an operator's workshop that holds the source of an ARTEX fork."
author: "Gameel Ali"
tags: [threat-hunting, hunt-io, athar, ai, open-directory, artex]
titleImage: /images/blog/lo-p2-figure-08.png
draft: true
---

*This is Part 2 of a two-part series. [Part 1](/blog/leaky-operators-part-1-censys/) ran the same hunt on Censys.*

## Executive summary

[Part 1](/blog/leaky-operators-part-1-censys/) used Censys to find agentic offensive framework (AOF) consoles that share an IP address with an open directory, and found 90 such hosts across five frameworks with favicon fingerprints, and 171 across seven when re-run with the rule set used here. Part 2 runs the same hunt on [Hunt.io](https://hunt.io). We took every AOF rule in [Athar](https://github.com/Athar-HQ/Athar) that has a Hunt.io conversion, 42 frameworks in all, paired each one with an open-directory condition, and ran them through Hunt.io SQL over the 30 days to 15 December 2026.

A month-long view changes the scale of the problem. Hunt.io returned **2,800 framework matches on IPs that also serve a directory listing**, spread across 24 of the 42 frameworks. ARTEX alone accounts for 1,688 IPs, against 130 on Censys with the same rules. CyberStrikeAI (640), PentAGI (302), Cairn (71) and DeepAudit (33) follow. Pojun appears on five such IPs (three on Censys), three of them with its console on port 8787, the port ARTEX consoles favour.

**Key judgments**

- Open directories next to AOF consoles are routine, not rare. Where we measured the base, about one CyberStrikeAI or PentAGI IP in five also lists a directory (640 of 3,208 and 302 of 1,353).
- The ARTEX directories are almost all Python's built-in web server. Among the ARTEX consoles we matched by title, 1,178 IPs serve a `Directory listing for /` page and only 55 serve `Index of /`. That matches the tradecraft in Part 1, where `python3 -m http.server` delivered `fj.sh` and caught its output.
- The two engines answer different questions. Censys shows each host as it looked at the moment of the search, while the Hunt.io counts gather every service seen on an IP over 30 days. Run with the same Athar rules, Hunt.io returns about 13 to 43 times more co-located IPs than Censys for the four largest families, so the gap comes from how each engine collects its data, not from the rules.
- Pojun runs its console on 8787 on three of its five hosts. On its own that is a weak link to ARTEX, but enough to track the two together.
- Hunt.io's AttackCapture holds copies of these directories, and one of them contains the full source of a modified ARTEX, derived from the public fork [panda0x123/artex-ymh](https://github.com/panda0x123/artex-ymh). That fork adds web-shell sessions, tunnelling, honeypot detection and a disguise gate built to hide the console from FOFA and Shodan, which would blind the title-based rules this series relies on.
- Eighteen frameworks, Nebula among them, returned no co-located hosts. For most of them the console itself is rare on the internet.

## Background

### Why a second engine

No scanner sees the whole internet. Each one probes a different set of ports, on its own schedule, and keeps results for a different length of time, so a count from one engine says as much about that engine as about the operators behind it. Athar's own testing shows how wide the gap can be: on 25 November 2026 the same ARTEX rule matched 243 hosts on Censys and about 525 results on ZoomEye. The query matters as much as the engine: two days later, the broader ARTEX family query matched 1,879 hosts on Censys.

### Hunt.io and Athar

[Hunt.io](https://hunt.io) is a threat-hunting platform built around attacker infrastructure: C2 servers, phishing kits and open directories. Its SQL interface queries `ip.current`, a table that keeps one row per IP and nests under it every service the scanners saw on that IP during the chosen window. That layout matters for this hunt. A console on one port and a directory listing on another are two services under the same IP row, so a single query can ask for both.

[Athar](https://github.com/Athar-HQ/Athar) already ships Hunt.io conversions of its rules, graded by fidelity in the same way as the Censys conversions used in Part 1, and browsable in the [Athar query browser](https://athar-hq.github.io/Athar/). Hunt.io also flags ARTEX on its own: the platform's dashboard lists the framework under newly observed C2 infrastructure, which is a fair summary of what an AOF console is once it points at somebody else's network.

## Methodology

Collection was passive throughout. Every number and figure below comes from Hunt.io's stored scan data; none of the hosts, consoles or directories was visited for this part.

1. **Pull the rules.** We exported Athar's Hunt.io conversions for every rule whose name carries Athar's `aof_` prefix, and grouped them by framework. All of those rules are tagged `aof`, the agentic offensive framework tag, except the two AI-Infra-Guard rules, which Athar tags `security-tool`.
2. **Combine per framework.** Each rule went inside its own `same_port()` clause, and the clauses for one framework were joined with `OR`, so a host matching any of that framework's fingerprints counts once.
3. **Add the open-directory condition.** A second `same_port()` clause, joined with `AND`, asks for a service on the same IP whose page title is a directory listing. Because the two clauses are scoped separately, they can match different ports, which is exactly the co-location this series is about.
4. **Run and count.** Each of the 42 queries ran in Hunt.io SQL with the default 30-day window (scans after 15 November 2026). The count Hunt.io reports is unique IPs.

Every query in this report follows the same shape:

```sql
SELECT ip, service.port, html.head.title
FROM ip.current
WHERE (
        same_port(<Athar rule 1>)
     OR same_port(<Athar rule 2>)
      )
  AND same_port(
        html.head.title == 'Index of /'
     OR html.head.title == 'Directory listing for /'
      )
```

`Index of /` is the title Apache, nginx and most web servers give an autoindex page. `Directory listing for /` is the title of Python's `http.server`, the one-line web server operators start with `python3 -m http.server`. Hunt.io matches titles case-sensitively, so both spellings are listed in full.

We left out rules that could not carry their weight on Hunt.io. Five have no Hunt.io conversion in Athar (AIRecon, the ARTEX front-end file rule, the Decepticon sandbox rule, HexStrike AI and Pentest-AI). Three are graded as supersets that would sweep in unrelated hosts (the ARTEX AntiFox-title and Access Gateway rules, and T3MP3ST). Two are low-confidence (the ARTEX default-realm 401 rule and the VulnHunter body rule). That left four frameworks with nothing to run, AIRecon, HexStrike AI, Pentest-AI and T3MP3ST, and 42 that we could query.

Two checks back the counts. First, we took the first ten IPs from the ARTEX result and queried each one for a directory listing alone. All ten had one, on a different port from the console. Second, for the largest families we re-ran the query without the open-directory clause to get the size of the base it was drawn from.

Two limits shape how the numbers should be read. The 30-day window is wider than the Censys snapshot in Part 1, so an IP that hosted a console early in the month and a directory late in the month still counts, even if the two never ran together. And Hunt.io's SQL tables do not keep the page body of a directory listing, so the counts show where open directories sit; the deep dive turns to Hunt.io's AttackCapture copies to see what they hold.

## Findings

Twenty-four of the 42 frameworks returned at least one IP with a console and a directory listing side by side. The distribution is steep: ARTEX, CyberStrikeAI, PentAGI and Cairn account for 2,701 of the 2,800 matches, about 96 percent. Below them sit DeepAudit (33) and RedAmon (13), then a long tail of frameworks seen on one to eight IPs each, which at that size is closer to a list of individual operators than a measure of adoption.

| Framework | IPs with console and open directory | IPs with console (30 days) | Share |
| --- | --- | --- | --- |
| ARTEX | 1,688 | not measured | — |
| CyberStrikeAI | 640 | 3,208 | 20% |
| PentAGI | 302 | 1,353 | 22% |
| Cairn | 71 | not measured | — |
| DeepAudit | 33 | 308 | 11% |
| RedAmon | 13 | 92 | 14% |
| Xalgorix | 8 | not measured | — |
| Strix | 7 | not measured | — |
| Pojun | 5 | not measured | — |
| AI-Infra-Guard | 4 | not measured | — |
| AutoCVE | 4 | not measured | — |
| CyberStrike | 4 | not measured | — |
| AIDA | 3 | not measured | — |
| open-kritt | 3 | not measured | — |
| StrikeAgent AtkBrain-Flash | 3 | not measured | — |
| cyber-harness | 2 | not measured | — |
| Decepticon | 2 | not measured | — |
| sapper-v2 | 2 | not measured | — |
| AiScan-N | 1 | not measured | — |
| BugTraceAI-WEB | 1 | not measured | — |
| Mergen | 1 | not measured | — |
| Pentest Swarm AI | 1 | not measured | — |
| VulnClaw | 1 | not measured | — |
| VulnHunter | 1 | not measured | — |

*Table 1. AOF consoles sharing an IP with a directory listing on Hunt.io, 30 days to 15 December 2026. The base was measured for the larger families only; the ARTEX base query did not finish within Hunt.io's time limit.*

The share column is the more telling number. One in five IPs that ran a CyberStrikeAI or PentAGI console during the month also exposed a directory listing, and DeepAudit and RedAmon are not far behind. An exposed directory beside these consoles is a common working habit, not the occasional slip that the Censys snapshot suggested.

Eighteen frameworks returned nothing: AgenticPentest, ARTEX-CC, Chufeng Agent Core, Clearwing, Jiutouniao, Kestrel Agent, LuaN1aoAgent, Muteki, Nebula, NeuroSploit, NyxStrike, Pentest Copilot, PentestCode, PHALANX, RedCell, Vulnerator AI, WormXGPT and Z3r0. Most of these consoles are rarely exposed at all, so a zero says more about their footprint than about operator hygiene. Two of them, NyxStrike and RedCell, each had one co-located host on Censys (Part 1).

## Framework walkthrough

Each family below follows the format of Part 1: the result as Hunt.io shows it, what it says about the operators behind it, and the query that reproduces it. The figures show the console service for each IP; the directory listing sits on another port of the same IP.

**ARTEX** returned 1,688 IPs, the largest result in either part of this series and about 13 times the 130 hosts the same family rule returned on Censys on 16 December. The favicon pair that Part 1's first pass used accounts for 983 of them; the title, body and certificate clauses in Athar's family rule find the rest.

![ARTEX consoles co-located with directory listings in Hunt.io SQL results](/images/blog/lo-p2-figure-01.png)

*Figure 1. ARTEX consoles sharing an IP with a directory listing on Hunt.io: 1,688 IPs in 30 days.*

The console side of the result shows the whole family. The first page mixes ARTEX, AntiFox and Fox branding over the same Chinese title, 自主渗透测试控制台 (autonomous penetration testing console), alongside English-language builds, served on 443, 80, 5678 and the family's usual 8787. The directory side is more uniform. Turning the query around so that Hunt.io lists the directory service instead, and narrowing it to the console titles, gives 1,178 IPs running Python's `http.server` and only 55 running a conventional `Index of /` server. Those Python listeners sit on throwaway ports such as 8000, 8890, 9099, 18080 and 18099. This is the same workflow Part 1 caught in `fj.sh`: the operator starts a listener in a working folder, uses it to hand payloads to targets and to receive what they send back, and leaves it running. Across 1,178 IPs it reads as standard practice for the family rather than an individual mistake.

**Hunting query (Hunt.io SQL).** The query below reproduces this result over Hunt.io's default 30-day window. [Run it in Hunt.io ↗](https://portal.hunt.io/sql?sql=SELECT%20ip%2C%20service.port%2C%20html.head.title%20FROM%20ip.current%20WHERE%20%28same_port%28html.head.title%20LIKE%20%27%25%E8%87%AA%E4%B8%BB%E6%B8%97%E9%80%8F%E6%B5%8B%E8%AF%95%E6%8E%A7%E5%88%B6%E5%8F%B0%25%27%20OR%20html.head.title%20LIKE%20%27%25%EC%9E%90%EC%9C%A8%20%EC%B9%A8%ED%88%AC%20%ED%85%8C%EC%8A%A4%ED%8A%B8%20%EC%BD%98%EC%86%94%25%27%20OR%20html.head.title%20LIKE%20%27%25Autonomous%20Penetration%20Testing%20Console%25%27%20OR%20html.head.title%20LIKE%20%27%25Console%20de%20teste%20de%20penetra%C3%A7%C3%A3o%20aut%C3%B4nomo%25%27%20OR%20html.head.title%20LIKE%20%27%25%D0%9A%D0%BE%D0%BD%D1%81%D0%BE%D0%BB%D1%8C%20%D0%B0%D0%B2%D1%82%D0%BE%D0%BD%D0%BE%D0%BC%D0%BD%D0%BE%D0%B3%D0%BE%20%D0%BF%D0%B5%D0%BD%D1%82%D0%B5%D1%81%D1%82%D0%B0%25%27%20OR%20html.head.title%20LIKE%20%27%25%E8%87%AA%E5%BE%8B%E5%9E%8B%E3%83%9A%E3%83%8D%E3%83%88%E3%83%AC%E3%83%BC%E3%82%B7%E3%83%A7%E3%83%B3%E3%83%86%E3%82%B9%E3%83%88%E3%82%B3%E3%83%B3%E3%82%BD%E3%83%BC%E3%83%AB%25%27%20OR%20html.head.title%20%3D%3D%20%27ARTEX%20v2%20%C2%B7%20Agent%20Security%20Workbench%27%20OR%20html.head.title%20%3D%3D%20%27ARTEX%20-%20Autonomous%20security%20assessment%20console%27%20OR%20html.head.title%20%3D%3D%20%27ARTEX%20-%20%E8%87%AA%E5%BE%8B%E5%9E%8B%E3%83%9A%E3%83%8D%E3%83%88%E3%83%AC%E3%83%BC%E3%82%B7%E3%83%A7%E3%83%B3%E3%83%86%E3%82%B9%E3%83%88%E7%AE%A1%E7%90%86%E7%94%BB%E9%9D%A2%27%20OR%20html.head.title%20%3D%3D%20%27ARTEX%20-%20B%E1%BA%A3ng%20%C4%91i%E1%BB%81u%20khi%E1%BB%83n%20ki%E1%BB%83m%20th%E1%BB%AD%20x%C3%A2m%20nh%E1%BA%ADp%20t%E1%BB%B1%20%C4%91%E1%BB%99ng%27%29%20OR%20same_port%28favicon.hash.mmh3%20%3D%3D%20-1356779733%29%20OR%20same_port%28favicon.hash.sha256%20%3D%3D%20%2768e261808e123d7f33675acac8ca66132fcbc4e4c70a11c5b76487736b221c68%27%29%20OR%20same_port%28%28favicon.hash.mmh3%20%3D%3D%20-576220750%20OR%20favicon.hash.mmh3%20%3D%3D%20-1898746557%29%20AND%20NOT%20%28html.head.title%20LIKE%20%27ScopeWeaver%25%27%29%29%20OR%20same_port%28html.body.content%20LIKE%20%27%25LLM%20%E9%A9%B1%E5%8A%A8%E7%9A%84%E8%87%AA%E4%B8%BB%E6%B8%97%E9%80%8F%E6%B5%8B%E8%AF%95%E7%B3%BB%E7%BB%9F%E6%8E%A7%E5%88%B6%E5%8F%B0%25%27%29%20OR%20same_port%28html.head.title%20%3D%3D%20%27artex%27%20AND%20html.body.content%20LIKE%20%27%25url%3D%2Ffunction%2Ftasks%2F%25%27%29%20OR%20same_port%28html.body.content%20LIKE%20%27%25%2F_next%2Fstatic%2Fchunks%2F4384baud_6ozc.css%25%27%20OR%20html.body.content%20LIKE%20%27%25%2F_next%2Fstatic%2Fchunks%2F33cj8z03rhzhn.css%25%27%20OR%20html.body.content%20LIKE%20%27%25%2F_next%2Fstatic%2Fchunks%2F21_ph5otuqxv2.css%25%27%20OR%20html.body.content%20LIKE%20%27%25%2F_next%2Fstatic%2Fchunks%2F3ij6fl1kqv7_b.css%25%27%20OR%20html.body.content%20LIKE%20%27%25%2F_next%2Fstatic%2Fcss%2Feba9231147484ecf.css%25%27%20OR%20html.body.content%20LIKE%20%27%25%2F_next%2Fstatic%2Fchunks%2F2ks5kxw4iystr.css%25%27%20OR%20html.body.content%20LIKE%20%27%25%2F_next%2Fstatic%2Fchunks%2F2qc_y9g_-62l-.css%25%27%20OR%20html.body.content%20LIKE%20%27%25%2F_next%2Fstatic%2Fchunks%2F0ssdcatqoq6i-.css%25%27%20OR%20html.body.content%20LIKE%20%27%25%2F_next%2Fstatic%2Fchunks%2F3em9qoz6fv46y.css%25%27%20OR%20html.body.content%20LIKE%20%27%25%2F_next%2Fstatic%2Fchunks%2F1w2j12qeluzit.css%25%27%20OR%20html.body.content%20LIKE%20%27%25%2F_next%2Fstatic%2Fchunks%2F3hq2fsi98ozj1.css%25%27%29%20OR%20same_port%28http.headers.bytes.content%20LIKE%20%27%25Basic%20realm%3D%22ARTEX%22%2C%20charset%3D%22UTF-8%22%25%27%29%20OR%20same_port%28html.head.title%20LIKE%20%27%25%E8%BF%90%E7%BB%B4%E6%8E%A7%E5%88%B6%E5%8F%B0%25%27%20AND%20html.body.content%20LIKE%20%27%25LLM%20%E9%A9%B1%E5%8A%A8%E7%9A%84%E8%87%AA%E4%B8%BB%E6%B8%97%E9%80%8F%E6%B5%8B%E8%AF%95%E7%B3%BB%E7%BB%9F%E6%8E%A7%E5%88%B6%E5%8F%B0%25%27%20AND%20html.head.title%20LIKE%20%27OPX%25%27%29%20OR%20same_port%28tls.cert.hash.sha256%20%3D%3D%20%27c7a884afcd7f91408921890d9617bef6bfac3dae992bc25bb9c48c0395a60842%27%29%29%20AND%20same_port%28html.head.title%20%3D%3D%20%27Index%20of%20%2F%27%20OR%20html.head.title%20%3D%3D%20%27Directory%20listing%20for%20%2F%27%29&run=true&page=0&size=25&tf=30&tab=results)

```sql
SELECT ip, service.port, html.head.title
FROM ip.current
WHERE (
        same_port(html.head.title LIKE '%自主渗透测试控制台%' OR html.head.title LIKE '%자율 침투 테스트 콘솔%' OR html.head.title LIKE '%Autonomous Penetration Testing Console%' OR html.head.title LIKE '%Console de teste de penetração autônomo%' OR html.head.title LIKE '%Консоль автономного пентеста%' OR html.head.title LIKE '%自律型ペネトレーションテストコンソール%' OR html.head.title == 'ARTEX v2 · Agent Security Workbench' OR html.head.title == 'ARTEX - Autonomous security assessment console' OR html.head.title == 'ARTEX - 自律型ペネトレーションテスト管理画面' OR html.head.title == 'ARTEX - Bảng điều khiển kiểm thử xâm nhập tự động')
     OR same_port(favicon.hash.mmh3 == -1356779733)
     OR same_port(favicon.hash.sha256 == '68e261808e123d7f33675acac8ca66132fcbc4e4c70a11c5b76487736b221c68')
     OR same_port((favicon.hash.mmh3 == -576220750 OR favicon.hash.mmh3 == -1898746557) AND NOT (html.head.title LIKE 'ScopeWeaver%'))
     OR same_port(html.body.content LIKE '%LLM 驱动的自主渗透测试系统控制台%')
     OR same_port(html.head.title == 'artex' AND html.body.content LIKE '%url=/function/tasks/%')
     OR same_port(html.body.content LIKE '%/_next/static/chunks/4384baud_6ozc.css%' OR html.body.content LIKE '%/_next/static/chunks/33cj8z03rhzhn.css%' OR html.body.content LIKE '%/_next/static/chunks/21_ph5otuqxv2.css%' OR html.body.content LIKE '%/_next/static/chunks/3ij6fl1kqv7_b.css%' OR html.body.content LIKE '%/_next/static/css/eba9231147484ecf.css%' OR html.body.content LIKE '%/_next/static/chunks/2ks5kxw4iystr.css%' OR html.body.content LIKE '%/_next/static/chunks/2qc_y9g_-62l-.css%' OR html.body.content LIKE '%/_next/static/chunks/0ssdcatqoq6i-.css%' OR html.body.content LIKE '%/_next/static/chunks/3em9qoz6fv46y.css%' OR html.body.content LIKE '%/_next/static/chunks/1w2j12qeluzit.css%' OR html.body.content LIKE '%/_next/static/chunks/3hq2fsi98ozj1.css%')
     OR same_port(http.headers.bytes.content LIKE '%Basic realm="ARTEX", charset="UTF-8"%')
     OR same_port(html.head.title LIKE '%运维控制台%' AND html.body.content LIKE '%LLM 驱动的自主渗透测试系统控制台%' AND html.head.title LIKE 'OPX%')
     OR same_port(tls.cert.hash.sha256 == 'c7a884afcd7f91408921890d9617bef6bfac3dae992bc25bb9c48c0395a60842')
      )
  AND same_port(
        html.head.title == 'Index of /'
     OR html.head.title == 'Directory listing for /'
      )
```

**CyberStrikeAI** returned 640 IPs, out of 3,208 that ran its console during the month. The same rules found 25 on Censys (Part 1).

![CyberStrikeAI consoles co-located with directory listings in Hunt.io SQL results](/images/blog/lo-p2-figure-02.png)

*Figure 2. CyberStrikeAI consoles sharing an IP with a directory listing on Hunt.io: 640 IPs in 30 days.*

The consoles cluster on 8080, with a minority on other ports such as 8082 and 8168. At a 20 percent co-location rate CyberStrikeAI is now the second-largest source of exposed operator directories after ARTEX. That matters because of what Part 1 found inside these directories: what appears from the file names to be a full platform backup and database dump, mirrored on four separate hosts. Six hundred and forty IPs give that kind of leak far more places to recur.

**Hunting query (Hunt.io SQL).** The query below reproduces this result over Hunt.io's default 30-day window. [Run it in Hunt.io ↗](https://portal.hunt.io/sql?sql=SELECT%20ip%2C%20service.port%2C%20html.head.title%20FROM%20ip.current%20WHERE%20%28same_port%28tls.cert.subject.common_name%20%3D%3D%20%27CyberStrikeAI%27%29%20OR%20same_port%28favicon.hash.mmh3%20%3D%3D%20-1349384020%20OR%20favicon.hash.mmh3%20%3D%3D%20-1938875522%29%20OR%20same_port%28favicon.hash.sha256%20%3D%3D%20%27483ddc84a99698971d21d4ac6eb6057fbedb575ab12d7cff51434b305665d4b7%27%20OR%20favicon.hash.sha256%20%3D%3D%20%276c57ce6b9753d33cbbf5909f649acc69255c3871c389ff659b8bb2ab9f95f9aa%27%29%20OR%20same_port%28html.body.content%20LIKE%20%27%25CyberStrike%3C%2Fspan%3E%3Cspan%20class%3D%22brand-wordmark__ai%22%3EAI%25%27%29%20OR%20same_port%28html.head.title%20%3D%3D%20%27CyberStrikeAI%27%20OR%20html.head.title%20%3D%3D%20%27CyberStrikeAI%20-%20%E8%87%AA%E4%B8%BB%E6%B8%97%E9%80%8F%E6%B5%8B%E8%AF%95%E5%B9%B3%E5%8F%B0%27%29%29%20AND%20same_port%28html.head.title%20%3D%3D%20%27Index%20of%20%2F%27%20OR%20html.head.title%20%3D%3D%20%27Directory%20listing%20for%20%2F%27%29&run=true&page=0&size=25&tf=30&tab=results)

```sql
SELECT ip, service.port, html.head.title
FROM ip.current
WHERE (
        same_port(tls.cert.subject.common_name == 'CyberStrikeAI')
     OR same_port(favicon.hash.mmh3 == -1349384020 OR favicon.hash.mmh3 == -1938875522)
     OR same_port(favicon.hash.sha256 == '483ddc84a99698971d21d4ac6eb6057fbedb575ab12d7cff51434b305665d4b7' OR favicon.hash.sha256 == '6c57ce6b9753d33cbbf5909f649acc69255c3871c389ff659b8bb2ab9f95f9aa')
     OR same_port(html.body.content LIKE '%CyberStrike</span><span class="brand-wordmark__ai">AI%')
     OR same_port(html.head.title == 'CyberStrikeAI' OR html.head.title == 'CyberStrikeAI - 自主渗透测试平台')
      )
  AND same_port(
        html.head.title == 'Index of /'
     OR html.head.title == 'Directory listing for /'
      )
```

**PentAGI** returned 302 IPs, out of 1,353 consoles, against seven on Censys with the same rules.

![PentAGI consoles co-located with directory listings in Hunt.io SQL results](/images/blog/lo-p2-figure-03.png)

*Figure 3. PentAGI consoles sharing an IP with a directory listing on Hunt.io: 302 IPs in 30 days.*

Almost every console in the result answers on 8443, PentAGI's default HTTPS port, under the stock `PentAGI` title. That uniformity points to deployments left as the installer set them up, which fits the 22 percent co-location rate: operators who do not change the defaults on the console are unlikely to lock down the scratch web server next to it. Part of the rule rests on PentAGI's own certificate authority and its `pentagi.local` certificate name, which unrelated services are unlikely to carry, so the result holds little noise.

**Hunting query (Hunt.io SQL).** The query below reproduces this result over Hunt.io's default 30-day window. [Run it in Hunt.io ↗](https://portal.hunt.io/sql?sql=SELECT%20ip%2C%20service.port%2C%20html.head.title%20FROM%20ip.current%20WHERE%20%28same_port%28tls.cert.issuer.common_name%20%3D%3D%20%27PentAGI%20CA%27%29%20OR%20same_port%28tls.cert.dns_names%20%3D%3D%20%27pentagi.local%27%29%20OR%20same_port%28favicon.hash.mmh3%20%3D%3D%201567951828%20OR%20favicon.hash.mmh3%20%3D%3D%20535491455%20OR%20favicon.hash.mmh3%20%3D%3D%20-1596753120%29%20OR%20same_port%28favicon.hash.sha256%20%3D%3D%20%272a620e3c5f7b49dfc6f5278352607f7931f8c38ef9d4689908af65538dd95366%27%20OR%20favicon.hash.sha256%20%3D%3D%20%27c3667d36ed782d868a693a16530bd91df49417b6ece9ab63f57a1cacdeebc773%27%20OR%20favicon.hash.sha256%20%3D%3D%20%27ec0eb56172d3c3fd926c7cee40c36624aee63369f3fab227408b5575756232bb%27%29%20OR%20same_port%28html.body.content%20LIKE%20%27%25%2Ffavicon%2Ffavicon-96x96.png%25%27%20AND%20html.body.content%20LIKE%20%27%25%2Ffavicon%2Fsite.webmanifest%25%27%20AND%20html.body.content%20LIKE%20%27%25%2Ffonts%2Finter-regular.woff2%25%27%20AND%20html.head.title%20%3D%3D%20%27PentAGI%27%29%29%20AND%20same_port%28html.head.title%20%3D%3D%20%27Index%20of%20%2F%27%20OR%20html.head.title%20%3D%3D%20%27Directory%20listing%20for%20%2F%27%29&run=true&page=0&size=25&tf=30&tab=results)

```sql
SELECT ip, service.port, html.head.title
FROM ip.current
WHERE (
        same_port(tls.cert.issuer.common_name == 'PentAGI CA')
     OR same_port(tls.cert.dns_names == 'pentagi.local')
     OR same_port(favicon.hash.mmh3 == 1567951828 OR favicon.hash.mmh3 == 535491455 OR favicon.hash.mmh3 == -1596753120)
     OR same_port(favicon.hash.sha256 == '2a620e3c5f7b49dfc6f5278352607f7931f8c38ef9d4689908af65538dd95366' OR favicon.hash.sha256 == 'c3667d36ed782d868a693a16530bd91df49417b6ece9ab63f57a1cacdeebc773' OR favicon.hash.sha256 == 'ec0eb56172d3c3fd926c7cee40c36624aee63369f3fab227408b5575756232bb')
     OR same_port(html.body.content LIKE '%/favicon/favicon-96x96.png%' AND html.body.content LIKE '%/favicon/site.webmanifest%' AND html.body.content LIKE '%/fonts/inter-regular.woff2%' AND html.head.title == 'PentAGI')
      )
  AND same_port(
        html.head.title == 'Index of /'
     OR html.head.title == 'Directory listing for /'
      )
```

**Cairn** returned 71 IPs, against four on Censys.

![Cairn consoles co-located with directory listings in Hunt.io SQL results](/images/blog/lo-p2-figure-04.png)

*Figure 4. Cairn consoles sharing an IP with a directory listing on Hunt.io: 71 IPs in 30 days.*

The consoles run on port 8000 under the `Cairn` title. A few rows in the full result carry no page title at all and were matched through the certificate or favicon clauses, so those IPs deserve a second look before they are counted as Cairn. Even allowing for that, the jump from three hosts to several dozen is the clearest case in this report of how much a month-long window and broader rules add for a small family whose hosts come and go quickly.

**Hunting query (Hunt.io SQL).** The query below reproduces this result over Hunt.io's default 30-day window. [Run it in Hunt.io ↗](https://portal.hunt.io/sql?sql=SELECT%20ip%2C%20service.port%2C%20html.head.title%20FROM%20ip.current%20WHERE%20%28same_port%28html.body.content%20LIKE%20%27%25x-data%3D%22cairnApp%28%29%22%25%27%29%20OR%20same_port%28tls.cert.subject.common_name%20LIKE%20%27%25Cairn%20auto-generated%20TLS%20certificate%25%27%29%20OR%20same_port%28tls.cert.subject.organization%20%3D%3D%20%27Cairn%20Platform%27%29%20OR%20same_port%28html.body.content%20LIKE%20%27%25%2Fstatic%2Ffavicon.svg%25%27%20AND%20html.body.content%20LIKE%20%27%25%2Fstatic%2Fvendor%2Fcytoscape-klay.js%25%27%20AND%20html.head.title%20%3D%3D%20%27Cairn%27%29%20OR%20same_port%28favicon.hash.mmh3%20%3D%3D%20762324858%29%20OR%20same_port%28html.head.title%20%3D%3D%20%27%E8%A1%8D%E8%BF%B9%20%C2%B7%20%E8%87%AA%E4%B8%BB%E6%8E%A2%E7%B4%A2%E5%B7%A5%E4%BD%9C%E5%8F%B0%27%20OR%20html.head.title%20%3D%3D%20%27%E8%A1%8D%E8%BF%B9%20%C2%B7%20%E6%84%8F%E5%9B%BE%E9%A9%B1%E5%8A%A8%E6%8E%A8%E7%90%86%E5%B7%A5%E4%BD%9C%E5%8F%B0%27%29%29%20AND%20same_port%28html.head.title%20%3D%3D%20%27Index%20of%20%2F%27%20OR%20html.head.title%20%3D%3D%20%27Directory%20listing%20for%20%2F%27%29&run=true&page=0&size=25&tf=30&tab=results)

```sql
SELECT ip, service.port, html.head.title
FROM ip.current
WHERE (
        same_port(html.body.content LIKE '%x-data="cairnApp()"%')
     OR same_port(tls.cert.subject.common_name LIKE '%Cairn auto-generated TLS certificate%')
     OR same_port(tls.cert.subject.organization == 'Cairn Platform')
     OR same_port(html.body.content LIKE '%/static/favicon.svg%' AND html.body.content LIKE '%/static/vendor/cytoscape-klay.js%' AND html.head.title == 'Cairn')
     OR same_port(favicon.hash.mmh3 == 762324858)
     OR same_port(html.head.title == '衍迹 · 自主探索工作台' OR html.head.title == '衍迹 · 意图驱动推理工作台')
      )
  AND same_port(
        html.head.title == 'Index of /'
     OR html.head.title == 'Directory listing for /'
      )
```

**DeepAudit** returned 33 IPs, out of 308 consoles.

![DeepAudit consoles co-located with directory listings in Hunt.io SQL results](/images/blog/lo-p2-figure-05.png)

*Figure 5. DeepAudit consoles sharing an IP with a directory listing on Hunt.io: 33 IPs in 30 days.*

DeepAudit is an AI code-auditing platform rather than an attack console, and it sits under Athar's AOF tag because it automates vulnerability discovery. Its consoles answer on 3000, 3001 and 8443. A directory listing next to a code auditor carries a different risk from the ones above: what is most likely to leak is the source code under review and the findings against it, which may belong to someone other than the operator.

**Hunting query (Hunt.io SQL).** The query below reproduces this result over Hunt.io's default 30-day window. [Run it in Hunt.io ↗](https://portal.hunt.io/sql?sql=SELECT%20ip%2C%20service.port%2C%20html.head.title%20FROM%20ip.current%20WHERE%20%28same_port%28favicon.hash.mmh3%20%3D%3D%20-757437337%29%20OR%20same_port%28favicon.hash.sha256%20%3D%3D%20%2763e81620181b1795051f40ef1c8bcd8e5e3f4df5fb1e22d60a31e251e352ad29%27%29%20OR%20same_port%28html.head.title%20%3D%3D%20%27DeepAudit%27%29%29%20AND%20same_port%28html.head.title%20%3D%3D%20%27Index%20of%20%2F%27%20OR%20html.head.title%20%3D%3D%20%27Directory%20listing%20for%20%2F%27%29&run=true&page=0&size=25&tf=30&tab=results)

```sql
SELECT ip, service.port, html.head.title
FROM ip.current
WHERE (
        same_port(favicon.hash.mmh3 == -757437337)
     OR same_port(favicon.hash.sha256 == '63e81620181b1795051f40ef1c8bcd8e5e3f4df5fb1e22d60a31e251e352ad29')
     OR same_port(html.head.title == 'DeepAudit')
      )
  AND same_port(
        html.head.title == 'Index of /'
     OR html.head.title == 'Directory listing for /'
      )
```

**RedAmon** returned 13 IPs, out of 92 consoles.

![RedAmon consoles co-located with directory listings in Hunt.io SQL results](/images/blog/lo-p2-figure-06.png)

*Figure 6. RedAmon consoles sharing an IP with a directory listing on Hunt.io: 13 IPs in 30 days.*

RedAmon is small, but its co-location rate of 14 percent is in line with the larger families. The consoles answer mostly on 3000, with at least one on 3300. At this size each IP most likely stands for one operator, which makes RedAmon a practical family to follow host by host rather than in aggregate.

**Hunting query (Hunt.io SQL).** The query below reproduces this result over Hunt.io's default 30-day window. [Run it in Hunt.io ↗](https://portal.hunt.io/sql?sql=SELECT%20ip%2C%20service.port%2C%20html.head.title%20FROM%20ip.current%20WHERE%20%28same_port%28favicon.hash.mmh3%20%3D%3D%20964522141%20OR%20favicon.hash.mmh3%20%3D%3D%20-1953467025%29%20OR%20same_port%28favicon.hash.sha256%20%3D%3D%20%2794309d127e1669150c5fd002b4dfd5c7168ee654d4022f6ecb8ad376d92e8ac5%27%20OR%20favicon.hash.sha256%20%3D%3D%20%27ee50a0eb4fc75bda9e004889c2d3c43b0b4c15178aeea66e2eda52e338674201%27%29%20OR%20same_port%28html.head.title%20%3D%3D%20%27RedAmon%27%29%29%20AND%20same_port%28html.head.title%20%3D%3D%20%27Index%20of%20%2F%27%20OR%20html.head.title%20%3D%3D%20%27Directory%20listing%20for%20%2F%27%29&run=true&page=0&size=25&tf=30&tab=results)

```sql
SELECT ip, service.port, html.head.title
FROM ip.current
WHERE (
        same_port(favicon.hash.mmh3 == 964522141 OR favicon.hash.mmh3 == -1953467025)
     OR same_port(favicon.hash.sha256 == '94309d127e1669150c5fd002b4dfd5c7168ee654d4022f6ecb8ad376d92e8ac5' OR favicon.hash.sha256 == 'ee50a0eb4fc75bda9e004889c2d3c43b0b4c15178aeea66e2eda52e338674201')
     OR same_port(html.head.title == 'RedAmon')
      )
  AND same_port(
        html.head.title == 'Index of /'
     OR html.head.title == 'Directory listing for /'
      )
```

**Pojun** is one of the two families Part 1's favicon pass left out. It returned five IPs here, and three on Censys with the same rule.

![Pojun consoles co-located with directory listings in Hunt.io SQL results](/images/blog/lo-p2-figure-07.png)

*Figure 7. Pojun consoles sharing an IP with a directory listing on Hunt.io: five IPs in 30 days.*

Pojun hides well from casual hunting: its page title is the generic `Console`, and the reliable marker is a `pojun-build` meta tag in the page body, which is what Athar's rule matches. Three of the five consoles answer on 8787, the port ARTEX and AntiFox consoles use, and the other two on 9000 and 11004. A shared port is weak evidence of shared tooling, but it is enough to hunt Pojun alongside the ARTEX family. Nebula, the other family Part 1 left out, returned no co-located IPs on Hunt.io.

**Hunting query (Hunt.io SQL).** The query below reproduces this result over Hunt.io's default 30-day window. [Run it in Hunt.io ↗](https://portal.hunt.io/sql?sql=SELECT%20ip%2C%20service.port%2C%20html.head.title%20FROM%20ip.current%20WHERE%20%28same_port%28html.body.content%20LIKE%20%27%25%3Cmeta%20name%3D%22pojun-build%22%25%27%29%29%20AND%20same_port%28html.head.title%20%3D%3D%20%27Index%20of%20%2F%27%20OR%20html.head.title%20%3D%3D%20%27Directory%20listing%20for%20%2F%27%29&run=true&page=0&size=25&tf=30&tab=results)

```sql
SELECT ip, service.port, html.head.title
FROM ip.current
WHERE same_port(html.body.content LIKE '%<meta name="pojun-build"%')
  AND same_port(
        html.head.title == 'Index of /'
     OR html.head.title == 'Directory listing for /'
      )
```

## Deep dive: inside the open directories

Hunt.io's SQL tables do not keep the body of a directory listing, but its AttackCapture module does. AttackCapture crawls open directories that look malicious, keeps a copy of the listing and of the files inside it, and adds a hash, a secret scan and a short machine summary for each file. Everything below comes from those stored copies, so no operator host was contacted for this part. We read operator tooling and documentation only. Files that by name hold tokens, keys or credentials were left closed, and victim names are withheld.

In the figures that follow, the yellow highlights with red outlines are ours. They mark the files discussed in the text.

![AttackCapture overview with ARTEX and CyberStrikeAI among scanned C2 families](/images/blog/lo-p2-figure-08.png)

*Figure 8. AttackCapture over the 30 days to 15 December 2026: 25,300 malicious open directories tracked, with ARTEX the most common scanned C2 family and CyberStrikeAI fourth.*

The AttackCapture overview puts the SQL results in context. Over the month Hunt.io tracked about 25,300 malicious open directories, peaking at 2,321 on 3 December. Among the C2 families it scans for, ARTEX is first with 2,744 directories, ahead of Vshell (643), Mitmproxy (531) and CyberStrikeAI (520), and well ahead of Sliver (336). An AI pentest console now outranks Sliver as the C2 family most often found sitting on an open directory.

![AttackCapture listing filtered to ARTEX](/images/blog/lo-p2-figure-09.png)

*Figure 9. The ARTEX-tagged directories in AttackCapture, newest first: 2,743 listings in 30 days, one of them holding 536 MB.*

The listing shows two operating styles. Most ARTEX directories are tiny, two or three files and a few kilobytes, which is the single-payload staging server Part 1 found serving `fj.sh`. A few are enormous. One host on a Hong Kong provider ran six separate listings at once, on ports 9113, 9139, 9171, 9177, 9183 and 28060, which fits an agent that starts a fresh listener for each task. The largest entry, on port 18080 of a Los Angeles VPS, is the subject of the next section.

### ARTEX: an operator's workshop, source code included

The largest ARTEX directory is not a staging server. It is the working folder of someone who runs a modified ARTEX and drives it remotely, published in full on port 18080 of a VPS on Zillion Network (AS54801) in Los Angeles. AttackCapture captured it at 19:29 UTC on 15 December 2026, and several files inside had been modified the same day.

![ARTEX workshop in the AttackCapture file manager](/images/blog/lo-p2-figure-10.png)

*Figure 10. The ARTEX workshop in AttackCapture: 1,555 downloaded files in 202 folders, 536 MB, with the ARTEX source tree, NetExec and a 310 MB tool cache at the top.*

AttackCapture indexed 2,339 files in this directory and downloaded 1,555 of them. Its file manager shows only downloaded files by default, while the count in the listing view (2,650) and the item counts on each folder also include entries it did not download. The names fall into clear groups:

| Activity | Example file and folder names |
| --- | --- |
| ARTEX source and build | `artex_src/ARTEX-laowei-ours/`, `src.zip`, `go.tgz`, `node.tar.xz`, `fix_manifest.py` |
| Exports from the operator's own ARTEX | `d_tasks.json`, `d_skills.json` (1.83 MB), `d_llm.json`, `d_conv.json`, `d_act.json` |
| Remote control of a second ARTEX console | `rk_secptx.py`, `rk_newtask.py` to `rk_newtask6.py`, `rk_steer24.py`, `rk_tasks.json`, `rk_kb_dump_raw.json` |
| Knowledge packs for the agent | `kb_rce.json`, `kb_ssrf.json`, `kb_redis.json`, `kb_sql`, `kb_serve.sh` |
| Target discovery | `fofa_p1.py`, `fofa_p2.py`, `top100_ports.txt`, `sub_sd.txt` (a SecLists wordlist) |
| Arsenal | `NetExec/`, `inst_nxc.sh`, `tools_dl/`, `gettools.py` to `gettools3.py`, `shell_tools.txt`, `used_tools.txt` |
| Telegram control | `tg_daemon.pid`, `tg_file_<id>_…_doc_…` (54.9 MB), `thinking_<id>.md` (270 KB) |
| Sessions and keys (not opened) | `artex_tok`, `jwt.txt`, `rk_token.txt`, `.tok2`, `.tok3`, `licensing/priv.key` |

![ARTEX instance exports and FOFA scripts highlighted](/images/blog/lo-p2-figure-11.png)

*Figure 11. Exports from the operator's own ARTEX instance (tasks, skills, LLM profile) beside the FOFA scripts.*

The `d_` files are dumps of the operator's own ARTEX instance: its task list, its conversation and activity history, its LLM profile and, at 1.83 MB, its skill library. The FOFA scripts beside them show how that instance finds targets.

![fofa_p1.py preview in AttackCapture](/images/blog/lo-p2-figure-12.png)

*Figure 12. fofa\_p1.py, a FOFA search wrapped as an MCP tool for the ARTEX agent.*

`fofa_p1.py` is a small MCP server that wraps the FOFA search API as a tool called `fofa_search`. Its header, in Chinese, describes it as ARTEX's built-in asset-mapping MCP, called by the agent through `SearchExtraTools` and `ExecuteExtraTool`. The example queries in its tool description point the agent at Chinese admin panels (`title="后台管理"`) and exposed Redis on 6379, and every request it makes carries the User-Agent `artex-fofa-mcp/1.0.0`, which is a clean network indicator for anyone who can see traffic to FOFA. The point is less the code than the design: target discovery is no longer a step the operator does by hand, it is a tool the model calls when it decides it needs more targets.

![rk_ scripts highlighted in the ARTEX workshop](/images/blog/lo-p2-figure-13.png)

*Figure 13. The rk\_ scripts: an API client, task launchers and knowledge-base dumps aimed at a second ARTEX console.*

At the centre of that toolkit is one short, readable client script.

![rk_secptx.py preview in AttackCapture](/images/blog/lo-p2-figure-14.png)

*Figure 14. rk\_secptx.py, a client for the ARTEX API on a second host's port 8787 (the hardcoded password further down is withheld).*

The `rk_` files are a toolkit for a different ARTEX console, on port 8787 of another host. `rk_secptx.py` logs in to its API as the user `artex` with a password written into the script, stores the bearer token in `/tmp/rk_token.txt`, and can create tasks named `KB-PROBE` with a goal, an LLM profile, a worker count and an exploration mode, then tail each task's event timeline. Around it sit scripts that dump that console's knowledge base and skills (`rk_kb_dump_raw.json`, `rk__api_skills.json`) and import them locally (`rk_import_local.py`). Our reading, at **moderate confidence**, is that the operator is harvesting the knowledge base of another, probably better-equipped ARTEX deployment to feed their own copy. Either way, the script documents the ARTEX task API in enough detail to write detections against it.

![Telegram daemon and reasoning log highlighted](/images/blog/lo-p2-figure-15.png)

*Figure 15. The Telegram daemon, a 54.9 MB file received through Telegram and a 270 KB reasoning log keyed to the same Telegram ID (redacted).*

The Telegram files close the loop. `tg_file_<id>_1797283619_doc_…` follows the naming of a document received by a Telegram bot, and its timestamp decodes to 21:26 UTC on 14 December 2026. It is 54.9 MB, exactly the size of `src.zip` inside `artex_src/`, so the ARTEX source most likely reached this host as a file sent to a Telegram bot. `thinking_<id>.md`, keyed to the same Telegram ID, is a 270 KB reasoning log. Together with `tg_daemon.pid` they describe an operator who talks to their agent through Telegram and lets it work unattended on the VPS.

### Inside the ARTEX fork

`artex_src/` holds a complete development tree called `ARTEX-laowei-ours`, 1,728 indexed items, not all of them downloaded, covering a Go back end, Next.js front end and PostgreSQL schema, with its build scripts, Dockerfiles, installers and marketing posters.

Much of it is not private code. The folder holds a derivative of the public fork [panda0x123/artex-ymh](https://github.com/panda0x123/artex-ymh), published on GitHub in September 2026: the two files we compared, `README-FORK.md` and `honeydetect/signatures.json`, are byte-identical to the public versions. What is specific to this copy is what the public repository lacks, including the `c2/`, `desktop/`, `goaltext/`, `kb/`, `launcher/`, `licensing/`, `mcpx/`, `migration/`, `notify/`, `poster-out/` and `redteam/` folders, compared against the public repository's latest commit of 20 September 2026. We have not established who wrote those additions.

![ARTEX-laowei-ours source tree](/images/blog/lo-p2-figure-16.png)

*Figure 16. The ARTEX-laowei-ours source tree, with the C2, guard, honeypot-detection, intercept, licensing, LLM-pool and MCP packages highlighted.*

The package names alone sketch the product: `agent/` and `llmpool/` for the model side, `c2/`, `tunnel/`, `session/` and `stage/` for post-exploitation, `guard/` and `intercept/` for scope control, `honeydetect/` for honeypot detection, `mcpx/` and `mcphttp/` for tool integration, and `licensing/`, `packaging/` and `selfupdate/` for shipping it as a product. The `licensing/` folder holds `priv.key` and `pub.key`. We did not open them, but a licence-signing private key in a public folder would let anyone mint licences for this build.

![Design documents at the root of the ARTEX fork](/images/blog/lo-p2-figure-17.png)

*Figure 17. Design documents at the root of the source tree: the 0.4.12 changelog, the honeypot-detection and intranet-pivot designs, and the Windows arsenal installer.*

The root of the tree is as revealing as its packages. Beside the usual changelog and README sit design documents for honeypot detection, intranet pivoting and attack-chain integration, a PowerShell script that installs an "arsenal" of tools on Windows, Windows launchers named in Chinese (启动ARTEX.bat, "start ARTEX"), a deployment guide, and an exported attack-chain preview for task 648. The changelog and the three design documents also exist in the public fork.

![README-FORK.md disguise gate section](/images/blog/lo-p2-figure-18.png)

*Figure 18. README-FORK.md, section 3, "Security and anti-mapping": the disguise gate that serves a byte-identical nginx welcome page to anyone without the signed cookie.*

`README-FORK.md` is the public fork's own description of itself. Written in Chinese for the upstream author to review, it names its base as the original ARTEX project, `Autumn-27/ARTEX`, licensed under AGPL-3.0 and no longer available on GitHub, and states its goal plainly: to turn ARTEX from an internet-facing automated exploration platform into a full chain of external breach, foothold and internal depth. The additions it lists include:

- **Post-exploitation.** A session manager for encrypted PHP and JSP one-line web shells, reverse shells through penelope, passive reconnaissance from the foothold, and multi-hop tunnels that pick suo5 or chisel automatically and reroute the agent's traffic through them.
- **A credential store** that treats captured credentials as first-class objects with provenance and reuse.
- **A pinned arsenal** of 17 external tools, among them fscan, impacket, NetExec, mimikatz, pypykatz, LaZagne, ligolo, PEASS, penelope, suo5 and chisel.
- **A disguise gate.** Any request without a valid gate cookie, whether for the web app, the API, the event stream or an error page, gets the same byte-for-byte nginx default welcome page. Entry is through a random path, sessions carry an HMAC-signed cookie, and each IP is rate-limited. The README says outright that this is to defeat FOFA and Shodan fingerprinting.

The disguise gate matters most to hunters. A gated console answers with the nginx welcome page instead of its own title or favicon, so title- and favicon-based rules, Athar's included, will not see it. The operator's own folder contains three 615-byte files that Hunt.io tags as the nginx default page (`gg.html`, `x.html`, `lg.json`), which look like checks that the gate was working. Detection will have to move to what the gate cannot hide: an nginx welcome page on a non-standard port such as 8787, sitting next to a Python directory listing on the same IP, is a far stronger signal than either one alone.

![honeypot signature file preview](/images/blog/lo-p2-figure-19.png)

*Figure 19. honeydetect/signatures.json: default banners and certificates for Cowrie, OpenCanary, Kippo, Glastopf, HFish and Dionaea, each with a cited source.*

The fork also checks whether its targets are honeypots. `honeydetect/signatures.json` matches the default SSH, FTP, HTTP and MySQL banners and TLS certificates of six open-source honeypots, and each entry cites its source, from the Cowrie and OpenCanary default configs to academic measurement papers and a 360 Quake survey of honeypot fingerprints. According to the README, a match raises the asset's honeypot score. A single signal only reduces interaction, and it takes two to block a direction; the planner is told not to deliver payloads to, brute-force or exploit a suspected honeypot. The same section describes defences against traps built to catch AI agents: injected instructions in target content, tarpits, and attempts to make the agent reveal itself. For defenders the lesson is direct: a honeypot left on its default banner can be recognised by this agent and may see little of what it does, so deception aimed at AOFs needs custom fingerprints.

### CyberStrikeAI: an engagement against one company

The CyberStrikeAI directories in AttackCapture are smaller, but one shows the platform aimed at a single named target. It sits on a cloud host in Southeast Asia and holds 984 files and 111 MB, six of which Hunt.io's scanners flag as malicious.

![CyberStrikeAI engagement folder with target-named rows redacted](/images/blog/lo-p2-figure-20.png)

*Figure 20. A CyberStrikeAI working directory aimed at one company: access tokens, cloud credentials, a mobile-app binary and a brute-force script (rows naming the target are redacted).*

The file names trace an engagement from start to finish. `apk_scan.py`, `apk_urls.txt`, an 83 MB ELF named `app.bin`, its 12.6 MB string dump and a disassembly (`ds.asm`) point to reverse engineering of the target's mobile app. Certificate-transparency pulls and subdomain lists, named after the target, map its internet footprint. `brute.py` sits beside two brute-force result files, also named after the target. Further down, numbered `exp.py`, `exp_url.txt`, `exp1.pdf` to `exp3.pdf` and `env1.pdf` look like repeated tests against a document-export feature, and `aws_creds.xml`, `access_token.txt` and `cookies.txt` sit at the top. Our reading, at **low to moderate confidence** because it rests on names alone, is a server-side request forgery through a PDF renderer that reached the cloud metadata service. We did not open the credential files. The target is a consumer technology company; we have withheld its name, and it should be told through its hosting provider or a CERT.

### Indicators

The IP addresses of operator hosts are shown, because they are attacker infrastructure that defenders can block. Anything that would identify a victim is withheld: target names and domains, and the contents of credential and token files, which we did not open. The files that match the public fork are left out, because they would also flag anyone who downloaded it.

| Type | Indicator | Context |
| --- | --- | --- |
| User-Agent | `artex-fofa-mcp/1.0.0` | FOFA requests made by the ARTEX agent's MCP tool |
| SHA-256 | `d8f5fca6d52a200b660eb692281bd761a731026f9b5477f1ea0163d24549454b` | `fofa_p1.py`, FOFA MCP server |
| SHA-256 | `3c73c93c61edcad767f97d4e227a4f2775e7898ff638dfa96f2fbb6436c8ff88` | `rk_secptx.py`, ARTEX API client |
| URL path | `/api/auth/login`, `/api/tasks`, `/api/tasks/<id>/timeline` | ARTEX task API used by the client |

## Hunt.io beside Censys

To compare the engines on equal terms, Part 1 re-ran the same Athar rules on Censys on 16 December 2026: all 42 frameworks, with the same open-directory condition. The rules now match, but the time windows do not, so the counts belong side by side rather than in a contest.

| Framework | Censys, same rules (16 Dec 2026) | Hunt.io (30 days to 15 Dec 2026) | Hunt.io ÷ Censys |
| --- | --- | --- | --- |
| ARTEX | 130 | 1,688 | about 13 |
| CyberStrikeAI | 25 | 640 | about 26 |
| PentAGI | 7 | 302 | about 43 |
| Cairn | 4 | 71 | about 18 |
| Pojun | 3 | 5 | — |
| NyxStrike | 1 | 0 | Censys only |
| RedCell | 1 | 0 | Censys only |
| DeepAudit | 0 | 33 | Hunt.io only |
| RedAmon | 0 | 13 | Hunt.io only |
| 17 other frameworks | 0 | 1 to 8 each | Hunt.io only |
| **Total** | **171** | **2,800** | about 16 |

*Table 2. Co-located hosts per framework on each engine, using the same Athar rules and open-directory condition. The Censys figures are a point-in-time search; the Hunt.io figures cover 30 days. Part 1's first pass, with favicon rules only, found 90 hosts on Censys on 14 December.*

With the rules and the open-directory titles held equal, two things explain the gap. The first is time. Censys shows each host as it looks at the moment of the search, while Hunt.io's `ip.current` holds every service seen on an IP over the past 30 days. Open directories are often short-lived: an operator starts `python3 -m http.server`, copies a few files and stops it a few hours later. Hunt.io still counts that directory after it has gone, and Censys does not. For the same reason, Hunt.io can count a console and a directory as co-located even if the two were never up at the same moment. The second is port coverage. Many of the Python listeners in the ARTEX result sit on ports such as 18099 and 28488, which no scanner probes on every pass. One smaller factor works against Censys. Its free tier does not accept regular expressions, so Athar's patterns were replaced with case-sensitive matches. The gap does not run only one way, though: NyxStrike and RedCell each had a co-located host on Censys and none on Hunt.io.

Neither number is the true one. Censys is the better guide to what is exposed right now; Hunt.io is the better guide to how widespread the habit is. We did not intersect the two IP sets, so we cannot yet say how many of the Censys hosts Hunt.io also saw.

## Conclusion

Part 1 showed what an open directory beside an AI attack console can give away: the operator's own scripts, the output of their implants, files named as harvested tokens, and full backups of the framework. Part 2 shows that this is not a handful of careless operators. Over one month Hunt.io recorded 2,800 framework matches on IPs that served a console and a directory listing together, and for the families where we could measure the base, between one in ten and one in five consoles came with a listing attached.

The ARTEX result says the most about why. More than a thousand ARTEX IPs ran Python's built-in web server next to the console, on ad-hoc ports, which is how these frameworks move payloads to targets and pull results back. The convenience that makes an agentic framework fast to operate is the same thing that leaves its working folder on the internet.

The deep dive adds a warning about where this goes next. One ARTEX operator's folder held a derivative of a public fork that adds web-shell sessions, tunnelling, a credential store, honeypot detection and a disguise gate written specifically to hide the console from FOFA and Shodan. The habits that made this hunt possible, a recognisable title and an open folder next to it, are exactly what that fork is built to remove. Hunting will have to lean on the parts an agent still cannot hide, such as the scratch web servers it needs to move files and the tools it calls by name.

For hunters the method carries over directly. Any Athar rule can be wrapped in `same_port()` and paired with the open-directory clause, and the result is a short list of attacker infrastructure that is likely to be exposing its own tooling. Running the same rule on more than one engine, and over more than one time window, gives the fuller picture: a point-in-time search shows what is exposed now, and a month of history shows how common the habit is.

## Sources

- [Leaky Operators, Part 1: Hunting AI Red-Team Consoles That Expose Open Directories](/blog/leaky-operators-part-1-censys/)
- [Athar on GitHub](https://github.com/Athar-HQ/Athar)
- [Athar query browser](https://athar-hq.github.io/Athar/)
- [panda0x123/artex-ymh on GitHub](https://github.com/panda0x123/artex-ymh), the public ARTEX fork
- [Hunt.io](https://hunt.io)
- [Hunt.io SQL](https://portal.hunt.io/sql), query results for the 30 days to 15 December 2026
- [Hunt.io AttackCapture](https://portal.hunt.io/attackcapture), stored copies of the open directories in the deep dive, captured 15 December 2026
