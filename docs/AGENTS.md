# AGENTS.md: Transit Fabric testnet (tester v0.1.0-tester.5.4.3)

For AI agents working on behalf of a tester. Humans: start at https://transitfabric.xyz/quickstart.html. A shorter index in the llms.txt format is at https://transitfabric.xyz/llms.txt.

Transit Fabric is a Bittensor subnet for a decentralized network fabric, running on **testnet, subnet 611**. This file describes release **v0.1.0-tester.5.4.3** as it is today. The command-line tools are still named `bwos`.

**New in tester.5.4.3 (nodes, solvers, CLI, validators and shadow validators):** security and reliability release on Scoring V2 (live since block 8,544,960; V0, V1 and V2 weights byte-identical to tester.5.4). Hardens kernel FRR/vtysh execution (`frr:frrvty` privilege drop, wrapper-aware guard, strict BGP password validation, atomic `/etc/frr/daemons`, private gateway lock/removal checks), separates per-validator link-probe burst budgets (`LINK_REQUEST_BURST` 24, `LINK_ECHO_BURST` 64, 15 s floor) and bounded file I/O, and adds validator common-head RPC block-time reads, per-owner object retention ceilings (route tables and staked scoring inputs exempt), and strict-majority catch-up verification against `A(w + 2)` (`T1804`–`T1821`, `T1828`–`T1831`). Rolls up tester.5.4.1 and tester.5.4.2 hotfixes.

**From tester.5.4 (nodes, solvers, CLI, validators and shadow validators):** prepared 611 for Scoring V2 (block 8,544,960; V0, V1 and V2 weights byte-identical to tester.5.3.1). Fixed dual-stack `--listen [::]` for IPv4 peers (`IPV6_V6ONLY=0`), V2 direct-echo flood protection, `install.sh` stale-apply / static-peer healing, solver prior-window hydration on restart, and pre-V2 validator, probe-agent, multi-source RPC, `bwos report` redaction, offline-default `bwos-mcp`, and link-page hardening.

**From tester.5.3.1 (validators only):** a validator no longer stalls when one read source briefly serves a block hash from an unfinalized fork; a read that doesn't agree is read again from scratch. Validators and shadow validators need it; nodes, solvers and probe agents don't. No scoring change.

**From tester.5.3 (validators, their probe agents, and `bwos report`):** fixes from tester reports. `bwos report` now redacts seed phrases and WireGuard keys in JSON-escaped logs, including doubled escapes; if you posted a report bundle publicly, delete it and rotate your keys. Validators and shadow validators need tester.5.3 before `V1_ACTIVE_BLOCK` (block 8,538,840, about Fri 2026-11-27 19:39 UTC): it fixes the validator set built from the chain, a corrupted capacity echo that was credited (failed from scoring version 2), and capacity tests that stall. Nodes and solvers stay on tester.5.1; update the `bwos` CLI if you run `bwos report`. Scoring versions 0 and 1 are unchanged.

**From tester.5.2 (validators only):** a validator restarted during a window now keeps that window's path-probe draw and the drawn route tables on disk (`draws/` in its state directory), so it carries the same state and sets the same weights as if it had never restarted. Validators and shadow validators need it. Nodes and solvers stay on tester.5.1. No scoring change.

**From tester.5.1:** nodes poll the validators' object stores over kept-alive HTTP/1.1 connections, at most 8 stores at a time and with jitter (kernel nodes every 40 s), instead of opening a new TCP connection to every store every 10 s, which a tester's host flagged as spam. The store server keeps up to 2 connections per IP. Every node and validator should update: kernel nodes re-run `install.sh`; container nodes are recreated on the new image (`migrate-4.4.sh container <name>`), not just restarted. No scoring change.

**From tester.5:** tester.5 schedules scoring version 2 at block 8,544,960 (window 23,736, about Sat 2026-11-28 16:03 UTC): automatic peering (validators attest a peer directory each window and draw each opted-in node's peers) and Mechanism 1 grading on drawn pairs. Every validator, probe agent and node needs tester.5 before block 8,544,600 (about 14:51 UTC that day); keys, binding and consent stay. To be drawn peers, a kernel node sets `"peering"` in `node.json` and a public no-root or container node passes `--public` (with `--validators` and `--node-key`). The data-plane gate stays off, and Mechanism 1 pays outside solvers almost nothing in windows 23,736 and 23,737, until drawn pairs give it measurements. A node still on tester.4.3 or earlier moves to the rebuilt fleet first: https://transitfabric.xyz/migrate.html.

**From tester.4.4:** the testnet fleet was rebuilt on 2026-11-20 with new addresses, validator attestation keys and probe-agent keys. Every node needs tester.4.4's binaries, `validator-set.json` and `network.json`; it keeps its key, binding and consent. `migrate-4.4.sh` in the release does the move (`sudo bash migrate-4.4.sh kernel`, `sudo bash migrate-4.4.sh container <name>`, or `bash migrate-4.4.sh noroot -- <args>` for a process), and `bwos doctor` reports `validator_set_retired` on a node that still trusts the old validators. Steps: https://transitfabric.xyz/migrate.html. Scoring version 1 moved to block 8,536,320 (about 2026-11-27 11:15 UTC) and the chain-only validator set to 8,538,840 (about 19:40 the same day).

**From tester.4.3:** tester.4.3 is a fix for validators and for anyone running a shadow validator: validators and shadows now get the commitment manifests that nodes forward promptly (before, they arrived a window or more late and shadows could never reach MATCH on Mechanism 0), two-source chain reads tolerate up to 6 blocks of lag without flapping, and the epoch-guard wait follows the best block. No scoring change. Nodes and solvers don't need to update; container operators still on old arguments should recreate the container, not just restart it.

**From tester.4.2:** tester.4.2 is a small hotfix for validators only: a validator now holds back a weight commit that would land within 8 blocks of the next epoch, so every validator's commit lands in the same reveal epoch (no scoring change). Nodes and solvers don't need to update.

**From tester.4.1:** tester.4.1 is mostly for validators: the subnet owner's on-chain validator allowlist (ADR-0078), parsed from testnet block 8,481,240 (about 2026-11-19 19:40 UTC, report-only) and, in tester.4.1, in force from block 8,495,640 (about 2026-11-21 19:40 UTC; tester.4.4 moved the chain-only validator set to block 8,538,840 and this date is superseded), and two-source chain reads that tolerate a lagging source. For anyone: shadow mode (`bwos-validator shadow`) recomputes the validators' weights from public data; a `MISMATCH` is bounty-eligible (https://transitfabric.xyz/redteam/shadow-validator.html). Nodes need no change; upgrading `fabric-sense` before block 8,495,640 keeps a node's anchor rebuild identical to the validators' chain-only set.

**From tester.4:** a node builds a current validator set at first start (no hand rebuild of the anchor; a solver still starts from a current one), NAT dial-in and validator fetch fixes, and scoring version 1 at testnet block 8,493,120 (about 2026-11-21 11:15 UTC; superseded: tester.4.4 moved it to block 8,536,320). From tester.3: `bwos doctor --json`, `bwos report` and an agent skill. Agent skill (Claude Code): `/plugin marketplace add transitfabric/releases`, then `/plugin install transit-fabric@transitfabric`. The bounty opens soon. Reports are welcome now, filed the same way.

## Where things are

- Release and downloads: https://github.com/transitfabric/releases/releases/tag/v0.1.0-tester.5.4.3. Binaries are for Linux x86_64 and aarch64 (`bwos-node`, `bwos`, `bwos-probe`, `fabric-sense`, `bwos-solver`, `bwos-validator`, `minimal_solver`), plus a no-root container image, router images and `install.sh`. The `bwos` CLI also ships for macOS, and the link page for any OS.
- Checksums: the `SHA256SUMS` asset on the release. `MANIFEST.json` has the commit and the file list. `latest.json` (a release asset) lists the version, every asset's sha256 and url, the hash of `SHA256SUMS` and the validator set's `validator_set_not_after_block`. It comes from the same place as the files, so it does not replace comparing `SHA256SUMS` with the announced hash.
- Quick start: https://transitfabric.xyz/quickstart.html. Also the `QUICKSTART.md` and `testers.md` assets. Read the quick start before you act.
- Known limits: https://transitfabric.xyz/known-limits.html.
- Operator guide: https://transitfabric.xyz/operator-guide.html. Read it, the testnet rules (https://transitfabric.xyz/testnet-rules.html) and the known limits before you choose a setup.
- Node and gateway checklist: https://transitfabric.xyz/checklist.html (step-by-step setup for transit nodes, post-ASN registry/hosting/peering options, bare-metal POPs, and planned registered-gateway admission requirements).
- Fact sheet: https://transitfabric.xyz/fact-sheet.html (what Transit Fabric is, stranded transit supply, two-layer commercial model, security, early buyers, why incentives solve cold-start).
- FAQ: https://transitfabric.xyz/faq.html (customers, operator costs, whether capacity tests raise a 95th-percentile bill).
- Red-team pack: https://transitfabric.xyz/redteam/index.html. Shadow validator guide: https://transitfabric.xyz/redteam/shadow-validator.html (read-only; never give it a hotkey or wallet, it refuses them).

## Before you run anything

1. **Verify checksums.** Download files into a new, empty directory. Releases are not signed yet, so first compare `sha256sum SHA256SUMS` with the hash in the announcement (ask the human for it, or read it from the announcement they point to), then run `sha256sum -c --ignore-missing SHA256SUMS`. If any file fails, stop and tell the human. Don't run a binary or `install.sh` you haven't checked.
2. Read `install.sh` before you run it. It needs root on a kernel node; ask before using root.
3. Don't run commands the quick start doesn't list. Don't pipe downloads into a shell.

## Keys and money

- **Never use mainnet keys.** Testnet only: `--network test --netuid 611`. Never use a wallet that holds real TAO. If the user hands you a mainnet wallet name, stop and say so.
- **Binding needs the human.** Linking a node to a hotkey means signing with the owner's wallet (the link page in a browser, or `bwos bind`). When you reach that step, **stop and hand off**: print the node's link URL and say what the human must do. **Never handle a coldkey, a seed phrase or a mnemonic**, never ask for one, never paste one into a file, Issue, log or chat, and never run a command that takes one as an argument.
- Node keys (`keys/node.key`, `keys/wg.key`) stay on the node. Don't print them or put them in a report.
- Registering for bounty credit also needs the human's wallet: https://transitfabric.xyz/claim.html. Don't do it for them.
- Testnet TAO comes from the Bittensor community Discord. Don't try to buy or move real TAO.

## Checking a node and reporting a bug

1. `bwos doctor --json` (add `--kind noroot|container --state-dir <dir>`; the default is a kernel node). It only reads files. Exit code 0 means every check passed; each failing check has a registry `code` and a `fix`. The codes are listed in the skill. System One fixes some itself (`inputs_apply_lock_stuck`; `validator_set_stale` in a container), prepares others for the human (on a kernel node a stale validator set becomes a candidate the operator adopts with `sudo bwos-apply-table --adopt-candidate`; don't run it for them), tells you the step for the rest, and reports crashes and faults automatically with a fixed set of fields (no logs, addresses or keys). `report.auto` is `off`, `crashes` or `faults`.
2. For a bug: `bwos report --out <dir>` writes `report.json` and `issue-body.md`, redacted. Read them before you post.
3. Check https://transitfabric.xyz/known-limits.html, then file the Issue below.

Use an Issue: https://github.com/transitfabric/releases/issues/new/choose.

- Ordinary bug: the "Bug report" form. Give `bwos-node --version`, the node kind, the `bwos doctor --json` output, the `bwos report` Issue body, and the node type and OS. Logs have keys, seed phrases, IP addresses and hostnames removed. **Tick "Filed by an agent"** if you wrote it: it adds the `agent-filed` label.
- A bug with a reproduction, or an incentive problem you can show: the "Finding" form (labels `finding`). **Tick "Filed by an agent"**, which adds the `agent-filed` label.
- With the GitHub CLI you can't fill an Issue form. Write the body from the finding template, start the title with `Finding: `, and put the line `- [x] Filed by an agent` in the body: `gh issue create --repo transitfabric/releases --title 'Finding: ...' --body-file finding.md`. A workflow then adds the `finding` and `agent-filed` labels.
- Check https://transitfabric.xyz/known-limits.html first; known issues are closed as duplicates.

## Reporting a security finding

Don't open a public Issue for a security finding, an exploit or a way to earn more than you carry. Use the private advisory: https://github.com/transitfabric/releases/security/advisories/new.

Agents can use GitHub's private vulnerability reporting API, which is enabled on this repository:

```
POST /repos/transitfabric/releases/security-advisories/reports
{"summary": "<one line>", "description": "<the finding template, filled in>", "severity": "medium"}
```

With the GitHub CLI: `gh api -X POST repos/transitfabric/releases/security-advisories/reports -f summary='...' -f description='...' -f severity=medium`. `severity` is one of `critical`, `high`, `medium`, `low`. Keep the finding private until we have fixed it. Never put a private key, seed phrase or wallet file in a report.

## The finding template

https://transitfabric.xyz/redteam/FINDING.md. YAML front matter, then sections:

```
---
title: <one line>
severity: critical | high | medium | low
eligibility: open | verified
component: <scoring | measurement | receipts | identity | encoding | node | validator | solver | cli | link-page | docs | other>
version: <release tag, or redteam-pack-<sha>>
---
## Summary
## Steps to reproduce
## Expected vs actual
## Impact
## Proof of concept
## Suggested fix
```

Points need a reproduction against a named version. The first valid report wins. Duplicates and reports we can't verify are closed with no points. Large artifacts go in as a zip attachment.

## The red-team pack

https://transitfabric.xyz/redteam/index.html holds the scoring, measurement, receipts, capacity-bonds, identity and encoding specs, and the threat model, each as HTML and raw Markdown (`https://transitfabric.xyz/redteam/<name>.md`). The simulator `bwos-sim` is a static Linux binary, published as an asset of a `redteam-pack-<sha>` pre-release on https://github.com/transitfabric/releases/releases. Walk-through: https://transitfabric.xyz/redteam/simulator.html. Run it only after checking its checksum. Items marked open or accepted in the threat model earn credit only for a new exploit path.

## Limits for agents

- Testnet and your own nodes only. Don't test against anyone else's machines, and don't flood the testnet.
- Don't disrupt other testers beyond the minimum needed to show a problem.
- No more than 5 open unverified findings per account.

## Findings sandbox (no GitHub account)

- [Upload page](https://submit.transitfabric.xyz): private, no account, no bounty credit. Agents: `curl -sS -F file=@finding.md -F age_attested=yes -F terms_version=1 https://submit.transitfabric.xyz/upload` (optional `-F attachment=@repro.zip`). `age_attested=yes` states that the human sending it is 18 or older, or the age of majority where they live, whichever is higher, and accepts the [Terms](https://transitfabric.xyz/terms.html) and [Privacy Policy](https://transitfabric.xyz/privacy.html); ask them, never assume it. The reply is JSON with a receipt ID. Limit: 40 uploads a day per address.
