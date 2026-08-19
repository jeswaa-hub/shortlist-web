import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, FileText, Scale } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Read the ShortList Terms of Service governing your access to and use of our AI job application assistant, resume optimizer, and ATS scoring tools.",
};

const sections = [
  { id: "what-shortlist-does", title: "1. What ShortList Does" },
  { id: "eligibility", title: "2. Eligibility" },
  { id: "your-account", title: "3. Your Account" },
  { id: "user-content", title: "4. User Content" },
  { id: "accuracy-of-user-information", title: "5. Accuracy of User Information" },
  { id: "ai-generated-content", title: "6. AI-Generated Content" },
  { id: "third-party-ai-providers", title: "7. Third-Party AI Providers" },
  { id: "acceptable-use", title: "8. Acceptable Use" },
  { id: "resume-and-job-application-responsibility", title: "9. Resume and Job Application Responsibility" },
  { id: "third-party-services-and-links", title: "10. Third-Party Services and Links" },
  { id: "free-and-paid-features", title: "11. Free and Paid Features" },
  { id: "payments-and-subscriptions", title: "12. Payments and Subscriptions" },
  { id: "cancellation", title: "13. Cancellation" },
  { id: "intellectual-property", title: "14. Intellectual Property" },
  { id: "service-availability", title: "15. Service Availability" },
  { id: "disclaimer", title: "16. Disclaimer" },
  { id: "limitation-of-liability", title: "17. Limitation of Liability" },
  { id: "indemnification", title: "18. Indemnification" },
  { id: "changes-to-the-service", title: "19. Changes to the Service" },
  { id: "termination", title: "20. Termination" },
  { id: "governing-law", title: "21. Governing Law" },
  { id: "contact", title: "22. Contact" },
];

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#14213D] flex flex-col selection:bg-[#B7F34A] selection:text-[#14213D]">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#F7F6F2]/90 backdrop-blur-md border-b border-[#14213D]/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2.5 group cursor-pointer"
          >
            <img
              src="/shortlist-logo-removebg-preview.png"
              alt="ShortList Logo"
              className="h-8 w-8 transition-transform duration-200 group-hover:scale-105"
            />
            <span className="font-heading text-lg font-bold text-[#14213D] tracking-tight">
              ShortList
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/privacy"
              className="hidden sm:inline-block text-xs font-medium text-[#14213D]/70 hover:text-[#14213D] transition-colors duration-200 cursor-pointer"
            >
              Privacy Policy
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#14213D]/80 hover:text-[#14213D] bg-white/80 hover:bg-white border border-[#14213D]/10 px-3.5 py-1.5 rounded-lg shadow-sm transition-all duration-200 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        {/* Hero Title */}
        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#14213D]/5 border border-[#14213D]/10 text-xs font-semibold uppercase tracking-wider text-[#14213D]/80 mb-4">
            <Scale className="w-3.5 h-3.5 text-[#14213D]" />
            Legal Agreement
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#14213D] mb-4">
            Terms of Service
          </h1>
          <p className="text-base sm:text-lg text-[#14213D]/70 leading-relaxed">
            Welcome to <strong className="text-[#14213D]">ShortList</strong> (&ldquo;ShortList,&rdquo; &ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;). These Terms of Service govern your access to and use of the ShortList website, applications, tools, and services (collectively, the &ldquo;Service&rdquo;).
          </p>
          <div className="mt-4 p-4 rounded-xl bg-white border border-[#14213D]/10 shadow-sm text-sm text-[#14213D]/80 leading-relaxed flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#14213D] shrink-0 mt-0.5" />
            <p>
              By creating an account, accessing, or using ShortList, you agree to these Terms. If you do not agree with these Terms, please do not use the Service.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Table of Contents Sidebar */}
          <aside className="lg:col-span-4 hidden lg:block">
            <div className="sticky top-24 p-5 rounded-2xl bg-white border border-[#14213D]/10 shadow-sm">
              <div className="flex items-center gap-2 font-heading font-bold text-sm text-[#14213D] pb-3 border-b border-[#14213D]/10 mb-3">
                <FileText className="w-4 h-4 text-[#14213D]" />
                <span>Table of Contents</span>
              </div>
              <nav className="space-y-1 max-h-[calc(100vh-220px)] overflow-y-auto pr-2 text-xs">
                {sections.map((sec) => (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    className="block py-1.5 px-2 rounded-md text-[#14213D]/70 hover:text-[#14213D] hover:bg-[#14213D]/5 transition-colors duration-150 truncate cursor-pointer"
                  >
                    {sec.title}
                  </a>
                ))}
              </nav>
            </div>
          </aside>

          {/* Legal Text */}
          <article className="lg:col-span-8 bg-white border border-[#14213D]/10 rounded-2xl p-6 sm:p-10 shadow-sm space-y-10 text-sm sm:text-base text-[#14213D]/85 leading-relaxed">
            
            {/* Section 1 */}
            <section id="what-shortlist-does" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                1. What ShortList Does
              </h2>
              <p className="mb-3">
                ShortList is an AI-powered job application assistant designed to help users:
              </p>
              <ul className="list-disc pl-6 space-y-1.5 mb-4 text-[#14213D]/80">
                <li>Analyze resumes against job descriptions</li>
                <li>Identify potentially relevant keywords and skills</li>
                <li>Generate resume improvement suggestions</li>
                <li>Generate cover letters</li>
                <li>Prepare for interviews</li>
                <li>Organize job applications</li>
                <li>Store and manage resumes and application information</li>
                <li>Use other career-related tools that we may introduce</li>
              </ul>
              <p className="mb-3">ShortList is a productivity and career-assistance tool.</p>
              <div className="p-3.5 rounded-lg bg-[#14213D]/5 border-l-4 border-[#14213D] text-sm text-[#14213D] font-medium">
                ShortList does <strong>not</strong> guarantee employment, interviews, job offers, ATS acceptance, or any particular hiring outcome.
              </div>
            </section>

            {/* Section 2 */}
            <section id="eligibility" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                2. Eligibility
              </h2>
              <p className="mb-3">
                You must be legally permitted to use the Service in your jurisdiction.
              </p>
              <p className="mb-3">
                If you are under the age required to enter into a legally binding agreement in your jurisdiction, you may only use ShortList with the involvement and permission of a parent or legal guardian where required by applicable law.
              </p>
              <p>
                By using ShortList, you represent that the information you provide is accurate to the best of your knowledge.
              </p>
            </section>

            {/* Section 3 */}
            <section id="your-account" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                3. Your Account
              </h2>
              <p className="mb-3">Some features require an account.</p>
              <p className="mb-2 font-semibold text-[#14213D]">You are responsible for:</p>
              <ul className="list-disc pl-6 space-y-1 mb-4 text-[#14213D]/80">
                <li>Providing accurate account information</li>
                <li>Keeping your login credentials secure</li>
                <li>Maintaining the security of your account</li>
                <li>All activity occurring through your account</li>
              </ul>
              <p className="mb-2 font-semibold text-[#14213D]">You must not:</p>
              <ul className="list-disc pl-6 space-y-1 mb-4 text-[#14213D]/80">
                <li>Share your account in a way that violates your plan or these Terms</li>
                <li>Attempt to access another user&apos;s account</li>
                <li>Circumvent usage limits</li>
                <li>Create accounts for the purpose of abusing free usage</li>
                <li>Use automated methods to abuse or overload the Service</li>
              </ul>
              <p>If you believe your account has been compromised, you should contact us promptly.</p>
            </section>

            {/* Section 4 */}
            <section id="user-content" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                4. User Content
              </h2>
              <p className="mb-3">
                &ldquo;User Content&rdquo; means information or material you submit to ShortList, including:
              </p>
              <ul className="list-disc pl-6 space-y-1 mb-4 text-[#14213D]/80">
                <li>Resumes</li>
                <li>Job descriptions</li>
                <li>Work history</li>
                <li>Education information</li>
                <li>Skills</li>
                <li>Cover letter information</li>
                <li>Application information</li>
                <li>Interview information</li>
                <li>Other text, files, or content you provide</li>
              </ul>
              <p className="mb-3 font-semibold text-[#14213D]">You retain ownership of your User Content.</p>
              <p className="mb-3">
                By submitting User Content to ShortList, you grant us a limited license to host, process, transmit, and use that content only as reasonably necessary to:
              </p>
              <ul className="list-disc pl-6 space-y-1 mb-4 text-[#14213D]/80">
                <li>Provide the Service</li>
                <li>Process your requests</li>
                <li>Generate AI results</li>
                <li>Store your information</li>
                <li>Maintain and secure the Service</li>
                <li>Improve and troubleshoot the Service where permitted by applicable law and our Privacy Policy</li>
              </ul>
              <p className="font-medium text-[#14213D]">We do not claim ownership of your resume or other User Content.</p>
            </section>

            {/* Section 5 */}
            <section id="accuracy-of-user-information" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                5. Accuracy of User Information
              </h2>
              <p className="mb-3">
                You are responsible for the accuracy of information you provide.
              </p>
              <p className="mb-3">
                ShortList may help you improve or rewrite your resume, but you are responsible for reviewing all generated content before using it in a job application.
              </p>
              <p className="mb-2 font-semibold text-[#14213D]">You should not allow AI-generated content to introduce:</p>
              <ul className="list-disc pl-6 space-y-1 mb-4 text-[#14213D]/80">
                <li>False employment history</li>
                <li>False education</li>
                <li>False certifications</li>
                <li>False skills</li>
                <li>False achievements</li>
                <li>False professional claims</li>
                <li>Misleading information</li>
              </ul>
              <p className="font-medium text-[#14213D]">
                You are responsible for ensuring that your final application is truthful and accurate.
              </p>
            </section>

            {/* Section 6 */}
            <section id="ai-generated-content" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                6. AI-Generated Content
              </h2>
              <p className="mb-3">
                ShortList uses artificial intelligence and third-party AI technologies to provide certain features.
              </p>
              <p className="mb-2 font-semibold text-[#14213D]">AI-generated results may be:</p>
              <ul className="list-disc pl-6 space-y-1 mb-4 text-[#14213D]/80">
                <li>Incorrect</li>
                <li>Incomplete</li>
                <li>Outdated</li>
                <li>Inconsistent</li>
                <li>Unsuitable for a particular job</li>
                <li>Based on incorrect interpretations of your input</li>
              </ul>
              <p className="mb-3">
                You should independently review AI-generated content before relying on or submitting it.
              </p>
              <p className="mb-2 font-semibold text-[#14213D]">ShortList does not guarantee that:</p>
              <ul className="list-disc pl-6 space-y-1 mb-4 text-[#14213D]/80">
                <li>An ATS will assign a particular score to your resume</li>
                <li>A recruiter will approve your application</li>
                <li>A job application will pass an ATS</li>
                <li>AI-generated recommendations are professionally or legally appropriate</li>
                <li>AI-generated information is completely accurate</li>
              </ul>
              <p className="text-sm bg-[#14213D]/5 p-3.5 rounded-lg text-[#14213D]">
                Any ATS-style score provided by ShortList is an estimate intended to help you identify potential areas for improvement. It does not represent the actual proprietary score of any particular applicant tracking system.
              </p>
            </section>

            {/* Section 7 */}
            <section id="third-party-ai-providers" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                7. Third-Party AI Providers
              </h2>
              <p className="mb-3">
                To provide AI functionality, ShortList may send relevant user-provided information to third-party AI service providers.
              </p>
              <p className="mb-3">These providers may change over time.</p>
              <p className="mb-3">
                We will use providers and configurations that are intended to process information in accordance with our Privacy Policy and applicable contractual or legal requirements.
              </p>
              <p className="mb-3">
                We do not guarantee the availability of any particular AI model or provider.
              </p>
              <p>AI services may occasionally be unavailable, rate-limited, delayed, or discontinued.</p>
            </section>

            {/* Section 8 */}
            <section id="acceptable-use" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                8. Acceptable Use
              </h2>
              <p className="mb-2 font-semibold text-[#14213D]">You agree not to use ShortList to:</p>
              <ul className="list-disc pl-6 space-y-1 mb-4 text-[#14213D]/80">
                <li>Break the law</li>
                <li>Commit fraud</li>
                <li>Impersonate another person</li>
                <li>Submit intentionally false credentials</li>
                <li>Harass or deceive others</li>
                <li>Attempt unauthorized access</li>
                <li>Circumvent security controls</li>
                <li>Reverse engineer the Service except where legally permitted</li>
                <li>Scrape or copy the Service at scale without permission</li>
                <li>Abuse AI providers through automated requests</li>
                <li>Upload malicious files</li>
                <li>Upload content you do not have the right to use</li>
                <li>Interfere with the operation of ShortList</li>
                <li>Circumvent free or paid usage limits</li>
              </ul>
              <p className="font-medium text-[#14213D]">
                We may suspend or terminate accounts that violate these requirements.
              </p>
            </section>

            {/* Section 9 */}
            <section id="resume-and-job-application-responsibility" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                9. Resume and Job Application Responsibility
              </h2>
              <p className="mb-3">ShortList provides tools to assist with job applications.</p>
              <p className="mb-2 font-semibold text-[#14213D]">You are solely responsible for:</p>
              <ul className="list-disc pl-6 space-y-1 mb-4 text-[#14213D]/80">
                <li>The resume you submit</li>
                <li>The information in your applications</li>
                <li>The accuracy of your employment history</li>
                <li>The accuracy of your education</li>
                <li>Your professional claims</li>
                <li>Applications you submit</li>
                <li>Communications with employers</li>
              </ul>
              <p className="font-medium text-[#14213D]">
                ShortList is not your employer, recruiter, immigration advisor, legal advisor, or career-placement agency.
              </p>
            </section>

            {/* Section 10 */}
            <section id="third-party-services-and-links" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                10. Third-Party Services and Links
              </h2>
              <p className="mb-3">ShortList may integrate with or link to third-party services. Examples may include:</p>
              <ul className="list-disc pl-6 space-y-1 mb-4 text-[#14213D]/80">
                <li>AI providers</li>
                <li>Payment processors</li>
                <li>Authentication providers</li>
                <li>Job boards</li>
                <li>Analytics services</li>
                <li>Cloud infrastructure providers</li>
              </ul>
              <p className="mb-3">Third-party services are governed by their own terms and privacy policies.</p>
              <p>We are not responsible for third-party websites, services, content, availability, or policies.</p>
            </section>

            {/* Section 11 */}
            <section id="free-and-paid-features" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                11. Free and Paid Features
              </h2>
              <p className="mb-3">ShortList may offer free and paid features.</p>
              <p className="mb-2 font-semibold text-[#14213D]">Free features may be subject to:</p>
              <ul className="list-disc pl-6 space-y-1 mb-4 text-[#14213D]/80">
                <li>Usage limits</li>
                <li>Rate limits</li>
                <li>Storage limits</li>
                <li>AI-generation limits</li>
                <li>Other restrictions</li>
              </ul>
              <p className="mb-3">
                Paid features may be offered through subscriptions, credits, or one-time purchases.
              </p>
              <p className="mb-3">We reserve the right to modify pricing and feature availability.</p>
              <p>Where required by applicable law, we will provide notice before material changes to recurring subscription pricing.</p>
            </section>

            {/* Section 12 */}
            <section id="payments-and-subscriptions" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                12. Payments and Subscriptions
              </h2>
              <p className="mb-3">
                If paid subscriptions are introduced, payments may be processed by a third-party payment processor such as Stripe.
              </p>
              <p className="mb-3">
                Payment information may be handled directly by the payment processor rather than stored by ShortList.
              </p>
              <p>
                Subscription terms, billing intervals, cancellation procedures, refunds, and applicable taxes will be presented at checkout where applicable.
              </p>
            </section>

            {/* Section 13 */}
            <section id="cancellation" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                13. Cancellation
              </h2>
              <p className="mb-3">You may stop using ShortList at any time.</p>
              <p className="mb-3">
                If paid subscriptions are introduced, you may cancel according to the cancellation process provided in your account or at checkout.
              </p>
              <p>
                Cancellation may prevent future charges but does not necessarily provide a refund for previously processed charges unless required by applicable law or expressly stated in the applicable offer.
              </p>
            </section>

            {/* Section 14 */}
            <section id="intellectual-property" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                14. Intellectual Property
              </h2>
              <p className="mb-3">
                ShortList and its underlying technology, branding, design, software, documentation, and original content are owned by ShortList or its licensors.
              </p>
              <p className="mb-2 font-semibold text-[#14213D]">Except as expressly permitted, you may not:</p>
              <ul className="list-disc pl-6 space-y-1 mb-4 text-[#14213D]/80">
                <li>Copy the Service</li>
                <li>Resell the Service</li>
                <li>Reproduce the design</li>
                <li>Extract substantial portions of the Service</li>
                <li>Reverse engineer protected components</li>
                <li>Use our trademarks without permission</li>
              </ul>
              <p>You retain ownership of your User Content as described in these Terms.</p>
            </section>

            {/* Section 15 */}
            <section id="service-availability" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                15. Service Availability
              </h2>
              <p className="mb-3">
                We aim to keep ShortList available and reliable, but we do not guarantee uninterrupted availability.
              </p>
              <p className="mb-2 font-semibold text-[#14213D]">The Service may be temporarily unavailable because of:</p>
              <ul className="list-disc pl-6 space-y-1 mb-4 text-[#14213D]/80">
                <li>Maintenance</li>
                <li>Updates</li>
                <li>Infrastructure failures</li>
                <li>AI provider outages</li>
                <li>Security incidents</li>
                <li>Internet failures</li>
                <li>Events outside our reasonable control</li>
              </ul>
            </section>

            {/* Section 16 */}
            <section id="disclaimer" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                16. Disclaimer
              </h2>
              <p className="mb-3">
                To the maximum extent permitted by applicable law, ShortList is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis.
              </p>
              <p className="mb-2 font-semibold text-[#14213D]">We do not guarantee that the Service will:</p>
              <ul className="list-disc pl-6 space-y-1 mb-4 text-[#14213D]/80">
                <li>Always be available</li>
                <li>Always be error-free</li>
                <li>Produce accurate AI results</li>
                <li>Produce a particular ATS score</li>
                <li>Result in employment</li>
                <li>Result in interviews</li>
                <li>Increase your hiring probability</li>
                <li>Meet every user&apos;s specific requirements</li>
              </ul>
              <p className="font-medium text-[#14213D]">Career decisions remain your responsibility.</p>
            </section>

            {/* Section 17 */}
            <section id="limitation-of-liability" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                17. Limitation of Liability
              </h2>
              <p className="mb-3">
                To the maximum extent permitted by applicable law, ShortList and its operators, employees, affiliates, and service providers will not be liable for indirect, incidental, consequential, special, or punitive damages arising from your use of the Service.
              </p>
              <p className="mb-2 font-semibold text-[#14213D]">This includes losses related to:</p>
              <ul className="list-disc pl-6 space-y-1 mb-4 text-[#14213D]/80">
                <li>Employment opportunities</li>
                <li>Job applications</li>
                <li>Hiring decisions</li>
                <li>Lost data</li>
                <li>Business interruption</li>
                <li>AI-generated recommendations</li>
                <li>Third-party services</li>
              </ul>
              <p>Nothing in these Terms excludes liability that cannot legally be excluded under applicable law.</p>
            </section>

            {/* Section 18 */}
            <section id="indemnification" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                18. Indemnification
              </h2>
              <p className="mb-2 font-semibold text-[#14213D]">
                To the extent permitted by applicable law, you agree to defend and hold harmless ShortList and its operators, employees, affiliates, and service providers from claims arising from:
              </p>
              <ul className="list-disc pl-6 space-y-1 mb-4 text-[#14213D]/80">
                <li>Your violation of these Terms</li>
                <li>Your User Content</li>
                <li>Your misuse of the Service</li>
                <li>Your violation of another person&apos;s rights</li>
                <li>Your unlawful activity</li>
              </ul>
            </section>

            {/* Section 19 */}
            <section id="changes-to-the-service" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                19. Changes to the Service
              </h2>
              <p className="mb-3">We may add, remove, modify, or discontinue features.</p>
              <p className="mb-3">We may also update these Terms from time to time.</p>
              <p className="mb-3">
                When material changes are made, we may provide notice through the Service or other reasonable means.
              </p>
              <p>
                Your continued use of ShortList after the effective date of updated Terms constitutes acceptance of the updated Terms, where legally permitted.
              </p>
            </section>

            {/* Section 20 */}
            <section id="termination" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                20. Termination
              </h2>
              <p className="mb-2 font-semibold text-[#14213D]">We may suspend or terminate access if:</p>
              <ul className="list-disc pl-6 space-y-1 mb-4 text-[#14213D]/80">
                <li>You violate these Terms</li>
                <li>You abuse the Service</li>
                <li>You attempt unauthorized access</li>
                <li>Your use creates a security or operational risk</li>
                <li>Required by law</li>
              </ul>
              <p>Where appropriate and legally permitted, we may provide notice before termination.</p>
            </section>

            {/* Section 21 */}
            <section id="governing-law" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                21. Governing Law
              </h2>
              <p className="mb-3">
                The governing law and dispute-resolution provisions for ShortList should be finalized based on the legal entity operating the Service and the primary markets in which the business operates.
              </p>
              <p className="text-sm text-[#14213D]/60 italic">
                This section should be reviewed by qualified legal counsel before production launch.
              </p>
            </section>

            {/* Section 22 */}
            <section id="contact" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                22. Contact
              </h2>
              <p className="mb-3">For questions regarding these Terms, contact:</p>
              <div className="p-4 rounded-xl bg-[#14213D]/5 border border-[#14213D]/10">
                <p className="font-semibold text-[#14213D]">ShortList Support</p>
                <p className="text-sm text-[#14213D]/80 mt-1">
                  Email:{" "}
                  <a
                    href="mailto:support@shortlist-ai.com"
                    className="text-[#14213D] font-medium underline hover:text-[#14213D]/80 cursor-pointer"
                  >
                    support@shortlist-ai.com
                  </a>
                </p>
              </div>
            </section>

          </article>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#14213D]/10 py-10 bg-[#F7F6F2] text-xs text-[#14213D]/70 mt-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <img
              src="/shortlist-logo-removebg-preview.png"
              alt="ShortList"
              className="h-7 w-7"
            />
            <span className="font-heading font-bold text-[#14213D] text-sm">ShortList</span>
            <span className="text-[11px] text-[#14213D]/60">
              AI Job Application Assistant
            </span>
          </div>
          <div className="flex items-center gap-6 text-xs">
            <Link href="/" className="hover:text-[#14213D] transition-colors duration-200 cursor-pointer">
              Home
            </Link>
            <Link href="/terms" className="font-semibold text-[#14213D] cursor-pointer">
              Terms of Service
            </Link>
            <Link href="/privacy" className="hover:text-[#14213D] transition-colors duration-200 cursor-pointer">
              Privacy Policy
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
