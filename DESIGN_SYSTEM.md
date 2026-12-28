# Design System — ورشة العيتمانية (Steel-Bench Telemetry)

## Direction
Replaced generic web-template aesthetics with a rugged **Gulf garage instrument bay**:
- **Dark Workshop Mode (Default):** Deep Gunmetal `#0E1115`, Cast-Iron panels `#161B22`, Raised Sheet-Metal cards `#1E252E`, Steel hairline border `#2B3440`.
- **Desert Sunlight Mode:** Warm Shop-Manual Paper `#F2EEE6`, Pure white cards `#FFFFFF`, Crisp Ink `#161A20`, Deep Burnt Amber `#C2410C` for high legibility outdoors in Al Majma'ah sunlight.
- **Signal Colors:** Torque Amber `#F59E0B` (primary active), Steel Cyan `#38BDF8` (data/links), Continuity Green `#10B981` (verified/owned), Fault Red `#EF4444` (missing tools / alerts / odometer mismatch).
- **Typography:** Offline-bundled `Noto Kufi Arabic` (headings, bay labels) + `Noto Sans Arabic UI` (body/controls) + monospace `tabular-nums` for VINs, part numbers, torques, DTC codes, and fuse amp ratings.
- **Compatibility:** Pure CSS variables + HEX/RGBA (no `oklch()` / Tailwind v4 Chrome 111+ failures) so LDPlayer 9 (Android 9) and Teclast P30 (Android 14) render identically.
