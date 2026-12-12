# Word Harbor A–E development checkpoint

2026-12-13 05:37 UTC+08. Base: official v2.3.12 `e9355006e3a56e2e836a945729d3f24b09ab9125`. This is a docs-only backup, not a Release or a continuous Android implementation.

- A: previews and host work. P27 contains 13 independent character previews through 候 and 3 read-only quiz reviews. The 地 host candidate adds two neutral clues; Q1 is missing, test coverage is not yet complete on both layouts, and the public route remains locked.
- B: Android QA status and blocker, in qa-status.md.
- C: timestamped original-video notes only, including P26 corrections plus the P27 endpoint. The original L1 completion is not the app's completion.
- D: only the machine-selected synthesized tracks bound to their appropriate roles. No original-video audio or unapproved takes.
- E: 皮/只 guidance and reversible manual examination marks. See qa-status.md for unsigned offline packaging checks.

All 176 bundle refs were fetched and checked against their exact commits in a fresh checkout. Some are successive revisions or fixtures, not a count of completed characters. Bundles are independent. To recover, use git bundle list-heads FILE and fetch the reported exact ref into a clone with the stated production base. See refs.tsv for the Sha256 and commit of each snapshot. No APK, keys, credentials or original media.

Archive SHA-256: `0690704b035bfacb4e232743070a1d4343be23508e9e3d6f8f8ff24fb19d8cee`
