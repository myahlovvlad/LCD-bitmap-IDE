# Embedded Systems Virtual Lab — product specification and delivery gates

Status: proposed roadmap, not a claim of released functionality. LCD-bitmap IDE 0.1.21 remains the compatibility baseline. The first change adds an FSM event catalogue backed by the existing project command bus. Existing local REST/MCP already exposes revision-aware operations; see [API and MCP](API_MCP_CONNECTORS.md). Do not create a competing data store.

## Product
A local-first workbench for designing, simulating and verifying embedded measurement devices: visual HMI + event/FSM editor + virtual electronics + firmware execution + engineering artifacts. First reference device: a public, synthetic STM32 instrument with SPI display, I2C sensor, buttons and UART; no employer-owned code or data without authorization.

### P0 — establish the vertical slice
| Work package | Acceptance criteria |
|---|---|
| Event editor | Independent catalogue: create/search/rename/describe global or state-local events, stable IDs, usage counts, protected scope/delete for referenced events; both languages. Verify undo, save/reopen, transition references, read-only mode, API parity, legacy projects. Add automated UI and command-level tests. |
| Unified machine model | Versioned board graph: components, pins, voltages, buses, nets, display profiles, firmware image and event mappings. Backward-compatible migration; deterministic serialization; invalid graph produces structured diagnostics, not silent repair. |
| Renode adapter | Capability probe, configure, launch, stop, reset, load firmware, collect UART/GPIO/trace with timeout. A fixture repeats the same sequence and yields the same normalized trace; unsupported operations explicitly reported. |
| Display profiles | Mono LCD and color/touch display with explicit resolution, pixel format, orientation and touch coordinate transforms. Resize preview and export without silently losing assets; migration and pixel/touch tests. |
| Agent control | Reuse local API/MCP command registry and scopes; directory sandbox, revision lease, idempotency, preview, explicit approval for destructive operations, undo and audit. Demonstrate Codex client discovering tools and editing a synthetic project; no invented OAuth or embedded account credentials. |

### P1 — component and circuit workspace
| Work package | Acceptance criteria |
|---|---|
| Component catalogue | Versioned library of actual pin definitions, capabilities, footprints and license/source provenance. At least MCU, display, sensor, pushbutton, power source. Missing footprint/pin data visibly blocks export, never guessed. Integrations have capability + license check. |
| Datasheet parsing | User-authorized PDF; extract tables and register/pin maps with source document hash, page/table references, confidence, review status. Unknown fields remain unknown. Human approval before generated peripheral is runnable. Golden fixtures and malformed input tests. |
| Virtual peripherals | Declarative register map, reset values, read/write semantics, interrupts and bus timing. Generate a supported Renode model from reviewed data; deterministic scripted read/write/interrupt test. No arbitrary execution of parsed content. |
| Algorithmic block wiring | Typed pin/net graph, constraint solver for voltage/domain, bus compatibility, pin multiplexing, occupied pins, required power and ground. Candidate wiring with explanation, diff and approval; impossible configuration yields unsatisfiable constraints. Test conflicts and deterministic selection. |
| KiCad adapter | Version-detect supported import/export and validation tooling; generate schematic and netlist from graph; round-trip connectivity, ERC, PCB footprint placement, DRC with report. No manufacturing-ready claim until rules, electrical design and layout are independently reviewed. |
| STM32CubeIDE adapter | Detect installed toolchain and supported project format; export configuration or build using documented interfaces. Build synthetic firmware, capture artifact hash and logs, load into Renode. Never overwrite a project without preview. |
| TouchGFX resources | Inventory formats against authorized SDK/version and documented interchange; import/create/edit/convert supported image/font/resource formats, round-trip fixture with checksums or pixel equivalence. Unsupported proprietary files remain untouched with diagnostic. |

### P2 — interoperability & release
| Work package | Acceptance criteria |
|---|---|
| Altium adapter | Establish supported licensed interface and installed version first; implement verified interchange or automation; compare netlist with source board graph. No reverse-engineered proprietary format promises. |
| PCB generation | Constraint-aware placement/routing as suggestions, explicit stackup, clearances, reference designators, component footprints and DRC. Export tested reference design; no unreviewed fabrication export. |
| Complete laboratory | Repeatable reference workflow: datasheet→reviewed component→candidate wiring→schematic→firmware build→Renode run→display and touch→trace→validation report→reopen. Desktop E2E on supported platforms; limitations and demo recording. |

## Architecture / boundary
Renderer workspace panels: Project Explorer, Event Editor, HMI, Board Canvas, Component Library, Peripheral Model, Run/Debug, Verification, Integration Settings. The application command bus owns state and undo. Board graph and simulation state are separate: a running simulator cannot silently change the authored design. Integration adapters run tools outside the renderer with explicit path allowlists, timeouts, process cancellation, typed results, captured tool versions and logs. All tools implement discover/capabilities, plan, execute, cancel, status; binary and toolchain dependencies are optional until configured. Use synthetic fixtures, not protected assets or employer sources. Review licensing before adding a vendor SDK.

## Delivery rules for Codex
1. Inventory existing display/project schema, registry, runtime, command history, native shells, tests and docs. List reusable modules and gaps; do not duplicate REST/MCP.
2. Work through P0 in small PRs; preserve existing fixtures. Add automated tests and update the user manual for each slice. Do not mark a gate passed based on mock UI or screenshots.
3. CI: typecheck both renderer and Electron; existing Vitest, renderer and prepared E2E suites; Tauri checks when applicable. Integration-specific tests may skip only with an explicit unavailable-tool reason and must be run on a configured reference machine before claiming support.
4. Every release must contain actual evidence: commits, versions, logs, fixture checksums, screenshots, explicit blocked/unverified items. No production readiness claims without gates.
5. Do not publish credentials, company assets, or third-party proprietary data.
