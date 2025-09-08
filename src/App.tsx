import React, { useEffect, useMemo, useState } from "react";
import { processPayment, openRazorpayCheckout } from './payment';
import DrRajat from './assets/dr-rajat.webp';
import Footer from './components/Footer';
import AdminDashboard from './pages/AdminDashboard';

//import { Toaster } from 'react-hot-toast';

// TailwindCSS required. Works in Vite/Next.js with Tailwind enabled.
// DRG Coaching • AMC 1 — Two-page prototype: Home, Course Details (AMC 1 & NCLEX RN), Pre‑Booking.

// -----------------------------
// Types, config & helpers
// -----------------------------
export type PrebookForm = {
  name: string;
  email: string;
  phone: string;
  exam: "AMC 1" | "NCLEX RN";
  consent: boolean;
  paymentPlan: "installments" | "full";
};

const TOTAL_FEE = 55000; // ₹
const DISCOUNT_RATE = 0.10; // 10%
const BOOKING_AMOUNT = 2500; // ₹

// Fixed payment options
const INSTALLMENT_AMOUNT = 23500; // ₹
const FULL_PAYMENT_AMOUNT = 47000; // ₹

export function calculateFees(paymentPlan: "installments" | "full" = "full") {
  const discounted = Math.round(TOTAL_FEE * (1 - DISCOUNT_RATE)); // 49500
  const remaining = discounted - BOOKING_AMOUNT;

  return { 
    total: TOTAL_FEE, 
    discounted, 
    booking: BOOKING_AMOUNT, 
    remaining, 
    installment: INSTALLMENT_AMOUNT, 
    full: FULL_PAYMENT_AMOUNT,
    // Use the constants instead of trying to reassign
    amountToPay: paymentPlan === "installments" ? INSTALLMENT_AMOUNT : FULL_PAYMENT_AMOUNT
  };
}

export function validateForm(f: PrebookForm): boolean {
  const emailOk = /.+@.+\..+/.test(f.email);
  const phoneOk = String(f.phone).replace(/\s+/g, "").length >= 7;
  return Boolean(f.name && emailOk && phoneOk && f.consent && f.paymentPlan && f.exam);
}


export function getTimeParts(distanceMs: number) {
  const d = Math.max(0, distanceMs);
  const days = Math.floor(d / (1000 * 60 * 60 * 24));
  const hours = Math.floor((d % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((d % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((d % (1000 * 60)) / 1000);
  return { days, hours, minutes, seconds };
}



// -----------------------------
// Root component
// -----------------------------
export default function DRGPrototype() {
  const [page, setPage] = useState<"home" | "prebook" | "amc1" | "nclex" | "admin">("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Countdown to Early Bird Deadline: Sept 30, 2025 23:59 IST (18:29:59Z)
  const deadline = useMemo(() => new Date("2025-09-30T18:29:59Z").getTime(), []);
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const tick = () => setCountdown(getTimeParts(deadline - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [deadline]);

  const [form, setForm] = useState<PrebookForm>({
    name: "",
    email: "",
    phone: "",
    exam: "AMC 1",
    consent: false,
    paymentPlan: "installments",
  });

  const valid = validateForm(form);

  const handlePay = async () => {
    if (!valid) return;

    try {
      const paymentDetails = {
        name: form.name,
        email: form.email,
        phone: form.phone,
        exam: form.exam,
        paymentPlan: form.paymentPlan,
        amount: calculateFees().booking,
      };

      const paymentResponse = await processPayment(paymentDetails);

      if (paymentResponse.success && paymentResponse.orderId && paymentResponse.key) {
        openRazorpayCheckout(
          paymentResponse.orderId,
          paymentResponse.key,
          paymentDetails,
          async (response: any) => {
            // On success, verify payment
            const verifyRes = await fetch('http://localhost:5000/api/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verifyData = await verifyRes.json();
            if (verifyRes.ok && verifyData.success) {
              window.alert('Payment Successful! Your seat is reserved.');
            } else {
              window.alert('Payment verification failed. Please contact support.');
            }
          },
          () => {
            window.alert('Payment cancelled.');
          }
        );
      } else {
        window.alert(`Payment initiation failed: ${paymentResponse.error || 'Unknown error'}`);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown payment error';
      window.alert(`Payment failed: ${errorMessage}`);
    }
  };

  // Smoke tests (dev-only) — ensures helpers keep working
  useEffect(() => {
    try {
      // validateForm tests
      console.assert(
        validateForm({ name: "A", email: "a@b.com", phone: "+91 9999999999", exam: "AMC 1", consent: true, paymentPlan: "installments" }) === true,
        "validateForm should pass for correct input"
      );
      console.assert(
        validateForm({ name: "", email: "a@b.com", phone: "1234567", exam: "AMC 1", consent: true, paymentPlan: "full" }) === false,
        "validateForm should fail when name is empty"
      );
      console.assert(
        validateForm({ name: "A", email: "wrong", phone: "1234567", exam: "AMC 1", consent: true, paymentPlan: "full" }) === false,
        "validateForm should fail on bad email"
      );
      console.assert(
        validateForm({ name: "A", email: "a@b.com", phone: "", exam: "AMC 1", consent: true, paymentPlan: "full" }) === false,
        "validateForm should fail when phone missing"
      );
      // additional exam variant test
      console.assert(
        validateForm({ name: "B", email: "b@c.com", phone: "9876543", exam: "NCLEX RN", consent: true, paymentPlan: "installments" }) === true,
        "validateForm should accept NCLEX RN exam value"
      );

      // getTimeParts tests
      const parts = getTimeParts(1000 * 60 * 60 * 24 + 1000 * 60 * 61 + 5000); // 1d 1h 1m 5s
      console.assert(parts.days === 1 && parts.hours === 1 && parts.minutes === 1 && parts.seconds === 5, "getTimeParts ok");

      // fee calculation tests
      const fees = calculateFees();
      console.assert(fees.total === 50000 && fees.discounted === 45000 && fees.remaining === 40000, "fees math ok");
    } catch (err) {
      console.error("Smoke tests failed:", err);
    }
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-6 z-40">
        <div className="max-w-5xl mx-auto px-6">
          <nav className="bg-white rounded-2xl shadow-lg px-6 py-3 flex items-center justify-between">
            {/* Left side - Logo */}
            <div className="flex items-center space-x-3">
              <img 
                src="/src/IMG_5896.PNG" 
                alt="DRG Coaching Logo" 
                className="h-8 w-auto"
              />
              <span className="text-xl font-bold text-gray-900">
                DRG Coaching
              </span>
            </div>

            {/* Center - Navigation Links */}
            <div className="hidden md:flex items-center space-x-1">
              {[
                { id: 'home', label: 'Home' },
                { id: 'prebook', label: 'Pre‑Book' },
                { id: 'amc1', label: 'AMC 1 Course' },
                { id: 'nclex', label: 'NCLEX RN' }
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setPage(item.id as any)}
                  className={`relative px-4 py-2.5 text-sm font-medium transition-all duration-200 rounded-lg ${
                    page === item.id
                      ? 'text-purple-700 bg-purple-50'
                      : 'text-gray-600 hover:text-purple-700 hover:bg-purple-50/50'
                  }`}
                >
                  {item.label}
                  {page === item.id && (
                    <span className="absolute bottom-0 left-1/2 w-6 h-0.5 bg-purple-600 transform -translate-x-1/2 rounded-full"></span>
                  )}
                </button>
              ))}
            </div>

            {/* Right side - Auth & CTA */}
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setPage('prebook')}
                className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
              >
                Join Now
              </button>
              
              {/* Mobile menu button */}
              <button 
                type="button" 
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden ml-2 inline-flex items-center justify-center p-2 rounded-full text-gray-500 hover:text-gray-900 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
                aria-controls="mobile-menu" 
                aria-expanded={mobileMenuOpen}
              >
                <span className="sr-only">Open main menu</span>
                {mobileMenuOpen ? (
                  <svg className="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg className="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                )}
              </button>
            </div>
          </nav>
          
          {/* Mobile menu */}
          <div className={`md:hidden ${mobileMenuOpen ? 'block' : 'hidden'}`} id="mobile-menu">
            <div className="px-2 pt-2 pb-3 space-y-1 bg-white shadow-lg rounded-b-2xl">
              {[
                { id: 'home', label: 'Home' },
                { id: 'prebook', label: 'Pre‑Book' },
                { id: 'amc1', label: 'AMC 1 Course' },
                { id: 'nclex', label: 'NCLEX RN' }
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setPage(item.id as any);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full text-left px-4 py-3 text-base font-medium rounded-lg ${
                    page === item.id
                      ? 'bg-purple-50 text-purple-700'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <div className="pt-2 border-t border-gray-100">
                <button
                  onClick={() => {
                    setPage('prebook');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-center px-4 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-purple-600 hover:bg-purple-700"
                >
                  Join Now
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {page === "home" && (
        <Home
          goPrebook={() => setPage("prebook")}
          goAMC1={() => setPage("amc1")}
          goNCLEX={() => setPage("nclex")}
        />
      )}

      {page === "prebook" && (
        <PreBook
          goHome={() => setPage("home")}
          countdown={countdown}
          form={form}
          setForm={setForm}
          handlePay={handlePay}
          valid={valid}
        />
      )}

      {page === "amc1" && (
        <CourseDetail
          title="AMC 1 Preparation Course"
          description="A 12-week structured program covering theory, recalls, mock tests, and high-yield topics. Mentored by doctors practicing in Australia who have cleared AMC 1."
          features={[
            "Duration: 12 weeks + 6 months access",
            "Content: Full syllabus, theory, recalls & high-yield topics",
            "Mentors: 9+ AMC 1 cleared doctors",
            "Support: Complete guidance throughout",
            "Access: Recorded lectures on cloud",
            "Community: Telegram & WhatsApp groups",
            "Practice: Mini + full-length mock tests change this to this structire",
          ]}
          goHome={() => setPage("home")}
        />
      )}

      {page === "nclex" && (
        <CourseDetail
          title="NCLEX RN Preparation Course"
          description="An intensive 13-week program designed to help nursing graduates ace NCLEX RN with confidence. Focus on concepts, question practice, and exam-day strategies."
          features={[
            "Duration: 13 weeks + 6 months access",
            "Classes: 3 live lectures/week",
            "Modules: 5 structured modules",
            "Practice: Mock test after every module",
            "Special Prep: Dedicated sessions in the final week",
            "Grand Tests: 2 full-length tests in Week 14 & 15",
            "Access: Live + recorded lectures available anytime",
          ]}
          goHome={() => setPage("home")}
        />
      )}


      {page === "admin" && (
        <AdminDashboard />
      )}
      <Footer 
        goHome={() => setPage("home")}
        goPrebook={() => setPage("prebook")}
        goAMC1={() => setPage("amc1")}
        goNCLEX={() => setPage("nclex")}
        goAdmin={() => setPage("admin")}
      />
    </div>
  );
}

// -----------------------------
// Home page
// -----------------------------
function Home({
  goPrebook,
  goAMC1,
  goNCLEX,
}: {
  goPrebook: () => void;
  goAMC1: () => void;
  goNCLEX: () => void;
}) {
  return (
    <main>
      {/* Hero */}
      <section className="relative max-w-7xl mx-auto px-4 pt-16 pb-20 md:pt-24 md:pb-32">
        {/* Background elements */}
        <div className="absolute inset-0 overflow-hidden -z-10">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-purple-100 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob"></div>
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-blue-100 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-2000"></div>
          <div className="absolute -top-20 left-1/4 w-96 h-96 bg-yellow-100 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-4000"></div>
        </div>
        
        <div className="relative max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <div className="text-center lg:text-left">
            <div className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-white text-purple-700 shadow-sm border border-gray-100 mb-6">
              <span className="w-2 h-2 rounded-full bg-purple-500 mr-2 animate-pulse"></span>
              October Batch Enrollment Open
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight">
              <span className="block">Crack </span>
              <span className="relative inline-block">
                <span className="relative z-10">
                  <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">AMC 1</span> & 
                  <span className="bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">NCLEX RN</span>
                </span>
                <span className="absolute -bottom-1 left-0 w-full h-3 bg-yellow-100/80 -z-0 rounded-full"></span>
              </span>
              <span className="block mt-2">with Confidence</span>
            </h1>
            
            <p className="mt-6 text-lg md:text-xl text-gray-600 max-w-2xl mx-auto lg:mx-0">
              Learn from doctors who've cleared AMC and NCLEX and are now practicing in Australia. Our structured, recall‑driven approach ensures high‑yield exam preparation.
            </p>
            
            <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <button 
                onClick={goPrebook} 
                className="group relative px-8 py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium rounded-xl overflow-hidden transition-all duration-300 hover:shadow-lg hover:shadow-purple-100 hover:-translate-y-0.5"
              >
                <span className="relative z-10">Join October Batch</span>
                <span className="absolute inset-0 bg-gradient-to-r from-purple-700 to-blue-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
              </button>
              
              <a 
                href="#curriculum" 
                className="group relative px-8 py-4 bg-white text-gray-800 font-medium rounded-xl border-2 border-gray-200 hover:border-purple-200 transition-all duration-300 hover:shadow-md"
              >
                <span className="relative z-10 flex items-center justify-center">
                  <span>View Curriculum</span>
                  <svg className="w-4 h-4 ml-2 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </span>
              </a>
            </div>
            
           <div className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-sm text-gray-500">
  <div className="flex items-center">
    <div className="flex -space-x-2">
      {[
        "https://randomuser.me/api/portraits/women/44.jpg",
        "https://randomuser.me/api/portraits/men/32.jpg",
        "https://randomuser.me/api/portraits/women/65.jpg",
      ].map((img, i) => (
        <img
          key={i}
          src={img}
          alt={`Student ${i + 1}`}
          className="w-8 h-8 rounded-full border-2 border-white object-cover"
        />
      ))}
    </div>
    <span className="ml-3">Join 500+ successful students</span>
  </div>
</div>

          </div>
          
          {/* Image and Doctor Info Container */}
          <div className="relative">
            {/* Image - Moved to back */}
            <div className="relative aspect-[4/5] w-full rounded-3xl overflow-hidden shadow-2xl border-4 border-white transform rotate-1 hover:rotate-0 transition-transform duration-500 z-0">
              <img
                src="/src/mentor pics/Dr Gupta.jpg"
                alt="Dr. Rajat Gupta"
                className="w-full h-full object-cover"
              />
            </div>
            
            {/* Doctor info card - Brought to front */}
            <div className="absolute -bottom-6 -left-6 bg-white p-4 rounded-2xl shadow-lg border border-gray-100 hidden lg:block transform hover:scale-105 transition-transform duration-300 z-20">
              <div className="flex items-center">
                <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 mr-3">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Dr. Rajat Gupta</p>
                  <p className="text-xs text-gray-500">MBBS, MD (Medicine), MRCP1, AMC1</p>
                  <p className="text-xs text-gray-500">PHO (General Medicine), Queensland</p>
                </div>
              </div>
            </div>
            
            {/* Experience badge - Brought to front */}
            <div className="absolute -top-4 -right-4 bg-yellow-100 text-yellow-800 text-xs font-bold px-3 py-1.5 rounded-full shadow-md z-20">
              10+ Years Experience
            </div>
          </div>
        </div>
      </section>

      {/* About our courses */}
      <section className="max-w-6xl mx-auto px-4 py-12" id="about">
        <h2 className="text-2xl md:text-3xl font-bold">Why Choose Our Courses?</h2>
        <p className="mt-3 text-gray-600">High‑quality, structured, exam‑focused preparation designed by mentors who have walked the path. We simplify tough concepts, cover high‑yield topics, and drill recall‑style practice.</p>

        <div className="mt-8 grid md:grid-cols-2 gap-6">
          <button onClick={goAMC1} className="text-left w-full">
            <CourseCard
              title="AMC 1 Preparation Course"
              points={["12 weeks (Live) + recordings", "Theory + Recalls + High‑yield", "Mock tests with feedback", "Mentors practicing in Australia"]}
            />
          </button>
          <button onClick={goNCLEX} className="text-left w-full">
            <CourseCard
              title="NCLEX RN Preparation Course"
              points={["Duration: 13 weeks + 6 months access", "3 live lectures/week", "5 structured modules", "Mock test after every module"]}
            />
          </button>
        </div>
      </section>

      {/* Mentors */}
      <section className="max-w-7xl mx-auto px-4 py-12" id="mentors">
        <h3 className="text-2xl md:text-3xl font-bold text-center">Meet Our Mentors</h3>
        <p className="mt-2 text-gray-600 text-center max-w-3xl mx-auto">Doctors who cleared AMC/NCLEX and now practice in Australia and other countries.</p>
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-8">
          {[
            // Medicine Mentors
            { 
              name: "Dr Rajat Gupta", 
              title: "MBBS, MD (Medicine), MRCP1, AMC1\nPHO (General Medicine), Queensland\n4+ years of Work Experience in Australia",
              image: "/src/mentor pics/Dr Gupta.jpg"
            },
            { 
              name: "Dr Arushi Rana", 
              title: "MBBS, MD Med (BPT-1) Australia\nAMC 1, PLAB 1&2, UK Work Experience\nCurrently as a Registrar in Gen Med (Training)",
              image: "/src/mentor pics/Dr Arushi.png"
            },
            { 
              name: "Dr. GurIqbal Singh", 
              title: "MBBS, AMC1, MD (Medicine)\n5 Years of Experience as Consultant\nWorking in Australia",
              image: "/src/mentor pics/Dr Guriqbal.png"
            },
            { 
              name: "Dr. Gurleen", 
              title: "MBBS, AMC1, MD(PULMONARY MEDICINE)\nIDCCM,AMC1\nPHO IN ICU AUSTRALIA",
              image: "/src/mentor pics/Dr Gurleen.png"
            },
            { 
              name: "Dr Bhawya Malhotra", 
              title: "MBBS, AMC 1\nPESCI Fellowship in Emergency Medicine and Critical Care\nWorked in ObGyn for 2 years\nCurrently Working in Australia",
              image: "/src/mentor pics/Dr Bhawya.png"
            },
            { 
              name: "Dr Rinzin Choedon", 
              title: "MBBS, AMC 1\n5 Years of experience\nWorking RMO, Australia",
              image: "/src/mentor pics/Dr Rinzin.png"
            },
            { 
              name: "Dr Tarun Kumar", 
              title: "MBBS, MD (Community Medicine)\nAMC 1&2 Qualified\nWorking as RMO in Australia",
              image: "/src/mentor pics/Dr Tarun.png"
            },
            { 
              name: "Dr Divij Sharma", 
              title: "MBBS, Medicine Training\nAMC 1&2, MRCP (UK) 1&2\n2 Years of Work Experience in Australia",
              image: "/src/mentor pics/dr divij.jpg"
              // Assuming this is the correct image
            },
            { 
              name: "Dr Chinmay Trivedi", 
              title: "MBBS, CPCDM, AMC 1",
              image: "/src/mentor pics/Dr Chinmay.png"
            },
            
            // NCLEX Mentors
            { 
              name: "Dr Ankita (NCLEX Mentor)", 
              title: "B.Sc (Hons) Nursing, AIIMS, Rishikesh (2014)\nNursing Officer, LHMC, India (2019-2024)\nRegistered Nurse, Sick Kids, Canada (2025-present)",
              image: "/src/mentor pics/Dr Ankita.png"
            },
            { 
              name: "Dr Angel Varghese (NCLEX Mentor)", 
              title: "M.Sc (Nursing) Working since 2019\nAssistant Professor (Geetanjali College of Nursing)\nCleared NCLEX-RN (APHRA) 2024",
              image: "/src/mentor pics/Dr Angel.png"
            },
            { 
              name: "Dr. Suchismita Bhowmik (NCLEX Mentor)", 
              title: "Associate Professor (13+ years experience)\nPh.D in Nursing",
              image: "/src/mentor pics/Dr Suchismita.png"
            }
          ].map((mentor, i) => (
            <div key={i} className="group p-5 border rounded-3xl bg-white shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
              <div className="aspect-square rounded-2xl overflow-hidden mb-4">
                <img 
                  src={mentor.image} 
                  alt={mentor.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9Ii5jdXJyZW50Q29sb3IiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBjbGFzcz0ibHVjaWRlIGx1Y2lkZS11c2VyLXJvdW5kIj48Y2lyY2xlIGN4PSIxMiIgY3k9IjgiIHI9IjUiLz48cGF0aCBkPSJNMjAgMjFhOCA4IDAgMCAwLTE2IDAiLz48L3N2Zz4=';
                    target.className = 'w-full h-full bg-gradient-to-br from-purple-50 to-blue-50 p-6';
                  }}
                />
              </div>
              <p className="text-lg font-semibold text-gray-900 group-hover:text-purple-700 transition-colors">{mentor.name}</p>
              <p className="mt-2 text-sm text-gray-600 whitespace-pre-line leading-relaxed">{mentor.title}</p>
            </div>
          ))}
        </div>
      </section>

     
    {/* Reviews */}
<section className="max-w-6xl mx-auto px-4 py-12" id="reviews">
  <h3 className="text-2xl font-bold">What Our Students Say</h3>

  {/* Reviews in a single row */}
  <div className="mt-6 flex gap-6">
    {[
      {
        text: "I had a very positive experience with AMC by Dr. Gupta online coaching. The sessions are well-structured, exam-oriented, and delivered in a clear and concise manner. Mentors explains concepts with a practical approach that makes even difficult topics easy to understand and remember.",
        author: "Amrutha Lexmi",
        rating: 5,
      },
      {
        text: "The one thing I liked most about the class is that they are genuinely trying to help children and are not focused on business. They really want their students to succeed. They provide with good notes and the lectures are available to us in recorded format as well which we can watch and revise more than once if needed. We can ask questions freely and clear our doubts without hesitation.",
        author: "Perth Jagtap",
        rating: 4,
      },
      {
        text: "It's a must join for everyone who is preparing for AMC. Dr. Gupta and all the other Doctors are excellent, the way they concise the topics is spot on. It really helped us save a lot of time. Notes are to the point and that makes it easy for revising. A special mention to Nidhi, who is always very helpful for any general doubts we have about the classes or the process of applying. Glad I joined the classes.",
        author: "Saloni Singh",
        rating: 5,
      },
    ].map((review, i) => (
      <blockquote
        key={i}
        className="flex-1 p-5 border rounded-3xl bg-white shadow-sm text-gray-700"
      >
        “{review.text}”
        <div className="mt-3 flex items-center gap-2 text-sm text-gray-500">
          <span>{review.author}</span>
          <span className="flex">
            {[...Array(5)].map((_, starIndex) => (
              <svg
                key={starIndex}
                xmlns="http://www.w3.org/2000/svg"
                className={`h-4 w-4 ${
                  starIndex < review.rating ? "text-yellow-400" : "text-gray-300"
                }`}
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.947a1 1 0 00.95.69h4.154c.969 0 1.371 1.24.588 1.81l-3.36 2.44a1 1 0 00-.364 1.118l1.286 3.947c.3.921-.755 1.688-1.54 1.118l-3.36-2.44a1 1 0 00-1.175 0l-3.36 2.44c-.784.57-1.838-.197-1.539-1.118l1.285-3.947a1 1 0 00-.364-1.118l-3.36-2.44c-.783-.57-.38-1.81.588-1.81h4.154a1 1 0 00.95-.69l1.286-3.947z" />
              </svg>
            ))}
          </span>
        </div>
      </blockquote>
    ))}
  </div>
</section>



    </main>
  );
}

function CourseCard({ title, points }: { title: string; points: string[] }) {
  const isAMC1 = title.includes('AMC 1');
  
  return (
    <div className="group relative h-full overflow-hidden rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 hover:border-purple-100">
      {/* Decorative gradient overlay */}
      <div className={`absolute inset-0 bg-gradient-to-br ${
        isAMC1 ? 'from-purple-50 to-blue-50' : 'from-blue-50 to-cyan-50'
      } opacity-0 group-hover:opacity-100 transition-opacity duration-300`}></div>
      
      <div className="relative p-6 h-full flex flex-col">
        {/* Course title with icon */}
        <div className="flex items-start justify-between">
          <h4 className="text-xl font-bold text-gray-900 mb-4 pr-4">{title}</h4>
          <div className={`p-2 rounded-lg ${
            isAMC1 ? 'bg-purple-100 text-purple-600' : 'bg-blue-100 text-blue-600'
          }`}>
            {isAMC1 ? (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10.394 2.08a1 1 0 01.812 0l7 3.5A1 1 0 0119 6.5v6a1 1 0 01-.575.91l-7 3a1 1 0 01-.85 0l-7-3A1 1 0 013 12.5v-6a1 1 0 01.575-.911l7-3.5z" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            )}
          </div>
        </div>
        
        {/* Course points */}
        <ul className="space-y-3 flex-grow">
          {points.map((p, i) => (
            <li key={i} className="flex items-start">
              <svg className={`h-5 w-5 mr-2 mt-0.5 flex-shrink-0 ${
                isAMC1 ? 'text-purple-500' : 'text-blue-500'
              }`} fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="text-gray-700">{p}</span>
            </li>
          ))}
        </ul>
        
        {/* View details button */}
        <div className="mt-6 pt-4 border-t border-gray-100 group-hover:border-gray-200 transition-colors duration-300">
          <button className="inline-flex items-center text-sm font-medium group-hover:text-purple-600 transition-colors duration-200">
            <span>View course details</span>
            <svg className="w-4 h-4 ml-1 transform group-hover:translate-x-1 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

// -----------------------------
// Course detail pages (simple)
// -----------------------------
function CourseDetail({
  title,
  description,
  features,
  goHome,
}: {
  title: string;
  description: string;
  features: string[];
  goHome: () => void;
}) {
  return (
    <main className="max-w-4xl mx-auto px-6 py-12">
      <button 
        onClick={goHome} 
        aria-label="Back to Home"
        className="inline-flex items-center text-sm font-medium text-purple-600 hover:text-purple-700 transition-colors duration-200 group mb-6"
      >
        <svg 
          className="w-4 h-4 mr-2 transform transition-transform duration-200 group-hover:-translate-x-1" 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24" 
          xmlns="http://www.w3.org/2000/svg"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Back to Home
      </button>
      
      <div className="bg-white rounded-xl shadow-sm p-8 border border-gray-100">
        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900">{title}</h1>
        <p className="mt-4 text-lg text-gray-700 leading-relaxed">{description}</p>
        
        <h3 className="mt-8 text-xl font-semibold text-gray-900 mb-4">Course Features:</h3>
        <ul className="space-y-3 text-gray-700">
          {features.map((f, i) => (
            <li key={i} className="flex items-start">
              <svg className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>{f}</span>
            </li>
          ))}
        </ul>
        
        <div className="mt-10 flex flex-col sm:flex-row gap-4">
          <button 
            className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
            onClick={(e) => {
              e.preventDefault();
              // Scroll to prebook section or handle view details
              document.getElementById('prebook')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            View Course Details
          </button>
         <a
  href="https://drive.google.com/drive/folders/1eHjSLHllf7a5JJtocUzCEIwpZNWBuEHt"
  target="_blank"
  rel="noopener noreferrer"
  className="px-6 py-3 border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium rounded-lg transition-colors duration-200 inline-flex items-center justify-center"
>
  <svg
    className="w-5 h-5 mr-2"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
    />
  </svg>
  Download BROCHURE (PDF)
</a>

        </div>
      </div>
    </main>
  );
}

// -----------------------------
// Pre‑booking page with VSL, countdown, fee summary, form & curriculum
// -----------------------------
function PreBook({
  goHome,
  countdown,
  form,
  setForm,
  handlePay,
  valid,
}: {
  goHome: () => void;
  countdown: { days: number; hours: number; minutes: number; seconds: number };
  form: PrebookForm;
  setForm: React.Dispatch<React.SetStateAction<PrebookForm>>;
  handlePay: () => void;
  valid: boolean;
}) {
  const fees = calculateFees();
  return (
    <main>
      {/* Hero + Offer */}
      <section className="max-w-6xl mx-auto px-4 pt-8 pb-6">
        <button 
          onClick={goHome} 
          aria-label="Back to Home"
          className="group inline-flex items-center text-sm font-medium text-purple-600 hover:text-purple-700 transition-colors duration-200 mb-6"
        >
          <svg 
            className="w-4 h-4 mr-1 transform transition-transform duration-200 group-hover:-translate-x-0.5" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24" 
            xmlns="http://www.w3.org/2000/svg"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Home
        </button>
        
        <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-2xl p-6 md:p-8 border border-purple-100">
          <div className="max-w-4xl">
            <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-white text-purple-700 border border-purple-200 mb-4">
              <span className="w-2 h-2 rounded-full bg-purple-500 mr-2"></span>
              Limited Seats Available
            </div>
            
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-gray-900 leading-tight">
              Secure Your Seat for <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-600">October AMC 1 Batch</span>
            </h1>
            
            <div className="mt-6 p-4 bg-white rounded-xl border border-gray-100 shadow-sm">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-center">
                <div className="p-3">
                  <div className="text-2xl font-bold text-purple-600">₹{fees.discounted.toLocaleString()}</div>
                  <div className="text-xs text-gray-500 mt-1">After 10% OFF</div>
                </div>
                <div className="p-3 border-l border-r border-gray-100">
                  <div className="text-2xl font-bold text-blue-600">₹{fees.booking.toLocaleString()}</div>
                  <div className="text-xs text-gray-500 mt-1">Booking Amount</div>
                </div>
                <div className="p-3">
                  <div className="text-2xl font-bold text-gray-900">₹{fees.remaining.toLocaleString()}</div>
                  <div className="text-xs text-gray-500 mt-1">Balance Later</div>
                </div>
              </div>
              <div className="mt-3 text-sm text-center text-gray-600">
                <span className="line-through mr-2">₹{fees.total.toLocaleString()}</span>
                <span className="text-green-600 font-medium">Save ₹{(fees.total - fees.discounted).toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-6 grid md:grid-cols-3 gap-6">
          {/* VSL + countdown */}
          <div className="md:col-span-2">
            <div className="aspect-video rounded-3xl overflow-hidden border bg-black/5">
   <iframe
  className="w-full h-full"
  src="https://www.youtube.com/embed/53YvD4GcAus?autoplay=1&mute=1"
  title="VSL — Why this AMC 1 course works"
  frameBorder="0"
  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
  allowFullScreen
></iframe>



            </div>
            <div className="mt-4 grid sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl border bg-white">
                <p className="text-sm text-gray-500">Standard Fee</p>
                <p className="text-2xl font-bold">₹{fees.total.toLocaleString()}</p>
              </div>
              <div className="p-4 rounded-2xl border bg-white">
                <p className="text-sm text-gray-500">Early Bird Fee (10% OFF)</p>
                <p className="text-2xl font-bold">₹{fees.discounted.toLocaleString()}</p>
              </div>
              <div className="p-4 rounded-2xl border bg-white">
                <p className="text-sm text-gray-500">After Booking</p>
                <p className="text-2xl font-bold">₹{fees.remaining.toLocaleString()} due</p>
              </div>
            </div>
            <div className="mt-4 p-4 rounded-2xl bg-yellow-50 border text-sm text-yellow-900">
              <strong>Early Bird closes in:</strong>
              <div className="mt-2 flex gap-3 font-mono text-lg">
                <TimeBox label="Days" value={countdown.days} />
                <TimeBox label="Hours" value={countdown.hours} />
                <TimeBox label="Minutes" value={countdown.minutes} />
                <TimeBox label="Seconds" value={countdown.seconds} />
              </div>
            </div>
          </div>

          {/* Form & payment */}
          <div className="p-6 border rounded-3xl bg-white shadow-sm">
            <h3 className="text-xl font-semibold">Pre‑Booking (₹{fees.booking.toLocaleString()})</h3>
            <p className="text-sm text-gray-600 mt-1">Pre‑book now to unlock your discount and secure your seat.</p>

            <div className="mt-4 space-y-4">
              <label className="block">
                <span className="text-sm">Full Name</span>
                <input className="mt-1 w-full border rounded-xl p-3" placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </label>
              <label className="block">
                <span className="text-sm">Email</span>
                <input type="email" className="mt-1 w-full border rounded-xl p-3" placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </label>
              <label className="block">
                <span className="text-sm">Phone (with country code)</span>
                <input className="mt-1 w-full border rounded-xl p-3" placeholder="+91 98765 43210" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </label>
              <label className="block">
                <span className="text-sm">Exam</span>
                <select className="mt-1 w-full border rounded-xl p-3" value={form.exam} onChange={(e) => setForm({ ...form, exam: e.target.value as PrebookForm["exam"] })}>
                  <option>AMC 1</option>
                  <option>NCLEX RN</option>
                </select>
              </label>
              <label className="block">
                <span className="text-sm">How would you like to pay?</span>
                <select className="mt-1 w-full border rounded-xl p-3" value={form.paymentPlan} onChange={(e) => setForm({ ...form, paymentPlan: e.target.value as "installments" | "full" })}>
                  <option value="installments">Installments (2 × ₹23,500)</option>
                  <option value="full">Full Payment (₹47,000 by 10 Oct)</option>
                </select>
              </label>
              {form.paymentPlan === "installments" ? (
                <div className="p-3 rounded-xl bg-gray-50 text-sm text-gray-700">
                  <p>• 1st installment: ₹23,500 by <strong>10 October</strong></p>
                  <p>• 2nd installment: ₹23,500 by <strong>20 November</strong></p>
                   <h6>• a few convenience fees  <strong>may apply</strong></h6>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-gray-50 text-sm text-gray-700">
                  <p>• Full remaining ₹40,000 due by <strong>10 October</strong></p>
                  <h6>• a few convenience fees  <strong>may apply</strong></h6>
                </div>
              )}

              <label className="flex items-start gap-3 text-sm">
                <input type="checkbox" checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })} />
                <span>
                  I agree to the{' '}
                  <a href="/terms" target="_blank" rel="noopener noreferrer" className="underline text-purple-600 hover:text-purple-800">
                    Terms
                  </a>{' '}
                  and{' '}
                  <a href="/privacy" target="_blank" rel="noopener noreferrer" className="underline text-purple-600 hover:text-purple-800">
                    Privacy Policy
                  </a>.
                </span>
              </label>

              <button disabled={!valid} onClick={handlePay} className={`w-full px-5 py-3 rounded-2xl text-white ${valid ? "bg-black" : "bg-gray-400 cursor-not-allowed"}`}>
                Pay ₹{fees.booking.toLocaleString()} and Reserve Seat
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Curriculum Snapshot (locked preview) */}
      <section id="curriculum" className="max-w-6xl mx-auto px-4 py-12">
        <h3 className="text-2xl md:text-3xl font-bold">Curriculum Snapshot (Full syllabus revealed after enrollment)</h3>
        <div className="mt-6 grid md:grid-cols-2 gap-6">
          {/* OPEN */}
          <Curricle blockTitle="Weeks 1–2: Foundations" items={["Orientation, study plan", "Ethics, clinical reasoning", "Biostats and EBM basics", "High‑yield recall warm‑up"]} />

          {/* LOCKED RANGE */}
          <Curricle locked blockTitle="Weeks 3–4: Systems I" items={["Cardio • Resp", "GI • Renal", "Endocrine", "Neuro"]} />
          <Curricle locked blockTitle="Weeks 5–6: Systems II" items={["Infectious diseases", "MSK and Rheum", "Derm", "Psych"]} />
          <Curricle locked blockTitle="Weeks 7–8: Scenarios" items={["Case‑based sessions", "EM style questions", "Decision‑making drills", "Error traps"]} />
          <Curricle locked blockTitle="Weeks 9–10: Recalls + Mocks" items={["Recent recalls debrief", "Full‑length mock #1", "Full‑length mock #2", "Personalised feedback"]} />
          <Curricle locked blockTitle="Weeks 11–12: Final Mocks & Debrief" items={["Mock #3 (full length)", "Mock #4 (adaptive style)", "Personalised debrief", "Exam readiness checklist"]} />

          {/* OPEN */}
          <Curricle blockTitle="Weeks 13–14: Rapid Revision" items={["Rapid fire high‑yield", "Algorithm sheets", "Exam day strategy", "Mindset and stamina"]} />
        </div>
        <p className="text-sm text-gray-500 mt-4">Note: Detailed week‑by‑week syllabus and mentor notes unlock after you reserve your seat.</p>
      </section>

      {/* Trust strip */}
      <section className="max-w-6xl mx-auto px-4 pb-16">
        <div className="p-5 border rounded-3xl bg-white shadow-sm grid sm:grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-2xl font-bold">60+ hrs</p>
            <p className="text-gray-600 text-sm">Live teaching</p>
          </div>
          <div>
            <p className="text-2xl font-bold">Mentor‑led</p>
            <p className="text-gray-600 text-sm">Australia‑based doctors</p>
          </div>
          <div>
            <p className="text-2xl font-bold">10% OFF</p>
            <p className="text-gray-600 text-sm">With ₹5,000 pre‑book</p>
          </div>
        </div>
      </section>
    </main>
  );
}

function Curricle({ blockTitle, items, locked = false }: { blockTitle: string; items: string[]; locked?: boolean }) {
  return (
    <div className={`relative p-6 border rounded-3xl bg-white shadow-sm ${locked ? 'overflow-hidden' : ''}`}>
      {locked && (
        <div className="absolute inset-0 bg-white/70 backdrop-blur-[2px] grid place-items-center z-10">
          <div className="text-center">
            <div className="mx-auto w-10 h-10 rounded-full border grid place-items-center mb-2">🔒</div>
            <p className="font-medium">Locked preview</p>
            <p className="text-xs text-gray-600">Enroll to view full syllabus</p>
          </div>
        </div>
      )}
      <h4 className="font-semibold">{blockTitle}</h4>
      <ul className={`mt-3 space-y-2 list-disc list-inside text-gray-700 ${locked ? 'opacity-40 select-none pointer-events-none' : ''}`}>
        {items.map((x, i) => (
          <li key={i}>{x}</li>
        ))}
      </ul>
    </div>
  );
}

function TimeBox({ label, value }: { label: string; value: number }) {
  return (
    <div className="px-3 py-2 rounded-xl border bg-white text-center">
      <div className="text-2xl font-bold tabular-nums leading-none">{String(value).padStart(2, "0")}</div>
      <div className="text-[11px] uppercase tracking-wide text-gray-500">{label}</div>
    </div>
  );
}
