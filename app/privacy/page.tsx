export const metadata = {
  title: "Privacy Policy | EasyFile",
  description:
    "EasyFile Privacy Policy — how we collect, use, and protect your data when you use our file-processing services.",
};

export default function PrivacyPolicyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 prose prose-slate prose-headings:font-semibold prose-a:text-indigo-600">
      <h1>Privacy Policy</h1>
      <p className="text-sm text-slate-500">Last updated: September 3, 2026</p>

      <p>
        This Privacy Policy ("Policy") describes how EasyFile ("Company", "we",
        "us", or "our") collects, processes, and safeguards information in
        connection with your use of the EasyFile platform and associated
        file-processing tools — including but not limited to document
        compression, format conversion, image resizing, and PDF generation
        utilities — accessible at{" "}
        <a href="https://easy-file.in">easy-file.in</a> (collectively, the
        "Service").
      </p>
      <p>
        By accessing or using the Service, you acknowledge that you have read,
        understood, and agree to be bound by this Policy. If you do not agree,
        please discontinue use of the Service.
      </p>

      {/* ── 1. Information We Collect ─────────────────────────── */}
      <h2>1. Information We Collect</h2>

      <h3>1.1 Files You Submit</h3>
      <p>
        Files uploaded to the Service are processed exclusively to perform the
        specific operation you request (e.g., compression, conversion). We do
        not inspect, review, or otherwise analyze the substantive content of
        your files beyond what is technically necessary to execute the requested
        transformation.
      </p>
      <ul>
        <li>
          Uploaded files are stored in temporary, isolated storage environments
          and are subject to automated deletion upon completion of processing,
          or within a maximum retention window of one (1) hour, whichever
          occurs first.
        </li>
        <li>
          File content is never used to train, fine-tune, or otherwise inform
          artificial intelligence or machine-learning models.
        </li>
        <li>
          File content is never disclosed, sold, licensed, or transferred to
          any third party.
        </li>
      </ul>

      <h3>1.2 File Metadata and Operational Logs</h3>
      <p>
        To operate, maintain, and improve the reliability and performance of the
        Service, we collect and retain certain technical metadata associated
        with each file-processing transaction. This operational data may
        include, without limitation:
      </p>
      <ul>
        <li>
          <strong>File attributes:</strong> file name, file size (in bytes),
          file format/MIME type, and the specific tool or operation invoked.
        </li>
        <li>
          <strong>Transaction outcome:</strong> processing status (success or
          failure), HTTP status codes, and any non-content error diagnostics.
        </li>
        <li>
          <strong>Network information:</strong> originating IP address,
          approximate geographic location derived from IP (country, region,
          city), internet service provider (ISP), and autonomous system (AS)
          information.
        </li>
        <li>
          <strong>Session context:</strong> timestamp of the request, user
          account identifier (if authenticated), or an anonymized session
          identifier (if unauthenticated).
        </li>
      </ul>
      <p>
        This metadata is retained in our internal activity logs solely for
        purposes of security monitoring, fraud prevention, abuse detection,
        capacity planning, and service analytics. It does not include the
        substantive content of any uploaded file.
      </p>

      <h3>1.3 Technical and Device Information</h3>
      <p>
        We may automatically collect standard technical information transmitted
        by your browser or device, including IP address, browser type and
        version, operating system, and referral URL. This information is used
        to operate, secure, and improve the Service.
      </p>

      <h3>1.4 Account Information</h3>
      <p>
        If you register for an account, we collect the information you provide
        during registration (such as your email address) and maintain records
        of your authenticated sessions and tool usage for account management
        and support purposes.
      </p>

      {/* ── 2. Cookies and Tracking Technologies ────────────────── */}
      <h2>2. Cookies and Tracking Technologies</h2>
      <p>
        We use essential cookies required to operate the Service (e.g.,
        authentication session tokens) and, where applicable, analytics cookies
        to understand aggregate usage patterns. We do not use cookies for
        cross-site behavioral tracking unrelated to the Service.
      </p>

      {/* ── 3. Advertising ───────────────────────────────────────── */}
      <h2>3. Third-Party Advertising</h2>
      <p>
        The Service displays advertisements served by Google LLC through the
        Google AdSense program. Google AdSense uses cookies and similar
        tracking technologies to serve advertisements that may be tailored to
        your interests based on your browsing activity across websites. Google's
        data collection and use practices in connection with AdSense are
        governed by the{" "}
        <a
          href="https://policies.google.com/privacy"
          target="_blank"
          rel="noopener noreferrer"
        >
          Google Privacy Policy
        </a>{" "}
        and the{" "}
        <a
          href="https://policies.google.com/technologies/ads"
          target="_blank"
          rel="noopener noreferrer"
        >
          Google Advertising Policies
        </a>
        .
      </p>
      <p>
        You may opt out of personalized advertising by visiting{" "}
        <a
          href="https://adssettings.google.com"
          target="_blank"
          rel="noopener noreferrer"
        >
          Google Ad Settings
        </a>
        . EasyFile does not have control over the cookies placed by Google in
        connection with the delivery of advertisements, and does not receive
        any personally identifiable information from Google in connection with
        ad serving.
      </p>

      {/* ── 4. File Retention ─────────────────────────────────────── */}
      <h2>4. File Retention and Deletion</h2>
      <p>
        Uploaded files are subject to automated deletion procedures. No
        permanent archive of user-submitted files is maintained. Operational
        log data (as described in Section 1.2) may be retained for up to
        ninety (90) days for security and compliance purposes, after which it
        is deleted or anonymized in accordance with our internal data lifecycle
        policies.
      </p>

      {/* ── 5. Third-Party Processing ─────────────────────────────── */}
      <h2>5. Infrastructure and Third-Party Processors</h2>
      <p>
        File processing operations are executed on Company-controlled
        infrastructure. Your files are not transmitted to third-party artificial
        intelligence APIs or external processing services as part of any
        standard tool operation. We may engage third-party infrastructure
        providers (e.g., cloud hosting, CDN) who process data on our behalf
        under contractual confidentiality and data protection obligations
        consistent with this Policy.
      </p>

      {/* ── 6. Data Sharing ─────────────────────────────────────── */}
      <h2>6. Data Sharing and Disclosure</h2>
      <p>
        We do not sell, rent, or trade your personal data. Disclosure of
        information to third parties is limited to the following circumstances:
      </p>
      <ul>
        <li>
          <strong>Legal compliance:</strong> where required by applicable law,
          regulation, court order, or governmental authority;
        </li>
        <li>
          <strong>Rights protection:</strong> to investigate, prevent, or take
          action regarding suspected fraud, security threats, or violations of
          our Terms of Service;
        </li>
        <li>
          <strong>Corporate transactions:</strong> in connection with a merger,
          acquisition, asset sale, or financing, subject to the successor
          entity's assumption of obligations materially consistent with this
          Policy.
        </li>
      </ul>

      {/* ── 7. Your Rights ───────────────────────────────────────── */}
      <h2>7. Your Rights and Choices</h2>
      <p>
        Depending on your jurisdiction, you may have rights under applicable
        data protection law, including the right to access, rectify, erase, or
        port your personal data, and the right to object to or restrict certain
        processing activities. To exercise any such rights, please contact us
        using the details in Section 10.
      </p>

      {/* ── 8. Children ──────────────────────────────────────────── */}
      <h2>8. Children's Privacy</h2>
      <p>
        The Service is not directed to individuals under the age of thirteen
        (13), and we do not knowingly collect personal data from children. If
        you believe a child has provided personal data through the Service,
        please contact us promptly so that we may take appropriate remedial
        action.
      </p>

      {/* ── 9. Changes ──────────────────────────────────────────── */}
      <h2>9. Changes to This Policy</h2>
      <p>
        We reserve the right to modify this Policy at any time. Material
        revisions will be communicated by updating the "Last updated" date at
        the top of this document. Continued use of the Service following the
        effective date of any revision constitutes your acceptance of the
        updated Policy.
      </p>

      {/* ── 10. Contact ──────────────────────────────────────────── */}
      <h2>10. Contact</h2>
      <p>
        For questions, data subject requests, or privacy-related inquiries,
        please contact us at:{" "}
        <a href="mailto:raghultech.app@gmail.com">raghultech.app@gmail.com</a>.
      </p>

      <hr />
      <p className="text-sm italic text-slate-500">
        This Policy is provided for informational purposes only and does not
        constitute legal advice. Organizations operating in regulated industries
        or jurisdictions with specific data protection requirements (e.g., GDPR,
        CCPA) should seek independent legal counsel.
      </p>
    </main>
  );
}
