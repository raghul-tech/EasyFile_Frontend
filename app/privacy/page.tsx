export const metadata = {
  title: "Privacy Policy | EasyFile",
};

export default function PrivacyPolicyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 prose prose-slate prose-headings:font-semibold prose-a:text-indigo-600">
      <h1>Privacy Policy</h1>
      <p className="text-sm text-slate-500">Last updated: August 22, 2026</p>

      <p>
        This Privacy Policy explains how EasyFile (&quot;we&quot;, &quot;us&quot;, &quot;our&quot;) collects,
        uses, and protects information when you use our website and
        file-processing tools (image resize, compress, convert; PDF compress;
        Excel-to-PDF) at easy-file.app (the &quot;Service&quot;).
      </p>

      <h2>1. What We Collect</h2>
      <h3>1.1 Files You Upload</h3>
      <ul>
        <li>We do not review or inspect your file contents beyond performing the operation you requested.</li>
        <li>Files are stored temporarily and automatically deleted after processing, or within 1 hour, whichever comes first.</li>
        <li>We never use uploaded files to train AI/ML models.</li>
        <li>We never sell or share file contents with third parties.</li>
      </ul>

      <h3>1.2 Technical Information</h3>
      <p>
        We may automatically collect IP address, browser/device info, and
        basic usage data to operate, secure, and improve the Service.
      </p>

      <h3>1.3 Cookies</h3>
      <p>
        We use only essential cookies and, where enabled, basic analytics
        cookies. We do not use cookies for ad targeting, and EasyFile does
        not display third-party ads.
      </p>

      <h2>2. File Retention and Deletion</h2>
      <p>
        Uploaded files are processed and deleted automatically by scheduled
        cleanup jobs, whether or not you download the result. We do not
        maintain a permanent archive of user files.
      </p>

      <h2>3. Third-Party Processing</h2>
      <p>
        Our file-processing tools run on our own servers using self-hosted
        software. Your files are never sent to a third-party AI service or
        external processing API as part of standard tool operation.
      </p>

      <h2>4. Data Sharing</h2>
      <p>
        We do not sell your data. We may disclose information only when
        required by law, to protect our rights or users&apos; safety, or in
        connection with a merger or acquisition, subject to confidentiality
        obligations consistent with this policy.
      </p>

      <h2>5. Your Rights</h2>
      <p>
        Depending on your location, you may have rights to access, correct,
        delete, or port your personal data. Contact us using the details
        below for any such request.
      </p>

      <h2>6. Children&apos;s Privacy</h2>
      <p>
        The Service is not directed to children under 13 and we do not
        knowingly collect data from children.
      </p>

      <h2>7. Changes to This Policy</h2>
      <p>
        We may update this policy from time to time. Material changes will
        be reflected by updating the date above.
      </p>

      <h2>8. Contact Us</h2>
      <p>
        Questions? Email us at{" "}
        <a href="mailto:raghultech.app@gmail.com">raghultech.app@gmail.com</a>.
      </p>

      <hr />
      <p className="text-sm italic text-slate-500">
        This document is a general template and does not constitute legal
        advice.
      </p>
    </main>
  );
}
