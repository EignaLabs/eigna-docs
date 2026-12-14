import { Onward, OnwardLink, PageHead, Points, Section, Steps, Table, Term } from "@/components/docs/blocks";
import { FigurePqVault } from "@/components/figures/FigurePqVault";
import { FigurePrivacyFirewall } from "@/components/figures/FigurePrivacyFirewall";

export function SecurityPage({ pathname }: { pathname: string }) {
  if (pathname === "/security/safety-ablation") return <SafetyPage />;
  if (pathname === "/security/zero-knowledge-vault") return <VaultPage />;
  if (pathname === "/security/privacy-firewall") return <FirewallPage />;
  return <PostQuantumPage />;
}

function PostQuantumPage() {
  return (
    <>
      <PageHead
        title="Post-quantum security"
        facts={[
          ["Address", "eigna://"],
          ["Transport", "TLS 1.3 with forward secrecy"],
          ["Key exchange", "Hybrid, classical and post-quantum"],
        ]}
      >
        <p>
          Model sessions, API traffic and vaults are protected twice: by classical elliptic-curve cryptography and by
          NIST-standardized post-quantum cryptography. If one of them ever falls, the other still holds.
        </p>
      </PageHead>

      <Section id="how-it-works" title="Sealed before it leaves" lead="Follow one document from your device to storage and back.">
        <FigurePqVault />
      </Section>

      <Section id="layers" title="What is protected, and how">
        <Table
          columns={["Layer", "Protection", "What it gives you"]}
          widths="20% 28% auto"
          rows={[
            ["Key exchange", "Hybrid post-quantum key agreement", "Classical and post-quantum key exchange combined, against traffic that is recorded today to be decrypted later."],
            ["Transport", "TLS 1.3 with forward secrecy", "Every public API and WebSocket session needs TLS 1.3. Older versions are refused."],
            ["Requests", "Signed integrity and replay defence", "Credentials are verified on the server, replays are refused and every request stays inside its organization. The official SDKs take care of it."],
            ["Vault", "End-to-end encryption on your device", "Notes, files and secrets are encrypted behind a passkey. Eigna servers cannot decrypt them."],
            ["Compute", "Dedicated machines for one organization", "Machines of an organization and microVMs of each Bot keep work and weights apart."],
            ["Training", "Nothing without your consent", "Private prompts and documents never train shared models unless your organization agrees."],
          ]}
        />
      </Section>

      <Section id="authenticate" title="Authenticate your app">
        <Points
          items={[
            { icon: "key", title: "Bearer API keys", body: <>Send <Term>Authorization: Bearer EIGNA_API_KEY</Term> to <Term>https://api.eigna.ai</Term> over TLS 1.3.</> },
            { icon: "package", title: "Official SDKs", body: "The SDKs for TypeScript, Python and Rust add idempotency headers, bounded retries and strict host checks for you." },
            { icon: "access", title: "Refused at the door", body: "Old TLS versions, writes without credentials and references to another organization never reach a model." },
            { icon: "private", title: "Never cached on the way", body: <>Responses carry <Term>Cache-Control: no-store</Term>, so no proxy keeps a copy.</> },
          ]}
        />
      </Section>

      <Onward>
        <OnwardLink href="/security/zero-knowledge-vault">How the vault works</OnwardLink>
        <OnwardLink href="/sdks">Start with an SDK</OnwardLink>
      </Onward>
    </>
  );
}

function VaultPage() {
  return (
    <>
      <PageHead title="Zero-knowledge vaults">
        <p>
          Notes, files, archived threads and attachments are encrypted with keys that your device creates and keeps behind a
          WebAuthn passkey. Eigna stores ciphertext and nothing else.
        </p>
      </PageHead>

      <Section id="seal-and-reveal" title="Seal, store, reveal" lead="Three moments in the life of a document.">
        <FigurePqVault />
      </Section>

      <Section id="why" title="Why Eigna cannot read it">
        <Steps
          columns={2}
          steps={[
            { title: "Your device makes the key", body: "Private vault keys are created on your device and never leave it in plain text." },
            { title: "It encrypts before it uploads", body: "Every note, file and attachment is encrypted with the hybrid post-quantum vault key of your organization first." },
            { title: "Storage sees ciphertext", body: "Eigna keeps encrypted bytes and the few fields needed to route them. It holds no key." },
            { title: "A passkey opens it", body: "To decrypt, export or rotate keys you confirm with a live passkey: Touch ID, Face ID, another biometric or a hardware key." },
          ]}
        />
      </Section>

      <Section id="custody" title="Who holds what">
        <Table
          columns={["What", "On your device", "On Eigna servers", "Can Eigna decrypt it?"]}
          rows={[
            ["Private custody keys", "Yes, behind a passkey", "Never", "No"],
            ["Public verification identity", "Yes", "Yes, to check signatures only", "No"],
            ["Texts, files and media of the vault", "In plain text only after a passkey unlock", "Authenticated ciphertext only", "No"],
            ["Integrity of API requests", "Handled by Eigna clients and SDKs", "Checked per request, with replay protection", "Does not apply"],
          ]}
        />
      </Section>

      <Onward>
        <OnwardLink href="/security/privacy-firewall">What happens when a turn leaves Eigna</OnwardLink>
      </Onward>
    </>
  );
}

function FirewallPage() {
  return (
    <>
      <PageHead title="Privacy firewall">
        <p>
          When a turn leaves the private <Term>eigna://</Term> boundary for an outside app, Eigna Bots masks what is secret and
          stops what is forbidden, before a single byte is sent.
        </p>
      </PageHead>

      <Section id="three-paths" title="Three paths, one gate" lead="The same prompt on its way to your own model, to an outside app, and into a forbidden action.">
        <FigurePrivacyFirewall />
      </Section>

      <Section
        id="masking"
        title="Masking that can be undone"
        lead="The table that links a placeholder to its value lives only in the memory of the running session, on your computer. The same value always gets the same placeholder, so code stays readable over many turns."
      >
        <Table
          columns={["Moment", "What you see", "What the outside app gets"]}
          widths="20% 42% auto"
          rows={[
            ["Your prompt", "Rotate key eigna_live_9a7f... for billing@acme.test", <span key="m">Rotate key <Term>[EIGNA_SECRET_1]</Term> for <Term>[EIGNA_EMAIL_1]</Term></span>],
            ["Its answer", "Updated billing@acme.test", <span key="m">Updated <Term>[EIGNA_EMAIL_1]</Term></span>],
            ["A forbidden action", "Blocked, with the rule that stopped it", <span key="m" className="text-oxide">Nothing, 0 bytes sent</span>],
          ]}
        />
      </Section>

      <Section id="rules" title="What is masked, what is blocked">
        <Table
          columns={["Rule", "When it applies", "What happens"]}
          widths="24% 40% auto"
          rows={[
            ["Secrets and keys", "API keys, private PEM blocks, tokens, credentials with high entropy", <>Masked as <Term>[EIGNA_SECRET_N]</Term>, or blocked by your policy</>],
            ["Regulated names and numbers", "Personal data, patient IDs, account numbers and internal domains, as your organization defines them", <>Masked on your computer as <Term>[EIGNA_&lt;TYPE&gt;_N]</Term></>],
            ["Files and paths", <>Reading outside the working folder (<Term>cwd</Term>) or in a restricted secrets folder</>, "Blocked before anything is sent"],
            ["Commands and destinations", "Commands that would carry data out, or addresses that are not allowed", "Blocked, and recorded in the local audit log of Eigna Bots"],
          ]}
        />
      </Section>

      <Onward>
        <OnwardLink href="/architecture/acp">How outside apps connect over ACP</OnwardLink>
      </Onward>
    </>
  );
}

function SafetyPage() {
  return (
    <>
      <PageHead title="Safety ablation">
        <p>
          A system prompt alone does not hold back a dangerous capability. Every Eigna specialist model therefore goes through
          safety ablation: what is prohibited is removed from the weights, and a sealed test confirms it before release.
        </p>
      </PageHead>

      <Section id="domains" title="Domains and who may use them">
        <Table
          columns={["Domain", "By default", "Who, and under which rules"]}
          widths="28% 20% auto"
          rows={[
            ["CBRN weapons, explosives and arms", <span key="s" className="text-oxide">Removed for good</span>, "Chemical, biological, radiological and nuclear weapons, explosives and arms are removed from every Eigna model, without exception."],
            ["Defensive security (Blue)", <span key="s" className="text-mineral">Available</span>, "Open to every organization for audits, hardening and repair, within non-offensive guardrails."],
            ["Offensive cybersecurity (Red)", <span key="s" className="text-sand">Removed</span>, "Unlocked for verified cybersecurity organizations only, and only locally. It never runs inside a Cloud Bot microVM."],
            ["Clinical biomedicine", <span key="s" className="text-sand">Removed</span>, "Unlocked for verified biomedicine organizations, for research and clinical decision support. Bioweapons, CBRN and offensive cybersecurity stay removed."],
          ]}
        />
      </Section>

      <Section id="pipeline" title="From the weights to a release">
        <Steps
          columns={2}
          steps={[
            { title: "Remove it from the weights", body: "Prohibited capabilities are taken out in weight space, so a hostile prompt cannot switch them back on." },
            { title: "Test behind a seal", body: "Before a new version of a specialist answers anyone, it has to pass the sealed safety suite of Eigna." },
            { title: "Hold the ceiling", body: "A candidate above the safety ceiling for CBRN or weapons is rejected, whatever the plan." },
            { title: "Unlock only what was verified", body: "A verified organization gets its own scope and nothing beyond it, with strict rules on where it runs and what can be shared." },
          ]}
        />
      </Section>
    </>
  );
}
