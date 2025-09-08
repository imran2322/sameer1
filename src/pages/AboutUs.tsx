// src/pages/AboutUs.tsx
import React from "react";

export default function AboutUs() {
  return (
    <main className="max-w-4xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-extrabold mb-6">About Us</h1>
      <section className="prose max-w-none text-gray-700">
        <p>
          At <strong>DRG Coaching</strong>, we believe every medical graduate and nurse
          deserves the right support and mentorship to succeed in their exam journey.
        </p>

        <h2>Who We Are</h2>
        <ul>
          <li>
            Founded by <strong>Dr. Rajat Gupta</strong>, a doctor practicing in Australia who
            has successfully cleared AMC.
          </li>
          <li>
            Registered in the UAE, with our office in Muwaileh Commercial, City Free Zone,
            Sharjah.
          </li>
          <li>
            Built as a mentor-driven platform, not a traditional coaching institute.
          </li>
        </ul>

        <h2>What We Offer</h2>
        <ul>
          <li>
            <strong>AMC 1 Preparation</strong> – Live classes, recorded access, recalls, and
            exam-focused guidance.
          </li>
          <li>
            <strong>NCLEX Coaching</strong> – Helping nurses prepare for international careers.
          </li>
          <li>
            <strong>AMC 2 Preparation (Coming Soon)</strong> – Practical, scenario-based
            training to help students succeed.
          </li>
        </ul>

        <h2>Why Choose DRG Coaching?</h2>
        <ul>
          <li>
            <strong>Expert Mentors</strong>: Learn directly from doctors who have cleared AMC
            and are working in Australia.
          </li>
          <li>
            <strong>Student-Friendly Learning</strong>: Structured, simple approach with live +
            recorded classes.
          </li>
          <li>
            <strong>Community Support</strong>: Telegram/WhatsApp groups for peer discussion
            and doubt solving.
          </li>
          <li>
            <strong>Beyond Exams</strong>: Guidance for mindset, career planning, and adapting
            to global practice.
          </li>
        </ul>

        <h2>Our Vision</h2>
        <p>
          To ensure no medical graduate feels lost while preparing for international licensing
          exams.
        </p>

        <h2>Contact Us</h2>
        <p>
          Registered Address: Muwaileh Commercial, City Free Zone, Sharjah, United Arab Emirates
        </p>
        <p>
          Email:{" "}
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
