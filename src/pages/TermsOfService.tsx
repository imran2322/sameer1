// src/pages/TermsOfService.tsx
import React from "react";

export default function TermsOfService() {
  return (
    <main className="max-w-4xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-extrabold mb-6">Terms of Service</h1>
      <section className="prose max-w-none text-gray-700">
        <p>
          Welcome to <strong>DRG Coaching</strong>. By accessing or using our services,
          you agree to be bound by these Terms of Service.
        </p>

        <h2>1. Use of Service</h2>
        <p>
          You agree to use our services only for lawful purposes and in accordance with
          these terms. Misuse of course content, community groups, or communication
          channels is not permitted.
        </p>

        <h2>2. Payment and Refunds</h2>
        <ul>
          <li>All payments are subject to our payment policies.</li>
          <li>
            Course fees may be paid in full or through the approved installment plan.
            Students must complete all installments on time to maintain access to classes
            and materials.
          </li>
          <li>
            Refunds are provided only as per our refund policy. Once the course has
            commenced, fees are generally non-refundable.
          </li>
          <li>
            A small convenience charge may be applied by the payment gateway/platform. This
            charge is not collected by DRG Coaching.
          </li>
        </ul>

        <h2>3. Intellectual Property</h2>
        <p>
          All study materials, notes, videos, recordings, and resources provided by DRG
          Coaching are protected under intellectual property laws. Unauthorized sharing,
          copying, or distribution is strictly prohibited.
        </p>

        <h2>4. Class Access and Recordings</h2>
        <p>
          Live classes and recordings are provided for enrolled students only. Recordings
          are for revision purposes and may not be downloaded, shared, or redistributed.
        </p>

        <h2>5. Community Guidelines</h2>
        <p>
          Students must maintain respectful and professional behavior in live sessions,
          discussion groups, and when communicating with mentors. DRG Coaching reserves
          the right to remove any student for misconduct without refund.
        </p>

        <h2>6. Limitation of Liability</h2>
        <p>
          DRG Coaching and its mentors provide guidance based on knowledge and experience,
          but exam success depends on the individual’s preparation and effort. We are not
          liable for any damages, losses, or failure to achieve specific outcomes from
          using our services.
        </p>

        <h2>7. Changes to Terms</h2>
        <p>
          We reserve the right to update or modify these Terms at any time. Continued use
          of the service constitutes acceptance of the updated terms.
        </p>

        <h2>8. Contact</h2>
        <p>
          If you have any questions about these Terms, please contact us at:{" "}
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
