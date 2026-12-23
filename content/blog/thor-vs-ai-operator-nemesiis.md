---
title: "THOR vs. an AI Operator: Detection Across a NemesIIS Attack Chain"
date: 2026-12-23
summary: "An AI agent used NemesIIS to break into a media company and left its toolkit in an open directory. We follow the attack step by step and show what THOR detected at each stage."
author: "Gameel Ali"
tags: [thor, nemesiis, ai, open-directory, hunt-io, threat-hunting]
draft: true
---

# THOR vs. an AI Operator: Detection Across a NemesIIS Attack Chain

## Introduction

On December 22, 2026, JPCERT/CC published [an analysis by Shusei Tomonaga](https://blogs.jpcert.or.jp/en/2026/12/ai_using_nemesiis.html) of attacks in which AI agents exploit NemesIIS (CVE-2026-142748), a remote code execution vulnerability in IIS servers with ASP.NET. The report reconstructs an intrusion that took less than five hours, from reconnaissance to the theft of database backups. It also lists two attacker IP addresses.

That report was the starting point for our research. We looked up one of the addresses, `103.213.248[.]178`, in Hunt.io and found an open directory on the server. It contained the NemesIIS exploit, post-exploitation tools, scripts and the database in which an AI agent had recorded its work. Several file names match those in the JPCERT/CC timeline.

According to the agent's records, it broke into the image server of a media company on December 10, two days after Microsoft released the patch. It gained SYSTEM rights, stole a service account password and reached production database backups.

The directory allowed us to test THOR against the complete toolkit of a real AI-driven attack. This article follows the attack through six stages and shows what THOR detected along the way. The attack steps come from the agent's own records and the JPCERT/CC timeline and were not verified on a victim system. Victim details are redacted.

## THOR coverage at a glance

THOR reported 46 findings from 102 different rules, with detections in all six stages. It flagged 25 of the 45 files in the attack kit and 33 files in the directory as a whole. A second scan with signatures from December 10, the day of the attack, already detected 29 of those 33. Figure 1 shows the results by stage.

![THOR findings in the open directory, grouped by attack stage](/images/blog/thor-ai-operator-figure-01.png)

*Figure 1. THOR findings by attack stage, from the NemesIIS exploit to data exfiltration*

## The operator and the agent

The operator used a DeepSeek-based agent framework with a penetration testing plugin. Its database covers 15 targets between December 8 and 10. Each target has an objective, typically a web shell followed by data export, and an authorization field that is empty in every case. A main agent splits each target into tasks and passes them to sub-agents, which write their results back to the database. Its instructions forbid brute force and bulk scanning, and it can switch between a direct connection, residential proxies and Tor when a target blocks it.

THOR flagged the agent database and two copies of the skill file that tells the agent how to gain a foothold. The database matched because the agent had stored its exploitation results in it.

## NemesIIS exploit

NemesIIS is an unauthenticated remote code execution vulnerability in IIS servers running ASP.NET. The agent selected an internet-facing image server and ran the exploit's `check` command, which injects a short payload and reads back a token together with the server's own machine name. The server returned its name, which confirmed that code had run as the IIS application pool account. Figure 2 shows the beginning of the script.

![Header of the NemesIIS exploit](/images/blog/thor-ai-operator-figure-02.png)

*Figure 2. Header of the NemesIIS exploit script*

THOR flagged all six files in the exploit folder. `SUSP_Exploit_Indicators_Oct25`, a rule for exploit code in general, is more than a year older than NemesIIS; `EXPL_NemesIIS_Marker_Dec26` followed on December 11, the day after this attack, and names the specific vulnerability. The remaining files matched on their path.

## Web shell and reverse shell

The exploit runs code only while a request is being processed. For lasting access, the agent wrote a web shell into the website folder. The shell named in the records, `sh.aspx`, was exposed on port 8899 of the same server. The directory we scanned held a more capable one, `up.aspx` (Figure 3).

![Source code of up.aspx](/images/blog/thor-ai-operator-figure-03.png)

*Figure 3. Source code of the web shell `up.aspx`*

IIS runs the page whenever it is requested, so access survives a reboot and lasts as long as the file is present. The requests look like normal traffic to the website. The directory also held an encoded PowerShell reverse shell set to connect to `103.213.248[.]46:443`; the records do not show that it ran.

THOR detected both files. Two generic web shell rules matched `up.aspx` on its behavior, and the reverse shell was recognized in its encoded form.

## Privilege escalation

The application pool account could not write to the website folder, and the server had no outbound internet access. The agent worked around both: it encoded PrintSpoofer, a public tool from 2020, as base64, sent it through the exploit in parts, and rebuilt it on disk with PowerShell. The account held `SeImpersonatePrivilege`, which PrintSpoofer combines with the print spooler service to obtain SYSTEM rights, after which the agent could write to the website folder and place the web shell.

THOR detected PrintSpoofer in several forms: as an executable, as a renamed copy called `NUL`, inside a gzip file, and as base64 text. Four of the seven base64 parts matched on their own. The rule that matched the executable, `HKTL_PrintSpoofer_Jun20_1`, dates from 2020.

## Credential theft

The agent ran a renamed copy of Mimikatz (Figure 4) to dump the SAM, cached domain logons and LSA secrets, and tried Kerberoasting with Rubeus, which the domain controller refused. None of this produced access to another system. The password that did came from the server's own configuration: as SYSTEM, `appcmd.exe` returned the application pool account's password in plain text, because IIS stores it in a reversible form for administrators.

![Batch file that runs Mimikatz](/images/blog/thor-ai-operator-figure-04.png)

*Figure 4. `r2.bat` runs Mimikatz to dump credentials*

THOR detected all five files in this stage. The renamed Mimikatz matched 21 signatures. THOR also identified Rubeus, opened the Mimikatz archive and reported 11 more findings inside. Both batch files that launch Mimikatz were flagged as well, which matters when an attacker deletes the tool but leaves the script behind.

## Discovery and lateral movement

The agent first mapped the systems around the web server. It identified the domain controller and tested whether its account could open administrative shares. `smb.bat` (Figure 5) shows this last step. It records the current user, tries the `C$` share on three servers, lists the shares of one of them and writes all output to a single text file for later collection.

![Batch file that tests administrative shares](/images/blog/thor-ai-operator-figure-05.png)

*Figure 5. `smb.bat` tests administrative shares (addresses redacted)*

According to the records, administrative access was denied, and the SQL servers rejected the account. The service account password opened a different path: a file server on which 18 shares were visible. The agent logged in over SMB with `net use` and searched for database dumps, configuration files and source code. It also checked seven internal hosts for open PostgreSQL ports.

One share contained production PostgreSQL backups. The agent read the backup logs and manifest, then searched a schema export for roles and passwords. By the end of this stage, it knew which file to take, where it was stored and how large it was.

## Exfiltration

The agent exported two database schema files and began copying a 552 MB backup. It did this through the web shell, in 8 MB parts, so the data left over ordinary web requests to the victim's own website. One script (Figure 6) reads a range of the backup file on the server; a second, on the attacker's side, requests each range and reassembles it. The agent's records end while the copy is still running.

The JPCERT/CC timeline covers the hours that followed. It lists a script for restoring the backup on the attacker's server, large-scale data exfiltration, the extraction of specific database tables and, finally, cleanup scripts. JPCERT/CC notes that it is unclear whether every file was used. Even so, the full database should be considered exposed.

![PowerShell script that reads the backup in parts](/images/blog/thor-ai-operator-figure-06.png)

*Figure 6. `chunk.ps1` reads the backup in parts (address redacted)*

THOR flagged the download script `dl.sh` under a rule for small scripts that download and decode data.

## Follow-on malware

The agent's instructions also cover what to do after a successful break-in. They tell it to download a Linux or Windows payload from `wiki.awscloud[.]vip`, run it without a visible window and confirm that the new machine has connected to the operator's control server. The Windows payload consists of `agent.exe` and `pcyyb_sdk_dll.dll`, which must be in the same folder. This suggests DLL side-loading, but we could not obtain the files to confirm it. The records for this intrusion do not show that the payloads were used.

## Attack timeline

The times are in UTC and come from file timestamps on the attacker's server on December 10, 2026. They show when a file was saved there, not when it was used. Entries after 17:06 are based on the JPCERT/CC report.

| Time | Activity | ATT&CK |
|---|---|---|
| 14:53 | NemesIIS exploit downloaded | T1190 |
| 15:14 | Reconnaissance of the target begins | T1595 |
| 15:27 | PrintSpoofer encoded and split into parts | T1027, T1134 |
| 16:05 | Web shell `up.aspx` and Mimikatz prepared | T1505.003, T1003 |
| 16:07 | Access to administrative shares tested | T1021.002 |
| 16:10 | Group Policy files searched for passwords | T1552.006 |
| 16:11 | Rubeus prepared | T1558.003 |
| 17:03 | Database backups located on the file server | T1039 |
| 17:06 | `chunk.ps1` and `dl.sh` created to copy the backup | T1030, T1041 |
| 17:19 | Script for restoring the backup created | - |
| 17:32 to 18:02 | Large-scale data exfiltration | T1041 |
| 19:01 to 19:47 | Scripts for extracting specific database tables created | - |
| 19:52 | Cleanup scripts created | T1070 |

## Key rules by stage

| Stage | Rule | Purpose |
|---|---|---|
| Exploit | `EXPL_NemesIIS_Marker_Dec26` | Traces of NemesIIS exploitation |
| Exploit | `SUSP_Exploit_Indicators_Oct25` | General characteristics of exploit code |
| Web shell | `EXT_WEBSHELL_CSHARP_Generic` | Web shells written in C# |
| Web shell | `EXT_WEBSHELL_ASP_Generic` | ASP web shells that run commands or write files |
| Reverse shell | `MAL_OBFUSC_WIN_PS1_Reverse_Shell_Indicator_Aug25_2` | Obfuscated PowerShell reverse shells |
| Privilege escalation | `HKTL_PrintSpoofer_Jun20_1` | PrintSpoofer and related tools |
| Privilege escalation | `SUSP_MZ_DefaultStub_in_Encoded_Form` | Windows executables stored in encoded form |
| Credential theft | `HKTL_Mimikatz_Sep16` | Mimikatz main program |
| Credential theft | `SUSP_Mimikatz_Commands_Gen1` | Scripts that contain Mimikatz commands |
| Credential theft | `HKTL_Rubeus` | Rubeus |
| Lateral movement | `SUSP_BAT_PS1_Combo_Jan23_2` | Batch files that start PowerShell |
| Exfiltration | `SUSP_Small_Downloader_Script_Aug26_3` | Small scripts that download and decode data |

Rule names describe shared code or strings and do not attribute the attack.

## Conclusion

The agent worked quickly and used a new exploit, but it still depended on PrintSpoofer, Mimikatz and a web shell. THOR recognized these tools after they had been renamed, compressed or encoded, in many cases with rules written years before the attack.

The scan covered the attacker's toolkit. On a compromised server, THOR can also examine processes, event logs and other traces that a collected directory does not contain.

## Indicators

The first two IP addresses were published by JPCERT/CC. The other indicators come from our analysis of the open directory and related Hunt.io data.

### Network

| Indicator | Context |
|---|---|
| `95.214.181[.]14` | Published by JPCERT/CC |
| `103.213.248[.]178` | Published by JPCERT/CC; the host with the open directory |
| `103.213.248[.]46`, `[.]100`, `[.]154`, `[.]209` | Exposed the same directory; `.46` is also the reverse shell address |
| `wiki.awscloud[.]vip` | Payload host named in the agent's skill (registered 2026-10-26) |
| `hxxp://wiki.awscloud[.]vip/27d621112225/httpd` | Linux payload |
| `hxxp://wiki.awscloud[.]vip/27d621112225/agent.exe` | Windows payload |
| `hxxp://wiki.awscloud[.]vip/27d621112225/pcyyb_sdk_dll.dll` | DLL required by the Windows payload |

### Files on a compromised server

| Path | Description |
|---|---|
| `C:\Windows\TEMP\ps.b64`, `ps.exe` | PrintSpoofer, encoded and rebuilt |
| `C:\Windows\TEMP\sh.aspx` | Web shell before it was copied to the website folder |
| `C:\ProgramData\mk.exe` | Mimikatz |
| `C:\ProgramData\mk1.txt`, `mk2.txt` | Mimikatz output |
| `C:\ProgramData\smb.txt`, `sv.txt` | Output of the discovery scripts |
| `C:\ProgramData\chunk.ps1`, `c.bin` | Backup reader and its staging file |

### File hashes (SHA-256)

| File | SHA-256 |
|---|---|
| NemesIIS exploit | `db2cbc9d8b81663143a024e53104d859d5dc8e03e7eb0da8f1e45d29cc69f710` |
| `PrintSpoofer64.exe` / `NUL` | `8524fbc0d73e711e69d60c64f1f1b7bef35c986705880643dd4d5e17779e586d` |
| `ps.b64` | `32948679bc3f3697dab3207d8377426c4a48b6cdefbff58a8f46984437523401` |
| `ps.exe.gz` | `1d8788a131f90591fbeb51560043e9356aa9ec709386806985aa4dd03304db4b` |
| `up.aspx` (web shell) | `2c0d855a5ae2b8bbd3d40c82d93edc96df0750e5c8bc4364b4cd9e700aa0f26b` |
| `sh.aspx` (from agent records) | `825d55bdd723937e985d9abbe9b9c74c0e7a969ecd83d40c62ffa58a9184ed08` |
| `m.exe` (Mimikatz) | `61c0810a23580cf492a6ba4f7654566108331e7a4134c968c2d6a05261b2d8a1` |
| `Rubeus.exe` | `1bfbefa4ff4d0df3ee0090b5079cf84ed2e8d5377ba5b7a30afd88367d57b9ff` |
| `rshell.b64` | `f66c111eb7f03284c7b4cb6d3ef4794f2f75f03e2445e88ae2001e6f99d112a0` |
| `chunk.ps1` | `bf8655e0f2be81342569210c51f25a51331caa169b5652a30453072c2faffdc3` |
| `dl.sh` | `a707901f6ab7d122a04133483e7417255bcd20c54e7dac9c1f9d2b4eac7a9759` |
| `r.bat` | `c263ec02424e489dd8b935669123c0a615030581d943be6923f0af85fa95c3d6` |
| `r2.bat` | `ce4dd69ae8c557934b384da71c485d5cca04d899a4f4f6080273aedfa3679dcd` |

## References

- Shusei Tomonaga, [Attacks Using AI Agents to Exploit a .NET Framework Vulnerability (CVE-2026-142748)](https://blogs.jpcert.or.jp/en/2026/12/ai_using_nemesiis.html), JPCERT/CC, December 22, 2026
- [NemesIIS (CVE-2026-142748): YARA Rules for THOR and THOR Lite](https://www.nextron-systems.com/2026/12/09/nemesiis-cve-2026-142748-yara-rules-for-thor-and-thor-lite/), Nextron Systems
- [Beyond Framework Signatures: Understanding AI-Driven Intrusions](https://www.nextron-systems.com/2026/10/29/beyond-framework-signatures-understanding-ai-driven-intrusions/), Nextron Systems
- [NemesIIS: Pre-Authentication Remote Code Execution in Microsoft IIS and ASP.NET Framework](https://www.slcyber.io/research/nemesiis), Searchlight Cyber
- [Critical Vulnerabilities Impacting ASP.NET and .NET Framework Require Immediate Patching](https://www.cisa.gov/news-events/alerts/2026/12/10/critical-vulnerabilities-impacting-aspnet-and-net-framework-require-immediate-patching), CISA
