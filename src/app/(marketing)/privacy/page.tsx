import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Lock, FileText } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Learn how ShortList collects, uses, stores, and protects your private resume, application details, and personal data.",
};

const sections = [
  { id: "information-we-collect", title: "1. Information We Collect" },
  { id: "resume-information", title: "2. Resume Information" },
  { id: "job-application-information", title: "3. Job Application Information" },
  { id: "ai-generated-information", title: "4. AI-Generated Information" },
  { id: "device-and-usage-information", title: "5. Device and Usage Information" },
  { id: "cookies-and-similar-technologies", title: "6. Cookies and Similar Technologies" },
  { id: "how-we-use-information", title: "7. How We Use Information" },
  { id: "ai-processing", title: "8. AI Processing" },
  { id: "third-party-service-providers", title: "9. Third-Party Service Providers" },
  { id: "payment-information", title: "10. Payment Information" },
  { id: "how-we-share-information", title: "11. How We Share Information" },
  { id: "data-retention", title: "12. Data Retention" },
  { id: "account-deletion", title: "13. Account Deletion" },
  { id: "data-security", title: "14. Data Security" },
  { id: "user-responsibility", title: "15. User Responsibility" },
  { id: "international-data-transfers", title: "16. International Data Transfers" },
  { id: "childrens-privacy", title: "17. Children's Privacy" },
  { id: "your-privacy-rights", title: "18. Your Privacy Rights" },
  { id: "california-privacy-rights", title: "19. California Privacy Rights" },
  { id: "european-and-uk-privacy-rights", title: "20. European & UK Privacy Rights" },
  { id: "automated-decision-making", title: "21. Automated Decision-Making" },
  { id: "third-party-links", title: "22. Third-Party Links" },
  { id: "changes-to-privacy-policy", title: "23. Changes to This Privacy Policy" },
  { id: "contact-us", title: "24. Contact Us" },
  { id: "product-commitment", title: "25. Important Product Commitment" },
];

export default function PrivacyPolicyPage() {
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
              href="/terms"
              className="hidden sm:inline-block text-xs font-medium text-[#14213D]/70 hover:text-[#14213D] transition-colors duration-200 cursor-pointer"
            >
              Terms of Service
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
            <Lock className="w-3.5 h-3.5 text-[#14213D]" />
            Privacy & Data Protection
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#14213D] mb-4">
            Privacy Policy
          </h1>
          <p className="text-base sm:text-lg text-[#14213D]/70 leading-relaxed">
            This Privacy Policy explains how <strong className="text-[#14213D]">ShortList</strong> (&ldquo;ShortList,&rdquo; &ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;) collects, uses, stores, and protects information when you use our website, applications, tools, and services (collectively, the &ldquo;Service&rdquo;).
          </p>
          <div className="mt-4 p-4 rounded-xl bg-white border border-[#14213D]/10 shadow-sm text-sm text-[#14213D]/80 leading-relaxed flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#14213D] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[#14213D] mb-1">Your privacy is fundamental to us</p>
              <p>
                ShortList is an AI-powered job application assistant that processes resumes, job descriptions, and career-related information. We take the privacy and security of this information seriously.
              </p>
            </div>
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
            <section id="information-we-collect" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                1. Information We Collect
              </h2>
              <p className="mb-3">
                Depending on how you use ShortList, we may collect the following categories of information:
              </p>
              <div className="bg-[#F7F6F2] p-4 rounded-xl border border-[#14213D]/5 mb-3">
                <h3 className="font-heading font-semibold text-sm text-[#14213D] mb-2">1.1 Account Information</h3>
                <p className="text-sm mb-2">When you create an account, we may collect:</p>
                <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-[#14213D]/80 mb-2">
                  <li>Name</li>
                  <li>Email address</li>
                  <li>Authentication information</li>
                  <li>Account preferences</li>
                  <li>Subscription information</li>
                </ul>
                <p className="text-xs text-[#14213D]/70">
                  If you sign in through a third-party authentication provider, we may receive information provided by that provider according to your authorization and its privacy policy.
                </p>
              </div>
            </section>

            {/* Section 2 */}
            <section id="resume-information" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                2. Resume Information
              </h2>
              <p className="mb-3">
                When you upload a resume, we may process information contained in the file, including:
              </p>
              <ul className="list-disc pl-6 space-y-1 mb-4 text-[#14213D]/80">
                <li>Name</li>
                <li>Contact information</li>
                <li>Employment history</li>
                <li>Education</li>
                <li>Skills</li>
                <li>Certifications</li>
                <li>Professional experience</li>
                <li>Projects</li>
                <li>Professional summaries</li>
                <li>Other information contained in your resume</li>
              </ul>
              <p>We process this information solely to provide the features you request.</p>
            </section>

            {/* Section 3 */}
            <section id="job-application-information" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                3. Job Application Information
              </h2>
              <p className="mb-3">You may provide:</p>
              <ul className="list-disc pl-6 space-y-1 mb-4 text-[#14213D]/80">
                <li>Job titles</li>
                <li>Company names</li>
                <li>Job descriptions</li>
                <li>Job requirements</li>
                <li>Application status</li>
                <li>Notes</li>
                <li>Interview information</li>
                <li>Other job-search information</li>
              </ul>
              <p>We use this information to provide application-management and AI features.</p>
            </section>

            {/* Section 4 */}
            <section id="ai-generated-information" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                4. AI-Generated Information
              </h2>
              <p className="mb-3">
                When you use AI features, ShortList may generate and store:
              </p>
              <ul className="list-disc pl-6 space-y-1 mb-4 text-[#14213D]/80">
                <li>ATS-style analysis</li>
                <li>Matching skills</li>
                <li>Missing keywords</li>
                <li>Resume recommendations</li>
                <li>Rewritten resume content</li>
                <li>Professional summaries</li>
                <li>Cover letters</li>
                <li>Interview questions</li>
                <li>Other AI-generated career assistance</li>
              </ul>
              <p>These outputs may be associated with your account.</p>
            </section>

            {/* Section 5 */}
            <section id="device-and-usage-information" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                5. Device and Usage Information
              </h2>
              <p className="mb-3">
                We may automatically collect limited technical information, such as:
              </p>
              <ul className="list-disc pl-6 space-y-1 mb-4 text-[#14213D]/80">
                <li>IP address</li>
                <li>Browser type</li>
                <li>Device type</li>
                <li>Operating system</li>
                <li>Approximate usage information</li>
                <li>Pages visited</li>
                <li>Feature usage</li>
                <li>Error information</li>
                <li>Timestamps</li>
              </ul>
              <p>We use this information to operate, secure, troubleshoot, and improve the Service.</p>
            </section>

            {/* Section 6 */}
            <section id="cookies-and-similar-technologies" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                6. Cookies and Similar Technologies
              </h2>
              <p className="mb-3">ShortList may use cookies and similar technologies for:</p>
              <ul className="list-disc pl-6 space-y-1 mb-4 text-[#14213D]/80">
                <li>Authentication</li>
                <li>Security</li>
                <li>Remembering preferences</li>
                <li>Analytics</li>
                <li>Understanding how users interact with the Service</li>
                <li>Improving functionality</li>
              </ul>
              <p>Where legally required, we will provide appropriate choices regarding non-essential cookies.</p>
            </section>

            {/* Section 7 */}
            <section id="how-we-use-information" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                7. How We Use Information
              </h2>
              <p className="mb-4">We may use information to:</p>
              
              <div className="space-y-4">
                <div className="p-3.5 rounded-lg bg-[#F7F6F2] border border-[#14213D]/5">
                  <h3 className="font-semibold text-[#14213D] mb-1">Provide the Service</h3>
                  <p className="text-xs sm:text-sm text-[#14213D]/80">
                    Including resume analysis, ATS-style scoring, AI generation, cover letter creation, resume improvements, application tracking, authentication, and file storage.
                  </p>
                </div>

                <div className="p-3.5 rounded-lg bg-[#F7F6F2] border border-[#14213D]/5">
                  <h3 className="font-semibold text-[#14213D] mb-1">Improve the Service</h3>
                  <p className="text-xs sm:text-sm text-[#14213D]/80">
                    Using aggregated or appropriately protected information to understand product usage, fix errors, improve usability and reliability, and develop new features.
                  </p>
                </div>

                <div className="p-3.5 rounded-lg bg-[#F7F6F2] border border-[#14213D]/5">
                  <h3 className="font-semibold text-[#14213D] mb-1">Security</h3>
                  <p className="text-xs sm:text-sm text-[#14213D]/80">
                    Detecting abuse, preventing fraud, protecting accounts, preventing unauthorized access, and maintaining system security.
                  </p>
                </div>

                <div className="p-3.5 rounded-lg bg-[#F7F6F2] border border-[#14213D]/5">
                  <h3 className="font-semibold text-[#14213D] mb-1">Communications</h3>
                  <p className="text-xs sm:text-sm text-[#14213D]/80">
                    Sending account-related messages, providing important service notices, responding to support requests, and sending product communications where legally permitted (with unsubscribe options where required by law).
                  </p>
                </div>
              </div>
            </section>

            {/* Section 8 */}
            <section id="ai-processing" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                8. AI Processing
              </h2>
              <p className="mb-3">
                ShortList uses third-party AI providers to provide AI-powered features. Depending on the feature and provider, information may be transmitted to an AI provider for processing.
              </p>
              
              {/* Flowchart banner */}
              <div className="my-4 p-4 rounded-xl bg-[#14213D] text-white flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm font-mono">
                <span className="bg-white/10 px-3 py-1.5 rounded-lg">Resume + Job Description</span>
                <span>&rarr;</span>
                <span className="bg-[#B7F34A] text-[#14213D] font-bold px-3 py-1.5 rounded-lg">Secure AI Provider</span>
                <span>&rarr;</span>
                <span className="bg-white/10 px-3 py-1.5 rounded-lg">Tailored ShortList Output</span>
              </div>

              <p className="mb-3">
                We aim to use AI providers and configurations appropriate for handling user-requested processing. AI providers may have their own privacy policies, security practices, retention policies, and data-processing terms.
              </p>
              <div className="p-3.5 rounded-lg bg-[#14213D]/5 border-l-4 border-[#14213D] text-sm text-[#14213D] font-medium">
                We will not intentionally use your resume or private application information to train a general-purpose AI model unless such use is permitted under our applicable agreements and disclosed to you as required by law.
              </div>
            </section>

            {/* Section 9 */}
            <section id="third-party-service-providers" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                9. Third-Party Service Providers
              </h2>
              <p className="mb-3">We may use third-party providers for:</p>
              <ul className="list-disc pl-6 space-y-1 mb-4 text-[#14213D]/80">
                <li>Hosting</li>
                <li>Database infrastructure</li>
                <li>File storage</li>
                <li>Authentication</li>
                <li>AI processing</li>
                <li>Payment processing</li>
                <li>Analytics</li>
                <li>Security</li>
                <li>Email delivery</li>
                <li>Error monitoring</li>
              </ul>
              <p className="mb-3">
                Potential services may include Vercel, Convex, Google Gemini, OpenRouter, Groq, Cloudflare, Stripe, and authentication providers. The actual providers used may change as ShortList develops.
              </p>
              <p>Third parties process information according to their own terms and applicable agreements with ShortList.</p>
            </section>

            {/* Section 10 */}
            <section id="payment-information" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                10. Payment Information
              </h2>
              <p className="mb-3">
                If paid features are introduced, payment processing may be handled by a third-party processor such as Stripe.
              </p>
              <p className="mb-3 font-semibold text-[#14213D]">
                We do not store complete credit card numbers on our own servers.
              </p>
              <p>Payment providers collect and process payment information according to their own privacy policies.</p>
            </section>

            {/* Section 11 */}
            <section id="how-we-share-information" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                11. How We Share Information
              </h2>
              <div className="p-3.5 rounded-lg bg-[#14213D]/5 border-l-4 border-[#14213D] text-sm text-[#14213D] font-semibold mb-4">
                We do not sell your resume or personal information simply because you use ShortList.
              </div>
              <p className="mb-3">
                We may share information with service providers when necessary to operate the Service (e.g. AI providers, database hosting, secure authentication, payment processing).
              </p>
              <p className="mb-2 font-semibold text-[#14213D]">We may also disclose information:</p>
              <ul className="list-disc pl-6 space-y-1 text-[#14213D]/80">
                <li>When required by law</li>
                <li>To respond to valid legal requests</li>
                <li>To protect rights, safety, and security</li>
                <li>To investigate fraud or abuse</li>
                <li>In connection with a business transfer, merger, acquisition, or sale of assets</li>
              </ul>
            </section>

            {/* Section 12 */}
            <section id="data-retention" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                12. Data Retention
              </h2>
              <p className="mb-3">
                We retain information only for as long as reasonably necessary for providing the Service, maintaining your account, meeting legal obligations, resolving disputes, preventing fraud, and maintaining security.
              </p>
              <p>
                You may request deletion of your account and applicable personal information, subject to legal or legitimate retention requirements.
              </p>
            </section>

            {/* Section 13 */}
            <section id="account-deletion" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                13. Account Deletion
              </h2>
              <p className="mb-3">
                You may request deletion of your ShortList account. Depending on the deletion process, this may result in deletion of account information, resumes, application records, AI results, and stored files.
              </p>
              <p className="text-xs sm:text-sm text-[#14213D]/70">
                Some information may need to be retained where required by law or reasonably necessary for security, fraud prevention, accounting, or dispute resolution.
              </p>
            </section>

            {/* Section 14 */}
            <section id="data-security" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                14. Data Security
              </h2>
              <p className="mb-3">
                We use reasonable technical and organizational safeguards intended to protect personal information, including HTTPS/TLS encryption, authentication, access controls, server-side API keys, database authorization, rate limiting, secure environment variables, and abuse prevention.
              </p>
              <p className="text-xs sm:text-sm text-[#14213D]/70">
                However, no online service can guarantee absolute security. You should avoid uploading sensitive personal information that is not required for career applications.
              </p>
            </section>

            {/* Section 15 */}
            <section id="user-responsibility" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                15. User Responsibility
              </h2>
              <p className="mb-3">
                You are responsible for ensuring that you have the right to upload information to ShortList. For example, you should not upload another person&apos;s private resume without appropriate authorization.
              </p>
              <p>
                You should also review your resume and generated application materials before sending them to an employer.
              </p>
            </section>

            {/* Section 16 */}
            <section id="international-data-transfers" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                16. International Data Transfers
              </h2>
              <p className="mb-3">
                ShortList may use service providers located in countries different from your own. As a result, your information may be processed internationally.
              </p>
              <p>
                Where required by applicable law, we will take appropriate measures for international data transfers.
              </p>
            </section>

            {/* Section 17 */}
            <section id="childrens-privacy" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                17. Children&apos;s Privacy
              </h2>
              <p className="mb-3">
                ShortList is designed for people seeking employment and is not directed toward children. We do not knowingly collect personal information from children where prohibited by applicable law.
              </p>
              <p>
                If you believe a child has provided personal information to us, please contact us so that we can take appropriate action.
              </p>
            </section>

            {/* Section 18 */}
            <section id="your-privacy-rights" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                18. Your Privacy Rights
              </h2>
              <p className="mb-3">
                Depending on where you live, you may have rights regarding your personal information, including rights to access, correct, delete, copy, object to, or restrict certain processing, as well as withdraw consent or opt out of marketing.
              </p>
            </section>

            {/* Section 19 */}
            <section id="california-privacy-rights" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                19. California Privacy Rights
              </h2>
              <p className="mb-3">
                If you are a California resident, California privacy laws may provide additional rights regarding access, deletion, correction, and disclosures about personal information. ShortList does not sell personal information as a business model.
              </p>
            </section>

            {/* Section 20 */}
            <section id="european-and-uk-privacy-rights" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                20. European and UK Privacy Rights
              </h2>
              <p className="mb-3">
                If ShortList is offered to users in jurisdictions covered by GDPR or UK GDPR, users may have rights relating to access, rectification, erasure, restriction, portability, objection, and consent withdrawal.
              </p>
            </section>

            {/* Section 21 */}
            <section id="automated-decision-making" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                21. Automated Decision-Making
              </h2>
              <p className="mb-3">
                ShortList may use AI to generate resume analyses, compatibility estimates, and recommendations. These outputs are intended as career assistance and should not be treated as final employment decisions.
              </p>
              <p>ShortList does not make hiring decisions on behalf of employers.</p>
            </section>

            {/* Section 22 */}
            <section id="third-party-links" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                22. Third-Party Links
              </h2>
              <p>
                ShortList may link to third-party websites. We are not responsible for the privacy practices of third-party websites and recommend reviewing their privacy policies.
              </p>
            </section>

            {/* Section 23 */}
            <section id="changes-to-privacy-policy" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                23. Changes to This Privacy Policy
              </h2>
              <p>
                We may update this Privacy Policy as ShortList evolves. If material changes are made, we may provide notice through the Service or another appropriate method.
              </p>
            </section>

            {/* Section 24 */}
            <section id="contact-us" className="scroll-mt-24">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#14213D] mb-4 pb-2 border-b border-[#14213D]/10">
                24. Contact Us
              </h2>
              <p className="mb-3">For privacy questions, requests, or concerns:</p>
              <div className="p-4 rounded-xl bg-[#14213D]/5 border border-[#14213D]/10 space-y-2">
                <div>
                  <p className="font-semibold text-[#14213D]">ShortList Privacy Team</p>
                  <p className="text-sm text-[#14213D]/80">
                    Email:{" "}
                    <a
                      href="mailto:privacy@shortlist-ai.com"
                      className="text-[#14213D] font-medium underline hover:text-[#14213D]/80 cursor-pointer"
                    >
                      privacy@shortlist-ai.com
                    </a>
                  </p>
                </div>
                <div className="pt-2 border-t border-[#14213D]/10">
                  <p className="font-semibold text-[#14213D]">ShortList Support</p>
                  <p className="text-sm text-[#14213D]/80">
                    Email:{" "}
                    <a
                      href="mailto:support@shortlist-ai.com"
                      className="text-[#14213D] font-medium underline hover:text-[#14213D]/80 cursor-pointer"
                    >
                      support@shortlist-ai.com
                    </a>
                  </p>
                </div>
              </div>
            </section>

            {/* Section 25 */}
            <section id="product-commitment" className="scroll-mt-24">
              <div className="p-6 rounded-2xl bg-[#14213D] text-white">
                <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#B7F34A] mb-3">
                  25. Important Product Commitment
                </h2>
                <blockquote className="text-lg sm:text-xl font-heading font-semibold text-white mb-4 border-l-2 border-[#B7F34A] pl-4">
                  &ldquo;Your resume belongs to you.&rdquo;
                </blockquote>
                <p className="text-sm sm:text-base text-white/80 leading-relaxed mb-3">
                  We aim to use your information to provide the features you request, protect your account, operate the Service, and improve ShortList responsibly.
                </p>
                <p className="text-sm sm:text-base text-white/80 leading-relaxed">
                  We do not want the core business model to depend on selling users&apos; resumes or private job-search information.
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
            <Link href="/terms" className="hover:text-[#14213D] transition-colors duration-200 cursor-pointer">
              Terms of Service
            </Link>
            <Link href="/privacy" className="font-semibold text-[#14213D] cursor-pointer">
              Privacy Policy
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
