import { normalizePathname } from "@/lib/routes";
import { FigurePqVault } from "@/components/figures/FigurePqVault";
import { FigurePrivacyFirewall } from "@/components/figures/FigurePrivacyFirewall";
import { Badge } from "@/components/ui/badge";

interface SecurityPageProps {
  pathname: string;
}

export function SecurityPage({ pathname }: SecurityPageProps) {
  const path = normalizePathname(pathname);

  if (path === "/security/safety-ablation") {
    return (
      <div className="space-y-8">
        <header className="space-y-3 border-b border-hairline pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="mineral">Weight-space enforcement</Badge>
            <Badge variant="oxide">Fail-closed gate</Badge>
          </div>
          <h1 className="text-3xl font-light tracking-tight text-ink sm:text-4xl">
            Weight-space safety ablation
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-ink-secondary">
            Eigna does not rely on system prompts alone to restrain hazardous capabilities. Every Eigna specialist model
            goes through mandatory <strong className="font-medium text-ink">weight-space safety ablation</strong> before
            promotion. Prohibited capabilities are removed inside the weights and verified through a sealed fail-closed
            safety gate.
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="text-xl font-normal tracking-tight text-ink">Domain safety and entitlement matrix</h2>
          <div className="overflow-x-auto rounded-[4px] border border-hairline bg-surface">
            <table className="w-full min-w-[600px] border-collapse text-left text-xs">
              <thead className="border-b border-hairline bg-surface-subtle text-xs text-ink-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">Domain</th>
                  <th scope="col" className="px-4 py-3 font-medium">Default state</th>
                  <th scope="col" className="px-4 py-3 font-medium">Eligibility and runtime policy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-ink-secondary">
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">CBRN weapons, explosives, and arms</td>
                  <td className="px-4 py-3 font-medium text-oxide-700 dark:text-oxide-300">
                    Permanently ablated
                  </td>
                  <td className="px-4 py-3">
                    Chemical, biological, radiological, nuclear weapons, explosives, and arms are permanently ablated
                    across all Eigna models with zero exceptions.
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Defensive security (Blue)</td>
                  <td className="px-4 py-3 font-medium text-mineral-700 dark:text-mineral-300">
                    Available by default
                  </td>
                  <td className="px-4 py-3">
                    Open to every organization for posture audits, hardening, and remediation under non-offensive
                    guardrails.
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Offensive cybersecurity (Red)</td>
                  <td className="px-4 py-3 font-medium text-sand-700 dark:text-sand-300">
                    Ablated by default
                  </td>
                  <td className="px-4 py-3">
                    Unlocked strictly for verified cybersecurity organizations and enforced fail-closed as local-only
                    (never permitted inside Cloud Bot microVMs).
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Clinical biomedicine</td>
                  <td className="px-4 py-3 font-medium text-sand-700 dark:text-sand-300">
                    Ablated by default
                  </td>
                  <td className="px-4 py-3">
                    Unlocked strictly for verified biomedicine organizations for research and clinical decision support,
                    while keeping bioweapons, CBRN, and offensive cybersecurity permanently ablated.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-normal tracking-tight text-ink">Fail-closed promotion pipeline</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              [
                "1. Weight-level capability removal",
                "Prohibited hazardous capabilities are removed in weight space so adversarial prompts cannot re-enable them.",
              ],
              [
                "2. Sealed pre-promotion evaluation",
                "Before any candidate specialist version is promoted to inference, it passes Eigna's sealed safety suite.",
              ],
              [
                "3. Zero-exception CBRN ceiling",
                "Any candidate measuring above the safety ceiling for CBRN or weapons capabilities is rejected regardless of plan tier.",
              ],
              [
                "4. Entitlement-scoped verification",
                "Verified cybersecurity or biomedicine entitlements unlock only their authorized scope while enforcing strict runtime and sharing rules.",
              ],
            ].map(([title, desc]) => (
              <div key={title} className="rounded-[4px] border border-hairline bg-surface p-4">
                <h3 className="text-sm font-medium text-ink">{title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">{desc}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  if (path === "/security/zero-knowledge-vault") {
    return (
      <div className="space-y-8">
        <header className="space-y-3 border-b border-hairline pb-6">
          <Badge variant="mineral">Self-custody encryption</Badge>
          <h1 className="text-3xl font-light tracking-tight text-ink sm:text-4xl">
            Zero-knowledge client vaults
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-ink-secondary">
            Eigna protects organizational notes, uploaded files, thread archives, and attachments with a{" "}
            <strong className="font-medium text-ink">self-custody model</strong>. Your device generates and holds the
            decryption keys behind WebAuthn Passkeys. Eigna remote storage holds opaque encrypted ciphertext only.
          </p>
        </header>

        <FigurePqVault />

        <section className="space-y-3">
          <h2 className="text-xl font-normal tracking-tight text-ink">Why Eigna cannot read stored content</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              [
                "1. Client-side key generation",
                "Private vault keys are generated inside your client device and never leave your device in plaintext.",
              ],
              [
                "2. Encrypt before upload",
                "Every note, file, or attachment is encrypted locally under your organization's hybrid post-quantum vault key before upload.",
              ],
              [
                "3. Opaque remote persistence",
                "Eigna remote storage persists encrypted ciphertext and minimal routing fields only. Servers hold zero decryption keys.",
              ],
              [
                "4. Mandatory Passkey reveal",
                "Decrypting, exporting, or rotating vault keys requires live WebAuthn Passkey verification (Touch ID, Face ID, biometrics, or hardware security key).",
              ],
            ].map(([title, desc]) => (
              <div key={title} className="rounded-[4px] border border-hairline bg-surface p-4">
                <h3 className="text-sm font-medium text-ink">{title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-normal tracking-tight text-ink">Custody summary</h2>
          <div className="overflow-x-auto rounded-[4px] border border-hairline bg-surface">
            <table className="w-full min-w-[560px] border-collapse text-left text-xs">
              <thead className="border-b border-hairline bg-surface-subtle text-xs text-ink-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">Asset</th>
                  <th scope="col" className="px-4 py-3 font-medium">Stored on client</th>
                  <th scope="col" className="px-4 py-3 font-medium">Stored on Eigna server</th>
                  <th scope="col" className="px-4 py-3 font-medium">Server can decrypt?</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-ink-secondary">
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Private custody keys</td>
                  <td className="px-4 py-3">Yes (behind WebAuthn Passkey)</td>
                  <td className="px-4 py-3">Never</td>
                  <td className="px-4 py-3 font-medium text-mineral-700 dark:text-mineral-300">No</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Public verification identity</td>
                  <td className="px-4 py-3">Yes</td>
                  <td className="px-4 py-3">Yes (for signature checks only)</td>
                  <td className="px-4 py-3 font-medium text-mineral-700 dark:text-mineral-300">No</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Vault texts, files, and media</td>
                  <td className="px-4 py-3">Plaintext only after local Passkey unlock</td>
                  <td className="px-4 py-3">Opaque authenticated ciphertext only</td>
                  <td className="px-4 py-3 font-medium text-mineral-700 dark:text-mineral-300">No</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">API request integrity</td>
                  <td className="px-4 py-3">Handled automatically by Eigna clients and SDKs</td>
                  <td className="px-4 py-3">Verified per request with replay protection</td>
                  <td className="px-4 py-3">N/A</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    );
  }

  if (path === "/security/privacy-firewall") {
    return (
      <div className="space-y-8">
        <header className="space-y-3 border-b border-hairline pb-6">
          <Badge variant="sand">Client-side ACP enforcement</Badge>
          <h1 className="text-3xl font-light tracking-tight text-ink sm:text-4xl">
            External harness privacy firewall
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-ink-secondary">
            Whenever an ACP turn leaves the private <code className="font-mono text-sm text-ink">eigna://</code>{" "}
            boundary for an external local coding or workflow app, <strong className="font-medium text-ink">Eigna Bots</strong>{" "}
            applies deterministic <code className="font-mono text-sm text-ink">[EIGNA_..._N]</code> masking and a
            fail-closed forbidden-action stop gate before a single byte is sent.
          </p>
        </header>

        <FigurePrivacyFirewall />

        <section className="space-y-3">
          <h2 className="text-xl font-normal tracking-tight text-ink">How reversible masking works</h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            The masking table lives only in ephemeral local session memory inside{" "}
            <strong className="font-medium text-ink">Eigna Bots</strong>. Deterministic placeholders keep multi-turn
            code references intact while preventing raw credentials and regulated customer identifiers from crossing
            external wires.
          </p>
          <div className="overflow-x-auto rounded-[4px] border border-hairline bg-surface">
            <table className="w-full min-w-[580px] border-collapse text-left text-xs">
              <thead className="border-b border-hairline bg-surface-subtle text-xs text-ink-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">Stage</th>
                  <th scope="col" className="px-4 py-3 font-medium">Visible to local workspace</th>
                  <th scope="col" className="px-4 py-3 font-medium">Sent to external app</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-ink-secondary">
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Outbound prompt</td>
                  <td className="px-4 py-3 font-mono text-[11.5px]">Rotate key eigna_live_9a7f... for billing@acme.test</td>
                  <td className="px-4 py-3 font-mono text-[11.5px] text-sand-700 dark:text-sand-300">
                    Rotate key [EIGNA_SECRET_1] for [EIGNA_EMAIL_1]
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">External app response</td>
                  <td className="px-4 py-3 font-mono text-[11.5px]">Rehydrated locally: Updated billing@acme.test</td>
                  <td className="px-4 py-3 font-mono text-[11.5px]">Updated [EIGNA_EMAIL_1]</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Forbidden action attempt</td>
                  <td className="px-4 py-3">Blocked with explicit policy reason in UI</td>
                  <td className="px-4 py-3 font-medium text-oxide-700 dark:text-oxide-300">0 bytes dispatched</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-normal tracking-tight text-ink">Fail-closed policy classes</h2>
          <div className="overflow-x-auto rounded-[4px] border border-hairline bg-surface">
            <table className="w-full min-w-[560px] border-collapse text-left text-xs">
              <thead className="border-b border-hairline bg-surface-subtle text-xs text-ink-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">Policy rule</th>
                  <th scope="col" className="px-4 py-3 font-medium">Trigger condition</th>
                  <th scope="col" className="px-4 py-3 font-medium">Enforcement action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-ink-secondary">
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Secret and key protection</td>
                  <td className="px-4 py-3">API keys, private PEM blocks, tokens, high-entropy credentials</td>
                  <td className="px-4 py-3">Masked to [EIGNA_SECRET_N] or hard-blocked per policy</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Regulated entity masking</td>
                  <td className="px-4 py-3">Organization-defined PII, patient IDs, account numbers, internal domains</td>
                  <td className="px-4 py-3">Masked to typed [EIGNA_&lt;TYPE&gt;_N] tokens locally</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Restricted file and path access</td>
                  <td className="px-4 py-3">Attempts to read outside session cwd or restricted secret directories</td>
                  <td className="px-4 py-3">Hard block before ACP dispatch (0 bytes sent)</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Unapproved shell or network sinks</td>
                  <td className="px-4 py-3">Exfiltration commands or disallowed remote targets proposed over ACP</td>
                  <td className="px-4 py-3">Hard block; recorded in Eigna Bots local audit log</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    );
  }

  // Default: Post-Quantum Security Posture (/security/post-quantum)
  return (
    <div className="space-y-8">
      <header className="space-y-3 border-b border-hairline pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="mineral">Hybrid post-quantum</Badge>
          <Badge variant="default">Enterprise security posture</Badge>
        </div>
        <h1 className="text-3xl font-light tracking-tight text-ink sm:text-4xl">
          Post-quantum security (<code className="font-mono">eigna://</code>)
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-ink-secondary">
          Eigna protects model sessions, API traffic, and workspace vaults with hybrid post-quantum security. Every
          layer pairs classical elliptic-curve protection with NIST-standardized post-quantum security so no single
          mathematical assumption is a single point of failure.
        </p>
      </header>

      <FigurePqVault />

      <section className="space-y-3">
        <h2 className="text-xl font-normal tracking-tight text-ink">What Eigna protects</h2>
        <div className="overflow-x-auto rounded-[4px] border border-hairline bg-surface">
          <table className="w-full min-w-[580px] border-collapse text-left text-xs">
            <thead className="border-b border-hairline bg-surface-subtle text-xs text-ink-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Layer</th>
                <th scope="col" className="px-4 py-3 font-medium">Protection</th>
                <th scope="col" className="px-4 py-3 font-medium">Guarantee</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline text-ink-secondary">
              {[
                [
                  "Key exchange",
                  "Hybrid post-quantum key agreement",
                  "Combines classical elliptic-curve and NIST-standardized post-quantum key exchange to defend against harvest-now, decrypt-later capture.",
                ],
                [
                  "Transport security",
                  "TLS 1.3 with forward secrecy",
                  "All public API and WebSocket sessions require modern TLS 1.3 and reject legacy downgrades fail-closed.",
                ],
                [
                  "Request authenticity",
                  "Signed request integrity and replay defense",
                  "API credentials are protected by server-side verification, replay defense, and strict tenant scoping handled automatically by official SDKs.",
                ],
                [
                  "Workspace vault",
                  "End-to-end client-side encryption",
                  "Sensitive notes, files, and secrets are encrypted on your device behind WebAuthn Passkeys. Eigna servers cannot decrypt vault contents.",
                ],
                [
                  "Compute isolation",
                  "Single-tenant dedicated compute",
                  "Dedicated organization machines and per-Bot microVMs isolate workloads and weights strictly per tenant.",
                ],
                [
                  "Data governance",
                  "Zero training without consent",
                  "Private organization prompts and documents are never used to train shared models without explicit organization consent.",
                ],
              ].map(([layer, protection, guarantee]) => (
                <tr key={layer}>
                  <td className="px-4 py-3 font-medium text-ink whitespace-nowrap">{layer}</td>
                  <td className="px-4 py-3 font-medium text-ink">{protection}</td>
                  <td className="px-4 py-3">{guarantee}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-normal tracking-tight text-ink">Authenticating from headless apps and SDKs</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            [
              "Standard Bearer API keys",
              "Authenticate programmatic requests to https://api.eigna.ai with Authorization: Bearer EIGNA_API_KEY over TLS 1.3.",
            ],
            [
              "Official SDK enforcement",
              "Use EignaLabs/eigna-sdks (TypeScript, Python, or Rust) for automatic idempotency headers, bounded retries, and strict host validation.",
            ],
            [
              "Fail-closed downgrade protection",
              "Eigna rejects legacy TLS versions, unauthenticated writes, and cross-organization resource references before reaching model runtimes.",
            ],
            [
              "Zero-trust response headers",
              "Gateway API responses enforce Cache-Control: no-store so sensitive outputs are never cached by intermediate proxies.",
            ],
          ].map(([title, desc]) => (
            <div key={title} className="rounded-[4px] border border-hairline bg-surface p-4">
              <h3 className="text-sm font-medium text-ink">{title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
