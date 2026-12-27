---
title: "Kimsuky keeps changing its lures. Its habits give it away."
date: 2026-12-27
summary: "Starting from a report by 360, we found nine more Kimsuky-linked shortcut files on VirusTotal, reverse engineered the loader behind them and checked how THOR's existing rules held up against the delivery chain."
author: "Gameel Ali"
tags: [thor, kimsuky, apt, lnk, malware-analysis, threat-hunting]
draft: true
---

In its [recent report on Kimsuky](https://mp.weixin.qq.com/s/rfYtgzO3WdO1AQ_vBBA6iQ), 360 Advanced Threat Research Institute described an attack that starts with a fake bank record and ends with a remote control tool hiding inside Microsoft Edge. Kimsuky, which 360 tracks as APT-C-55, is a North Korea-linked group with a long record of targeting South Korea.

A published report is usually where our work starts. We wanted to know how much of this campaign was still undocumented, how the malware works underneath, and whether THOR was ready for it before anyone had written about it.

Using 360's findings as a starting point, we went hunting on VirusTotal and found nine more malicious shortcut (LNK) files and three domains that were not in the published indicators. We reverse engineered the loader that connects the scripts to the final payload and recovered its addresses, its encryption key and its injection method. And when we ran THOR over the delivery chain, it flagged all of the ZIP, shortcut and script files. None of the 17 rules that fired carries Kimsuky's name. They are general rules, and most of them were written years before this campaign.

## The campaign in brief

The victim receives a ZIP file with what looks like a PDF inside. It is really an LNK file. In the original chain, opening it runs a small VBScript that shows a harmless document while a PowerShell script starts in the background. That script creates a scheduled task and downloads a program called `OneDriverUpdate.exe`, with an extra "r" that is easy to read past. According to 360, the last stage is a remote control tool written in Go that runs inside `msedge.exe`, steals browser credentials, moves files and opens a remote shell.

## From one report to a wider campaign

360's report gave us the starting point: the samples it had published, the domain behind them and a description of how the chain behaves. We took those findings to VirusTotal and hunted for related files. The report covered three of the shortcuts. By the end of the hunt we had 12, along with three more domains: `efine-post[.]com`, `willis[.]click` and `aegisbuilder[.]com`.

To decide what belonged to the campaign, we looked at the parts the attackers did not change. All 12 shortcuts carry the Edge icon, and all 12 end up starting a PowerShell script with `-p 8283`, the same check 360 found in the original chain. Lures with different themes also share download addresses: the two traffic fine files fetch the same script, and so do the gift card and electric vehicle files.

The strongest link came from the timestamps. The health insurance and pension lures reached VirusTotal two days apart and download from different domains, `surveillance-online[.]com` and `efine-post[.]com`. Yet both LNK files record the same creation time, 06:45:03 UTC on 21 September. We read that as one batch from one builder, and it connects a domain that was missing from the published indicators to one that 360 had already listed.

In all three ZIP archives, the local time is also nine hours ahead of the UTC time stored in the LNK. That fits a computer set to UTC+9, the time zone of Korea and Japan. Timestamps can be forged, so we treat both details as support for the shared code and infrastructure and not as proof on their own.

With the set complete, we did two things. We scanned it with THOR to see what our rules made of it, and we reverse engineered the scripts and the loader to understand what the attackers had built.

## Seven weeks, many disguises

The 12 LNK files we link to this campaign were first submitted to VirusTotal between 8 September and 25 October 2026. Figure 1 puts them in order.

![Timeline of the 12 LNK lures and the infrastructure behind them](/images/blog/kimsuky-thor-figure-01.png)

*Figure 1. The 12 LNK lures by first submission date, coloured by the infrastructure they used.*

The lures are mundane, which is why they work. The first one opens a local tax notice. Bank transactions came next, followed by court and health insurance documents, pension letters, traffic fines, gift cards and electric vehicle subsidies. People in South Korea get messages like these all the time and might open one without thinking twice.

The delivery method moved as well. The early files used VBScript, two files from 1 October launched encoded PowerShell directly, and by late October the attackers were using `curl` to pull the next stage from new domains. An indicator list written in September would have been of little use by the end of October.

## Inside the delivery chain

All of the analysis below is static. We did not run the samples or contact the attackers' servers.

### The shortcut

The LNK files are far bigger than they need to be. The part Windows actually uses takes up 1.4 to 6 KB. Behind it sit between 127 and 187 KB of random-looking data that is different in every file and that the command never touches. It may be there to give the shortcut the size of a real document, or to give every copy a new hash. Either way, it makes hash-based blocking less useful.

Eight of the 12 write a VBScript to the temp folder, named `edg93BD.vbs` or `adprep.vbs`, and run it. The two from 1 October pass encoded PowerShell on the command line instead. The two from late October call `curl`, with the words `curl` and `powershell` split across variables so that neither appears whole in the file.

### The scripts

The VBScript downloads the decoy, opens it, deletes itself and then fetches the PowerShell script. Its object names are hidden with simple string replacement, except in the 8 October sample, where every string is XOR-encoded. That sample also saves its PowerShell stage as `Get-WindowsAutoPilotInfo.ps1`, the name of a genuine Microsoft script and a sensible choice if you want an administrator to look away.

We recovered two copies of the PowerShell stage. They use different XOR keys and random variable names, but the logic underneath is identical. If the script starts without `-p 8283`, it shows a message box that says "alert" and quits, so a sandbox that runs the file on its own learns nothing.

With the right number, it registers a scheduled task called `MicrosoftEdgeUpdateTaskMachine` that runs at every logon, deletes itself and waits three seconds. It then downloads a file to `%TEMP%\2b3c3663-6272-44fb-a490-886c06aa86f2.log`, copies it to `%TEMP%\OneDriverUpdate.exe`, writes the letters `MZ` over the first two bytes and runs the result.

Those two bytes matter. They suggest that the file on the server is stored without a valid Windows program header, so a product inspecting the download would not see an executable at all. The scheduled task repeats the same repair from the `.log` file at each logon. Delete only the `.exe` and it comes back.

## Inside the loader

`OneDriverUpdate.exe` is a 64-bit Windows program with one job: get the next stage running inside Microsoft Edge without being noticed. This is the sample we analysed:

SHA-256: `b7939611985b27bd9f38a9e08015630488acf91b6194077e330a4f7e81b6e96d`

### How it ties to the campaign

The loader contains the same download address that the PowerShell scripts use to fetch `OneDriverUpdate.exe`, and it saves to the same `.log` file in the temp folder. That overlap is why we are confident this sample is the program the scripts install.

### Getting past the obfuscation

The main function does not decompile. It is cut into small blocks joined by jumps, with fake branches and instructions that do nothing scattered between them. We removed the junk, followed the real path through the code and rebuilt the function from there.

The strings needed separate work. Each one is encoded with its own pair of constants, so there is no single key that unlocks them all. Once decoded, they gave us the web addresses, the user agent, the path to Edge and the name of the `.log` file. Most of the Windows functions that matter are looked up through a variant of the MurmurHash2 algorithm, and we matched those values back to the real function names in the Windows libraries.

### Checks before it starts

Before it touches the network, the loader asks Windows for debug privileges and then looks for signs that someone is watching. It reads the flag Windows sets on a debugged process, checks for hardware breakpoints, and measures how long its own checks take. More than 50 milliseconds is treated as a debugger. It also wants at least 3 GB of memory, which many small analysis machines do not have. If any check fails, the program simply ends.

### Two downloads

Once satisfied, it contacts `files.surveillance-online[.]com` twice, using the user agent `MyDownloader/1.0`. For a program this careful, that is a surprisingly careless name, and a useful one for anyone with proxy logs.

The first download refreshes the `.log` file that the scheduled task depends on, which lets the attackers update the loader on a machine they already control. The second is the next stage. It arrives encrypted with RC4, is decrypted in memory and is never written to disk by the loader. The 32-byte key is stored in the program, and we list it with the indicators.

### Injection into Edge

The loader starts a new `msedge.exe` in a suspended state and places the decrypted code inside it:

| Step | System call | Purpose |
| --- | --- | --- |
| 1 | `NtAllocateVirtualMemory` | Reserve memory in the new Edge process |
| 2 | `NtWriteVirtualMemory` | Copy the decrypted code into it |
| 3 | `NtProtectVirtualMemory` | Make that memory executable |
| 4 | `NtQueueApcThreadEx` | Queue the code on Edge's main thread |
| 5 | `NtResumeThread` | Wake the process, which runs the code |

None of these are called the normal way. The loader reads the system call numbers out of `ntdll.dll`, and if a security product has already modified one of those functions, it works out the number from its neighbours. It then borrows the call instruction from `ntdll.dll` too, so the call appears to come from a legitimate place. The approach closely resembles public projects in the "Hell's Gate" family. It is not new, but it is aimed squarely at products that rely on watching those functions from inside the process.

### Cleaning up

Last, the loader drops a small batch file in the temp folder that keeps trying to delete the program until it succeeds. The `.log` copy stays behind, ready for the next logon.

Two questions remain open. The PowerShell script passes the argument `f7Kp2Qa9Xc4Lm8Rt` to the loader, but we found no code in this sample that checks it. We also did not have the encrypted payload, so the description of the final remote control tool is 360's.

## Was THOR ready?

Detecting a file months later proves little. What matters is whether the rules were there when the attack happened.

THOR posts its matches publicly on VirusTotal, so anyone can check. Every one of the 12 LNK files has at least one THOR match there. For eight of them, the match is stamped within about an hour of the file's first submission.

![THOR comment on VirusTotal for the earliest LNK file](/images/blog/kimsuky-thor-figure-02.png)

*Figure 2. THOR's match on the first LNK in the campaign, stamped the same morning it was submitted.*

THOR was not alone. Between 15 and 32 antivirus engines were flagging these files at the time of the THOR matches we reviewed. What an analyst gets from THOR on top of that is the reason: each match names the rule and says what looked wrong, which is what you need when you have to decide whether an alert is worth waking someone up for.

We then looked up when each rule was written and compared that with the files it caught.

![Rule dates compared with the LNK files each rule matched](/images/blog/kimsuky-thor-figure-03.png)

*Figure 3. When each rule was created and last updated, against the LNK files it matched.*

Twelve rules matched the LNK files, and all 12 were created before the first file they caught. The oldest, [`SUSP_LNK_SuspiciousCommands`](https://valhalla.nextron-systems.com/info/rule/SUSP_LNK_SuspiciousCommands), dates back to 2018, eight years before this campaign.

Rules do get updated, so we checked that too. For 11 of the 12, the current version was also in place before the files appeared. The exception is [`SUSP_Encoded_IWR_Jun22`](https://valhalla.nextron-systems.com/info/rule/SUSP_Encoded_IWR_Jun22), written in 2022 and last updated on 12 November. The two files it matched were already covered by four other rules.

The gift card lure shows how research turns into detection. In August we read ENKI's work on [Kimsuky's abuse of remote control tools](https://www.enki.co.kr/en/media-center/blog/inside-kimsuky-s-abuse-of-legitimate-remote-control-tools-across-northeast-asia) and wrote [`SUSP_LNK_Download_Suspicious_Location_Aug26`](https://valhalla.nextron-systems.com/info/rule/SUSP_LNK_Download_Suspicious_Location_Aug26). We aimed it at the technique and not at the samples in that report. About two months later, it caught a new Kimsuky-linked lure on a domain that did not appear in 360's indicators.

![THOR comment on VirusTotal for the gift card lure](/images/blog/kimsuky-thor-figure-04.png)

*Figure 4. A rule written in August catches the gift card lure in October.*

## Following the chain with THOR

One detection is one chance to catch an intruder. We want several, so that a missed shortcut still leaves the script, and a new script still leaves the archive. Figure 5 shows how that worked out here.

![Matrix of the 20 ZIP, shortcut and script files and the rules that matched them](/images/blog/kimsuky-thor-figure-05.png)

*Figure 5. The 20 ZIP, shortcut and script files and the rules that matched them, grouped by attack stage.*

All three ZIP archives were flagged, and THOR also looked inside them and reported the LNK itself. The shortcuts have the deepest coverage, with two to five rules per file. When the attackers dropped VBScript for PowerShell, one group of rules gave way to another, and no shortcut slipped through in between.

The three VBScript files were all caught by [`SUSP_OBFUSC_VBS_Object_Creation_Sep26`](https://valhalla.nextron-systems.com/info/rule/SUSP_OBFUSC_VBS_Object_Creation_Sep26), and two of them by a second rule. The first was written on 30 September, after the campaign had started, and is the only one of the 17 rules in this article that did not exist beforehand. The second, [`SUSP_OBFUSC_ChrW_Feb19_1`](https://valhalla.nextron-systems.com/info/rule/SUSP_OBFUSC_ChrW_Feb19_1), goes back to 2019.

Both PowerShell downloaders were caught by the same two rules, despite their different keys. [`SUSP_PS1_OFBUSC_XOR_Encryption_Aug23`](https://valhalla.nextron-systems.com/info/rule/SUSP_PS1_OFBUSC_XOR_Encryption_Aug23) was written in 2023 and [`HKTL_PS1_Loader_Characteristics_Sep25_2`](https://valhalla.nextron-systems.com/info/rule/HKTL_PS1_Loader_Characteristics_Sep25_2) in 2025. Both have been updated since the campaign began, so our scan shows what the current versions catch.

There is a practical side to this. The scripts and the loader delete themselves, but nothing in the chain removes the ZIP or the shortcut the victim opened. Those often sit in a download folder long after the attack, and they are the files with the most THOR coverage. A scan weeks later can still find where the intrusion began.

These are the 17 rules that matched, with links to their Valhalla pages:

| Rule | Stage | Created | Last updated | Files matched |
| --- | --- | --- | --- | --- |
| [`SUSP_ZIP_LNK_Small_Apr22_1`](https://valhalla.nextron-systems.com/info/rule/SUSP_ZIP_LNK_Small_Apr22_1) | ZIP | 22 Apr 2022 | – | 3 |
| [`SUSP_LNK_SuspiciousCommands`](https://valhalla.nextron-systems.com/info/rule/SUSP_LNK_SuspiciousCommands) | LNK | 18 Sep 2018 | – | 4 |
| [`SUSP_CharCode_Obfuscation`](https://valhalla.nextron-systems.com/info/rule/SUSP_CharCode_Obfuscation) | LNK | 19 Jan 2019 | 28 Apr 2022 | 2 |
| [`SUSP_PS1_Command_Rare_CmdLine_Arguments_Jan20`](https://valhalla.nextron-systems.com/info/rule/SUSP_PS1_Command_Rare_CmdLine_Arguments_Jan20) | LNK | 2 Jan 2020 | 30 Mar 2026 | 4 |
| [`SUSP_LNK_ScriptContent_Apr21_1`](https://valhalla.nextron-systems.com/info/rule/SUSP_LNK_ScriptContent_Apr21_1) | LNK | 12 Apr 2021 | 9 Sep 2026 | 4 |
| [`SUSP_Encoded_IWR_Jun22`](https://valhalla.nextron-systems.com/info/rule/SUSP_Encoded_IWR_Jun22) | LNK | 10 Jun 2022 | 12 Nov 2026 | 2 |
| [`SUSP_PS1_JAB_Pattern_Jun22_1`](https://valhalla.nextron-systems.com/info/rule/SUSP_PS1_JAB_Pattern_Jun22_1) | LNK | 10 Jun 2022 | 4 Mar 2023 | 2 |
| [`SUSP_LNK_OBFUSC_Indicators_Dec22`](https://valhalla.nextron-systems.com/info/rule/SUSP_LNK_OBFUSC_Indicators_Dec22) | LNK | 5 Dec 2022 | 19 Mar 2026 | 7 |
| [`SUSP_LNK_Script_Indicators_Dec22`](https://valhalla.nextron-systems.com/info/rule/SUSP_LNK_Script_Indicators_Dec22) | LNK | 5 Dec 2022 | 19 Mar 2026 | 8 |
| [`SUSP_LNK_SuspiciousCommands_Curl_Flags_Jan23_1`](https://valhalla.nextron-systems.com/info/rule/SUSP_LNK_SuspiciousCommands_Curl_Flags_Jan23_1) | LNK | 20 Jan 2023 | – | 2 |
| [`SUSP_LNK_Dec24`](https://valhalla.nextron-systems.com/info/rule/SUSP_LNK_Dec24) | LNK | 14 Dec 2024 | 19 Mar 2026 | 8 |
| [`SUSP_LNK_Jul26_1`](https://valhalla.nextron-systems.com/info/rule/SUSP_LNK_Jul26_1) | LNK | 28 Jul 2026 | – | 6 |
| [`SUSP_LNK_Download_Suspicious_Location_Aug26`](https://valhalla.nextron-systems.com/info/rule/SUSP_LNK_Download_Suspicious_Location_Aug26) | LNK | 24 Aug 2026 | – | 2 |
| [`SUSP_OBFUSC_ChrW_Feb19_1`](https://valhalla.nextron-systems.com/info/rule/SUSP_OBFUSC_ChrW_Feb19_1) | VBScript | 5 Feb 2019 | 26 Mar 2026 | 2 |
| [`SUSP_OBFUSC_VBS_Object_Creation_Sep26`](https://valhalla.nextron-systems.com/info/rule/SUSP_OBFUSC_VBS_Object_Creation_Sep26) | VBScript | 30 Sep 2026 | – | 3 |
| [`SUSP_PS1_OFBUSC_XOR_Encryption_Aug23`](https://valhalla.nextron-systems.com/info/rule/SUSP_PS1_OFBUSC_XOR_Encryption_Aug23) | PowerShell | 2 Aug 2023 | 1 Oct 2026 | 2 |
| [`HKTL_PS1_Loader_Characteristics_Sep25_2`](https://valhalla.nextron-systems.com/info/rule/HKTL_PS1_Loader_Characteristics_Sep25_2) | PowerShell | 15 Sep 2025 | 30 Nov 2026 | 2 |

And here is how each LNK file scored:

| First submitted | Lure | Published by 360 | THOR level | Score | Rules matched |
| --- | --- | --- | --- | --- | --- |
| 8 Sep | Unnamed; opens a local tax notice | No | Alert | 91 | 5 |
| 18 Sep | 비정상 거래내역.pdf.lnk (abnormal transactions) | Yes | Alert | 91 | 4 |
| 21 Sep | 금융거래내역.html.lnk (financial transactions) | Yes | Alert | 90 | 3 |
| 21 Sep | Scourt_2026_09_10100.pdf.lnk | No | Alert | 91 | 5 |
| 24 Sep | KB_부가서비스_변경안내.pdf.lnk (KB service change) | Yes | Alert | 91 | 4 |
| 28 Sep | NHIS_2026_09_10100.pdf.lnk | No | Alert | 91 | 4 |
| 30 Sep | 국민연금_노령연금_안내.pdf.lnk (national pension) | No | Alert | 91 | 4 |
| 1 Oct | 교통과태료_고지서.pdf.lnk (traffic fine) | No | Warning | 88 | 5 |
| 1 Oct | 차선변경위반_과태료취소_통지서.pdf.lnk (lane-change fine) | No | Warning | 88 | 5 |
| 8 Oct | Unnamed; opens an overdue transit card notice | No | Alert | 88 | 2 |
| 20 Oct | 기프트카드정보.pdf.lnk (gift cards) | No | Warning | 85 | 5 |
| 25 Oct | EV충전_지원금_정산_2026Q3.pdf.lnk (EV charging subsidy) | No | Warning | 85 | 5 |

## Indicators of compromise

### Files

| SHA-256 | File |
| --- | --- |
| `62b88a46261388ac0fcfcd3cccbd18d38fd566027c3ff49188b7ac91f8576ce2` | LNK, unnamed; decoy Wetax위택스 주민세 전자고지.pdf (local tax notice) |
| `f4e6b1b36b1eea56aafbfc1b7fe6b43fe1273b963225aecfc1286eb400dce8de` | LNK, 비정상 거래내역.pdf.lnk (abnormal transactions) |
| `51a11a4a6ff640d9f9d70ebedfb96d85fa3affb0a1a14c34b9599a621deefb60` | LNK, 금융거래내역.html.lnk (financial transactions) |
| `b61303d56d294e36aee14db32731a543c3c07db7d0d4f492268acb26ca08ed09` | LNK, Scourt_2026_09_10100.pdf.lnk |
| `03c79dd9257b1acee60213e82718b19e22bc936781804690a315c4cb85638c22` | LNK, KB_부가서비스_변경안내.pdf.lnk (KB service change) |
| `008d56b15f4353c98f3f69c8e93c629c3f6f0af8cf8852ce0bccf4945de7c24e` | LNK, NHIS_2026_09_10100.pdf.lnk |
| `a6fff495c6b4a3b9414d31bbe1058aa204b949c36bd60f54f1f0df2f0a189635` | LNK, 국민연금_노령연금_안내.pdf.lnk (national pension) |
| `850d3329709cb3758d6bb97b7bcd570b656a2b89218250c0cb873bf7e943ef85` | LNK, 교통과태료_고지서.pdf.lnk (traffic fine) |
| `7623698c62a3d7038453518b67285ed297b48976b06745173e6cb4f3e71698b7` | LNK, 차선변경위반_과태료취소_통지서.pdf.lnk (lane-change fine) |
| `0879ba324263d0fd6a1159267f9dcacabeb3f418e3a5b8a43ae9f57f7570e01f` | LNK, unnamed; decoy 후불교통카드 이용대금 연체안내.pdf (overdue transit card payment) |
| `3f006bf15f1d4dc6ce02bcfdbe8bf2797b09f65153dc28b7241f45f511e97432` | LNK, 기프트카드정보.pdf.lnk (gift cards) |
| `b3d82c56c7cb363b12d80155c8c8d2cb7c570939555c5e9f55ac5f88b11284b0` | LNK, EV충전_지원금_정산_2026Q3.pdf.lnk (EV charging subsidy) |
| `c7f9f7347c887f511874e4b185f598680c179d6d6e54810196b0ce8ff2d2cf8b` | ZIP containing the KB lure |
| `2bb7348c9ba5e9a839fc3dc39d7fd8090fab25bff0e373d51b30fe23aef37e11` | ZIP containing the financial-transactions lure |
| `dac86b8979a14dd1b1417abcf0f3850c2220780ff578a957afb60d362160eb3b` | ZIP containing the abnormal-transactions lure |
| `a4951af0c40c0fd6ff80f0d21ea4ff2c094a156c19b85a2603d0c96bf42ef157` | VBScript, abnormal-transactions lure |
| `5ff9b942af1b691d70d6c133bd7abb6952d5551e4b7f5c6380cb84b8f9c59af2` | VBScript, KB lure |
| `6922ed444769b97481c98d31e2fd1277e09a9966baa87017e43cf1afa26a2ec5` | VBScript variant |
| `8b7e1cfdf95061e9cca954e93927029a26c7eee1feb9a132d48f2cb2096b174c` | PowerShell downloader |
| `92d26ba5dad5cbd03403132b1dddb025174a0feecb9ddfee911123411d22c01c` | PowerShell downloader, different XOR key |
| `b7939611985b27bd9f38a9e08015630488acf91b6194077e330a4f7e81b6e96d` | Loader, `OneDriverUpdate.exe` |

### Network

| Indicator | Role | Published by 360 |
| --- | --- | --- |
| `surveillance-online[.]com` | Payloads and command and control | Yes |
| `efine-post[.]com` | Script hosting | No |
| `willis[.]click` | PowerShell hosting | No |
| `aegisbuilder[.]com` | Decoy documents | No |
| `168.93.224[.]185` | Contacted by the 8 September LNK; may be a shared or compromised host. The address is not in the LNK itself, whose download links both point to Dropbox | No |

These are the full addresses we recovered from the samples:

| URL | Used for |
| --- | --- |
| `hxxps://files.surveillance-online[.]com/files/289e9e0b-2583-4fd1-8920-fdde5776a939` | Loader |
| `hxxps://files.surveillance-online[.]com/d/1in5q4GRFb8vwjmHlnGzjQ` | Encrypted payload fetched by the loader |
| `hxxps://files.surveillance-online[.]com/files/9e26792b-84a3-44c1-886a-d92c9f46e1ff` | PowerShell script |
| `hxxps://files.surveillance-online[.]com/files/fe545e08-ee06-4a01-936d-8369cc792d34` | PowerShell script |
| `hxxps://efine-post[.]com/d/FIatZY3MAdgna9qKkHu9uQ` | PowerShell script |
| `hxxps://efine-post[.]com/d/xgPk1vEJjlmAstSkZuYwLg` | PowerShell script, both 1 October lures |
| `hxxps://efine-post[.]com/d/mdqehmDZHZdFSf4R0gHBJg` | PowerShell script |
| `hxxps://willis[.]click/d/vD5aMC2t3_AbAVstRRD-dg` | PowerShell script, both late-October lures |

The loader's user agent is `MyDownloader/1.0`.

### Host

| Indicator | Description |
| --- | --- |
| `MicrosoftEdgeUpdateTaskMachine` | Scheduled task, exact name, starts PowerShell at logon |
| `%TEMP%\OneDriverUpdate.exe` | Loader |
| `%TEMP%\2b3c3663-6272-44fb-a490-886c06aa86f2.log` | Stored copy of the loader |
| `%TEMP%\edg93BD.vbs` | VBScript stage |
| `%TEMP%\adprep.vbs` | VBScript stage, 8 October lure |
| `%TEMP%\tmp8C07.ps1` | PowerShell stage |
| `f7Kp2Qa9Xc4Lm8Rt` | Command-line argument passed to the loader |
| `4a7f3cd291be560fa372e81dc6459b28f46e1783da5c30af640e97b12f8c51e7` | RC4 key for the payload, in hex |
