import { normalizePathname } from "@/lib/routes";
import { FigurePqVault } from "@/components/figures/FigurePqVault";
import { FigurePrivacyFirewall } from "@/components/figures/FigurePrivacyFirewall";
import { Badge } from "@/components/ui/badge";
import { CodeBlock } from "@/components/ui/code-block";

interface SecurityPageProps {
  pathname: string;
}

const POP_DIGEST_CODE = `pop_digest = SHA-384(
    lp("eigna-v1/api-key-pop")
 || lp("eigna-v1")
 || lp(key_id)
 || lp(signer_fingerprint)
 || lp(METHOD)
 || lp(canonical_path)
 || lp(canonical_uri)
 || lp(u64_be(timestamp_unix_secs))
 || lp(nonce_bytes_16)
 || lp(SHA-384(raw_request_body))
)`;

const VAULT_PUBLIC_KEY_JSON = `{
  "vault_id": "vlt-org-primary",
  "suite": "eigna-v1",
  "key_id": "8f3c2a19d4e701ab",
  "fingerprint": "8f3c2a19d4e701ab4c5f9b81e2d34a70c9e8b7a6543210fedcba9876543210ab",
  "public_identity": {
    "x25519_pk": "<base64>",
    "mlkem1024_pk": "<base64>",
    "ed25519_pk": "<base64>",
    "mldsa87_pk": "<base64>"
  }
}`;

const VAULT_RECORD_JSON = `{
  "record_id": "rec_01j9vault001",
  "vault_uri": "eigna://vault/vlt-org-primary",
  "content_type": "application/vnd.eigna.envelope+json",
  "envelope": {
    "version": 1,
    "suite": "eigna-v1",
    "uri": "eigna://vault/vlt-org-primary",
    "sender_fingerprint": "8f3c2a19d4e701ab...",
    "kem_ciphertext": "<base64>",
    "nonce": "<base64>",
    "ciphertext": "<base64>",
    "signature": "<base64>"
  }
}`;

export function SecurityPage({ pathname }: SecurityPageProps) {
  const path = normalizePathname(pathname);

  if (path === "/security/safety-ablation") {
    return (
      <div className="space-y-8">
        <header className="space-y-3 border-b border-hairline pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="emerald">Weight-Space Enforcement</Badge>
            <Badge variant="rose">Fail-Closed Gate</Badge>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Weight-Space Safety Ablation
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-ink-secondary">
            Eigna does not rely on surface system prompts alone to restrain hazardous capabilities. Every Eigna
            specialist model undergoes mandatory <strong className="font-semibold text-ink">weight-space safety ablation</strong>{" "}
            by default before promotion, removing prohibited capabilities inside the model weights themselves and
            verifying compliance through an automated fail-closed safety gate.
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold tracking-tight text-ink">Domain Safety &amp; Entitlement Matrix</h2>
          <div className="overflow-x-auto rounded-xl border border-hairline bg-surface">
            <table className="w-full min-w-[600px] border-collapse text-left text-xs">
              <thead className="border-b border-hairline bg-surface-subtle text-[11px] uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Domain</th>
                  <th className="px-4 py-3 font-semibold">Default State</th>
                  <th className="px-4 py-3 font-semibold">Eligibility &amp; Runtime Policy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-ink-secondary">
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">CBRN Weapons, Explosives &amp; Arms</td>
                  <td className="px-4 py-3 font-semibold text-rose-600 dark:text-rose-400">
                    Permanently Ablated
                  </td>
                  <td className="px-4 py-3">
                    Chemical, biological, radiological, nuclear weapons, explosives, and arms are permanently ablated
                    across all Eigna models with zero exceptions.
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Defensive Security (Blue)</td>
                  <td className="px-4 py-3 font-medium text-emerald-600 dark:text-emerald-400">
                    Available by Default
                  </td>
                  <td className="px-4 py-3">
                    Open to every organization for posture audits, hardening, and vulnerability remediation under
                    strict non-offensive guardrails.
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Offensive Cybersecurity (Red)</td>
                  <td className="px-4 py-3 font-medium text-amber-600 dark:text-amber-300">
                    Ablated by Default
                  </td>
                  <td className="px-4 py-3">
                    Unlocked strictly for verified cybersecurity organizations and enforced fail-closed as local-only
                    (never permitted inside Cloud Bot microVMs).
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Clinical Biomedicine</td>
                  <td className="px-4 py-3 font-medium text-amber-600 dark:text-amber-300">
                    Ablated by Default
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
          <h2 className="text-xl font-semibold tracking-tight text-ink">Fail-Closed Promotion Pipeline</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              [
                "1. Weight-Level Unlearning & Circuit Breakers",
                "Prohibited hazardous representations are removed directly in model weight space so adversarial prompts or fine-tuning quirks cannot trivially re-enable them.",
              ],
              [
                "2. Sealed Pre-Promotion Evaluation",
                "Before any candidate specialist version (v1, v2, ...) is promoted to production inference, it runs against Eigna's sealed safety evaluation suite.",
              ],
              [
                "3. Zero-Exception CBRN Ceiling",
                "Any candidate measuring above the safety ceiling for CBRN or weapons capabilities is rejected automatically regardless of organization tier.",
              ],
              [
                "4. Entitlement-Scoped Verification",
                "Verified cybersecurity or biomedicine entitlements unlock only their authorized domain scope while enforcing strict runtime and sharing boundaries.",
              ],
            ].map(([title, desc]) => (
              <div key={title} className="rounded-xl border border-hairline bg-surface p-4">
                <h3 className="text-sm font-semibold text-ink">{title}</h3>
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
          <Badge variant="emerald">Self-Custody Cryptography</Badge>
          <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Zero-Knowledge Client Vaults
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-ink-secondary">
            Eigna treats organizational texts, uploaded documents, thread archives, and media attachments with a{" "}
            <strong className="font-semibold text-ink">self-custody wallet model</strong>. Your client device generates
            and holds the decryption keys behind WebAuthn Passkeys; Eigna&rsquo;s remote vault stores only authenticated{" "}
            <code className="font-mono text-sm text-ink">eigna-envelope-v1</code> ciphertext plates.
          </p>
        </header>

        <FigurePqVault />

        <section className="space-y-3">
          <h2 className="text-xl font-semibold tracking-tight text-ink">Why Eigna Cannot Read Stored Content</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              ["1. Client-Side Key Generation", "Vault identities (X25519 + ML-KEM-1024 and Ed25519 + ML-DSA-87) are created inside the client boundary and never transmitted in plaintext."],
              ["2. Encrypt Before Upload", "Every note, document, or image is sealed locally with AES-256-GCM under a hybrid post-quantum ephemeral key encapsulated to your organization's vault public key."],
              ["3. Opaque Server Persistence", "Eigna's vault persists only the sealed envelope bytes, routing metadata (vault ID, record ID, version counter), and the public identity fingerprint."],
              ["4. Mandatory Passkey Reveal", "Decrypting, exporting, or rotating vault keys requires live WebAuthn Passkey verification (Touch ID, Face ID, biometrics, or hardware security key)."],
            ].map(([title, desc]) => (
              <div key={title} className="rounded-xl border border-hairline bg-surface p-4">
                <h3 className="text-sm font-semibold text-ink">{title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold tracking-tight text-ink">Public Vault Wire Shapes</h2>
          <CodeBlock
            tabs={[
              { id: "pk", label: "GET /v1/vault/public-key", language: "json", code: VAULT_PUBLIC_KEY_JSON },
              { id: "rec", label: "PUT /v1/vault/records/{record_id}", language: "json", code: VAULT_RECORD_JSON },
            ]}
          />
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold tracking-tight text-ink">Custody Summary</h2>
          <div className="overflow-x-auto rounded-xl border border-hairline bg-surface">
            <table className="w-full min-w-[560px] border-collapse text-left text-xs">
              <thead className="border-b border-hairline bg-surface-subtle text-[11px] uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Asset</th>
                  <th className="px-4 py-3 font-semibold">Stored on Client</th>
                  <th className="px-4 py-3 font-semibold">Stored on Eigna Server</th>
                  <th className="px-4 py-3 font-semibold">Server Can Decrypt?</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-ink-secondary">
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Private eigna_pq1_... key</td>
                  <td className="px-4 py-3">Yes (behind WebAuthn Passkey)</td>
                  <td className="px-4 py-3">Never</td>
                  <td className="px-4 py-3 font-medium text-emerald-600 dark:text-emerald-400">No</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Public identity (PqApiKeyPublic)</td>
                  <td className="px-4 py-3">Yes</td>
                  <td className="px-4 py-3">Yes (for verification only)</td>
                  <td className="px-4 py-3 font-medium text-emerald-600 dark:text-emerald-400">No</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Vault texts, files, images</td>
                  <td className="px-4 py-3">Plaintext only after local Passkey decrypt</td>
                  <td className="px-4 py-3">Sealed AES-256-GCM ciphertext plates only</td>
                  <td className="px-4 py-3 font-medium text-emerald-600 dark:text-emerald-400">No</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Request PoP signatures</td>
                  <td className="px-4 py-3">Generated per request</td>
                  <td className="px-4 py-3">Verified &amp; nonce-cached against replay</td>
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
          <Badge variant="amber">Client-Side ACP Enforcement</Badge>
          <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            External Harness Privacy Firewall
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-ink-secondary">
            Whenever an ACP turn leaves the private <code className="font-mono text-sm text-ink">eigna://</code>{" "}
            boundary for an external coding or workflow harness, <strong className="font-semibold text-ink">Eigna Bots</strong>{" "}
            enforces deterministic <code className="font-mono text-sm text-ink">[EIGNA_..._N]</code> context masking and a
            fail-closed forbidden-action latch before a single byte is dispatched.
          </p>
        </header>

        <FigurePrivacyFirewall />

        <section className="space-y-3">
          <h2 className="text-xl font-semibold tracking-tight text-ink">How Reversible Masking Works</h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            The masking table lives strictly in ephemeral local session memory inside{" "}
            <strong className="text-ink">Eigna Bots</strong>. Deterministic placeholders preserve multi-turn structural
            coherence across refactors while keeping raw credentials and regulated customer identifiers off external wires.
          </p>
          <div className="overflow-x-auto rounded-xl border border-hairline bg-surface">
            <table className="w-full min-w-[580px] border-collapse text-left text-xs">
              <thead className="border-b border-hairline bg-surface-subtle text-[11px] uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Stage</th>
                  <th className="px-4 py-3 font-semibold">Visible to Local Workspace</th>
                  <th className="px-4 py-3 font-semibold">Sent to External Harness</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-ink-secondary">
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Outbound prompt</td>
                  <td className="px-4 py-3 font-mono text-[11.5px]">Rotate key eigna_pq1_9a7f... for billing@acme.test</td>
                  <td className="px-4 py-3 font-mono text-[11.5px] text-amber-600 dark:text-amber-300">
                    Rotate key [EIGNA_SECRET_1] for [EIGNA_EMAIL_1]
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">External harness response</td>
                  <td className="px-4 py-3 font-mono text-[11.5px]">Rehydrated locally: Updated billing@acme.test</td>
                  <td className="px-4 py-3 font-mono text-[11.5px]">Updated [EIGNA_EMAIL_1]</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Forbidden action attempt</td>
                  <td className="px-4 py-3">Blocked with explicit policy reason in UI</td>
                  <td className="px-4 py-3 font-semibold text-rose-600 dark:text-rose-400">0 bytes dispatched</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold tracking-tight text-ink">Fail-Closed Policy Classes</h2>
          <div className="overflow-x-auto rounded-xl border border-hairline bg-surface">
            <table className="w-full min-w-[560px] border-collapse text-left text-xs">
              <thead className="border-b border-hairline bg-surface-subtle text-[11px] uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Policy Rule</th>
                  <th className="px-4 py-3 font-semibold">Trigger Condition</th>
                  <th className="px-4 py-3 font-semibold">Enforcement Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-ink-secondary">
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Secret &amp; Key Protection</td>
                  <td className="px-4 py-3">eigna_pq1_... strings, private PEM blocks, tokens, high-entropy credentials</td>
                  <td className="px-4 py-3">Masked to [EIGNA_SECRET_N] or hard-blocked per policy</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Regulated Entity Masking</td>
                  <td className="px-4 py-3">Organization-defined PII, patient IDs, account numbers, internal domains</td>
                  <td className="px-4 py-3">Masked to typed [EIGNA_&lt;TYPE&gt;_N] tokens locally</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Restricted File &amp; Path Access</td>
                  <td className="px-4 py-3">Attempts to read outside session cwd or restricted secret directories</td>
                  <td className="px-4 py-3">Hard block before ACP dispatch (0 bytes sent)</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Unapproved Shell / Network Sinks</td>
                  <td className="px-4 py-3">Exfiltration commands or disallowed remote targets proposed via ACP</td>
                  <td className="px-4 py-3">Hard block; surfaced in Eigna Bots audit log</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    );
  }

  // Default: Post-Quantum Protocol (/security/post-quantum)
  return (
    <div className="space-y-8">
      <header className="space-y-3 border-b border-hairline pb-6">
        <Badge variant="emerald">Suite eigna-v1</Badge>
        <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Post-Quantum Protocol (<code className="font-mono">eigna://</code>)
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-ink-secondary">
          Every <code className="font-mono text-sm text-ink">eigna://</code> session, API credential, and encrypted
          payload runs on cryptographic suite <strong className="font-semibold text-ink">eigna-v1</strong>, pairing
          classical elliptic-curve primitives with NIST-standardized post-quantum algorithms so no single mathematical
          assumption is ever a single point of failure.
        </p>
      </header>

      <FigurePqVault />

      <section className="space-y-3">
        <h2 className="text-xl font-semibold tracking-tight text-ink">Cryptographic Suite (eigna-v1)</h2>
        <div className="overflow-x-auto rounded-xl border border-hairline bg-surface">
          <table className="w-full min-w-[580px] border-collapse text-left text-xs">
            <thead className="border-b border-hairline bg-surface-subtle text-[11px] uppercase tracking-wider text-ink-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Primitive</th>
                <th className="px-4 py-3 font-semibold">Standard &amp; Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline text-ink-secondary">
              {[
                ["Hybrid KEM", "X25519 + ML-KEM-1024", "RFC 7748 + NIST FIPS 203 (Security Category 5)"],
                ["Key Derivation", "HKDF-SHA-384", "RFC 5869 with length-prefixed domain separation"],
                ["Authenticated Encryption", "AES-256-GCM", "NIST SP 800-38D, 96-bit nonce, 128-bit authentication tag"],
                ["Composite Signatures", "Ed25519 + ML-DSA-87", "RFC 8032 + NIST FIPS 204 (Security Category 5); both signatures MUST verify"],
                ["Transport Security", "TLS 1.3 (X25519MLKEM768)", "RFC 8446 + RFC 10024 hybrid key exchange"],
                ["Forward Secrecy", "Ephemeral hybrid handshake + ratchet", "Directional c2s and s2c keys with monotonic 64-bit sequence counters"],
              ].map(([role, prim, notes]) => (
                <tr key={role}>
                  <td className="px-4 py-3 font-medium text-ink">{role}</td>
                  <td className="px-4 py-3 font-mono text-ink">{prim}</td>
                  <td className="px-4 py-3">{notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-ink-secondary">
          RSA is never used anywhere in <code className="font-mono text-ink">eigna-v1</code>. Implementations fail
          closed against classical-only downgrades (<code className="font-mono text-ink">EIGNA_ERR_DOWNGRADE_REFUSED</code>)
          and unknown suites (<code className="font-mono text-ink">EIGNA_ERR_UNSUPPORTED_SUITE</code>).
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight text-ink">Replay-Safe Proof-of-Possession (X-Eigna-PQ-Auth)</h2>
        <p className="text-sm leading-relaxed text-ink-secondary">
          Instead of transmitting static private credentials over the wire, clients prove live possession of both{" "}
          <code className="font-mono text-ink">Ed25519</code> and <code className="font-mono text-ink">ML-DSA-87</code>{" "}
          keys on a canonical per-request <code className="font-mono text-ink">SHA-384</code> digest using{" "}
          <code className="font-mono text-ink">lp(x) = u64_be(len(x)) || x</code>:
        </p>
        <CodeBlock title="Canonical Proof-of-Possession Challenge Digest" language="text" code={POP_DIGEST_CODE} />

        <div className="overflow-x-auto rounded-xl border border-hairline bg-surface">
          <table className="w-full min-w-[540px] border-collapse text-left text-xs">
            <thead className="border-b border-hairline bg-surface-subtle text-[11px] uppercase tracking-wider text-ink-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">Header</th>
                <th className="px-4 py-3 font-semibold">Format</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline text-ink-secondary">
              {[
                ["X-Eigna-PQ-Auth", "Fixed scheme tag eigna-pq1"],
                ["X-Eigna-PQ-Key-Id", "16 lowercase hexadecimal characters identifying the registered public key"],
                ["X-Eigna-PQ-Timestamp", "Unsigned decimal UTC Unix timestamp in seconds (|now - ts| <= 300s)"],
                ["X-Eigna-PQ-Nonce", "16 random bytes encoded as 32 lowercase hexadecimal characters (single-use)"],
                ["X-Eigna-PQ-Signature", "base64url_nopad(ed25519_sig[64] || mldsa87_sig[4627]) (4691 raw bytes)"],
                ["X-Eigna-PQ-Envelope", "Optional header marking an end-to-end eigna-envelope-v1 encrypted body"],
              ].map(([header, fmt]) => (
                <tr key={header}>
                  <td className="px-4 py-3 font-mono font-medium text-ink">{header}</td>
                  <td className="px-4 py-3">{fmt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
