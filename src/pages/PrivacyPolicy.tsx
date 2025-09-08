// src/pages/PrivacyPolicy.tsx
import React from "react";

export default function PrivacyPolicy() {
  return (
    <main className="max-w-4xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-extrabold mb-6">Privacy Policy</h1>
      <section className="prose max-w-none text-gray-700">
        <p>
          At <strong>DRG Coaching</strong>, we respect your privacy and are committed to
          protecting your personal information. This Privacy Policy explains how we
          collect, use, and safeguard your data.
        </p>

        <h2>1. Information We Collect</h2>
        <ul>
          <li>Name, email address, phone number, and other contact details</li>
          <li>
            Payment and billing information (processed securely via third-party payment
            gateways)
          </li>
          <li>Login credentials for accessing our online platforms</li>
          <li>
            Information shared during classes, discussions, or forms filled by you
          </li>
        </ul>

        <h2>2. How We Use Your Information</h2>
        <ul>
          <li>Provide access to classes, study materials, and community groups</li>
          <li>Process payments and maintain your account</li>
          <li>Communicate important updates about classes, schedules, or changes</li>
          <li>Improve our services, courses, and support</li>
          <li>Ensure compliance with legal and security requirements</li>
        </ul>

        <h2>3. Sharing of Information</h2>
        <ul>
          <li>
            We do not sell, rent, or trade your personal information to third parties.
          </li>
          <li>
            Limited information may be shared with trusted service providers (such as
            payment gateways, cloud storage, or communication platforms) solely to enable
            course delivery.
          </li>
          <li>
            We may disclose information if required by law or to protect the rights and
            safety of our students and mentors.
          </li>
        </ul>

        <h2>4. Data Security</h2>
        <p>
          We take reasonable measures to protect your data from unauthorized access,
          alteration, or disclosure. However, no online transmission is 100% secure, and
          we cannot guarantee absolute security.
        </p>

        <h2>5. Data Retention</h2>
        <p>
          Your personal information is retained only as long as necessary to provide our
          services, fulfill legal requirements, or resolve disputes.
        </p>

        <h2>6. Your Rights</h2>
        <ul>
          <li>Access and review your personal information</li>
          <li>Request corrections to inaccurate details</li>
          <li>
            Request deletion of your information (subject to legal or contractual
            obligations)
          </li>
        </ul>

        <h2>7. Third-Party Services</h2>
        <p>
          Our website or course platforms may contain links to third-party tools or
          services (e.g., payment gateways). We are not responsible for the privacy
          practices of these external platforms.
        </p>

        <h2>8. Updates to Privacy Policy</h2>
        <p>
          We may update this Privacy Policy from time to time. Any changes will be posted
          on this page, and continued use of our services constitutes acceptance of the
          updated policy.
        </p>

        <h2>9. Contact Us</h2>
        <p>
          If you have any questions or concerns about this Privacy Policy, please contact
          us at:{" "}
          <a
            href="mailto:samir@drguptamd.in"
            className="text-purple-600 hover:underline"
          >
            samir@drguptamd.in
          </a>
        </p>
      </section>
    </main>
  );
}
