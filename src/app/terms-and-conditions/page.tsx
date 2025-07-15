
import { type Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Terms and Conditions | Ganganagar Property',
    description: 'Read the terms and conditions for using the Ganganagar Property website. Your use of our service is subject to these terms.',
};

export default function TermsAndConditionsPage() {
    return (
        <div className="bg-background">
            <div className="container py-12 md:py-16">
                <div className="max-w-4xl mx-auto prose prose-invert prose-headings:font-headline prose-headings:text-primary prose-a:text-accent hover:prose-a:text-accent/80">
                    <h1 className="text-4xl font-bold font-headline mb-8">Terms and Conditions</h1>
                    <p className="text-sm text-muted-foreground">Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>

                    <h2 className="text-2xl font-bold font-headline mt-8">1. Introduction</h2>
                    <p>
                        Welcome to Ganganagar Property ("we", "us", "our", "Platform"). These Terms and Conditions govern your use of our website located at [Your Website URL] and any related services provided by us. By accessing or using our Platform, you agree to be bound by these Terms and Conditions and our Privacy Policy. If you do not agree with these terms, please do not use our Platform.
                    </p>

                    <h2 className="text-2xl font-bold font-headline mt-8">2. Service Description</h2>
                    <p>
                        Ganganagar Property is a real estate brokerage platform that connects individuals wishing to list properties for sale or rent ("Listers") with individuals seeking to buy or rent properties ("Seekers"). While we operate as brokers, we do not own any of the properties listed on our website. Our role is to facilitate the connection between property owners and potential buyers/renters.
                    </p>

                    <h2 className="text-2xl font-bold font-headline mt-8">3. User Obligations and Conduct</h2>
                    <p>As a user of our Platform, you agree to:</p>
                    <ul>
                        <li>Provide accurate, current, and complete information during the registration and listing process.</li>
                        <li>Maintain the security of your account and password.</li>
                        <li>Be solely responsible for all activities that occur under your account.</li>
                        <li>Not post false, misleading, fraudulent, or illegal information. This includes, but is not limited to, inaccurate property details, photos, or pricing.</li>
                        <li>Comply with all applicable local, state, national, and international laws and regulations.</li>
                        <li>Not use the Platform for any unlawful purpose or to solicit the performance of any illegal activity.</li>
                    </ul>

                    <h2 className="text-2xl font-bold font-headline mt-8">4. Disclaimers and Limitation of Liability</h2>
                    <p>
                        <strong>THIS IS A CRITICAL SECTION. PLEASE READ CAREFULLY.</strong>
                    </p>
                    
                    <h3 className="text-xl font-bold font-headline mt-6">4.1. No Responsibility for Listings</h3>
                    <p>
                        Ganganagar Property serves as an intermediary platform. We are not a direct party to any final agreement or transaction between users. <strong>No property listed on this website belongs to us in any way.</strong> We do not have control over the truth, accuracy, quality, legality, or safety of the properties listed. <strong>We are not responsible for the properties or prices listed on our website.</strong> All listings are provided by third-party users, and we do not verify, endorse, or guarantee any listing.
                    </p>

                    <h3 className="text-xl font-bold font-headline mt-6">4.2. Disclaimer of Property Value and Pricing</h3>
                    <p>
                        The prices and other financial information displayed on the Platform are provided by users and are for informational purposes only. <strong>We make no representations, warranties, or guarantees that the prices listed on our website reflect the correct or current market value of any property.</strong> Valuations are subject to market fluctuations and independent verification. Users are strongly encouraged to conduct their own due diligence, including obtaining a professional property appraisal, before entering into any transaction.
                    </p>

                    <h3 className="text-xl font-bold font-headline mt-6">4.3. "As Is" Service</h3>
                    <p>
                        The Platform and its content are provided "as is" and "as available" without any warranties of any kind, either express or implied. We do not warrant that the service will be uninterrupted, secure, or free from errors, viruses, or other harmful components.
                    </p>
                    
                    <h3 className="text-xl font-bold font-headline mt-6">4.4. Limitation of Liability</h3>
                    <p>
                        To the fullest extent permitted by law, in no event shall Ganganagar Property, its affiliates, directors, employees, or agents be liable for any indirect, incidental, special, consequential, or punitive damages, including but not limited to, loss of profits, data, use, goodwill, or other intangible losses, resulting from (i) your access to or use of or inability to access or use the Platform; (ii) any conduct or content of any third party on the Platform; (iii) any content obtained from the Platform; and (iv) unauthorized access, use, or alteration of your transmissions or content, whether based on warranty, contract, tort (including negligence), or any other legal theory, whether or not we have been informed of the possibility of such damage.
                    </p>

                    <h2 className="text-2xl font-bold font-headline mt-8">5. Intellectual Property</h2>
                    <p>
                        All content on the Platform, including text, graphics, logos, and images, is the property of Ganganagar Property or its content suppliers and is protected by intellectual property laws. By posting content on our Platform, you grant us a non-exclusive, worldwide, royalty-free, irrevocable, sub-licensable license to use, reproduce, adapt, publish, and display such content.
                    </p>

                    <h2 className="text-2xl font-bold font-headline mt-8">6. Indemnification</h2>
                    <p>
                        You agree to defend, indemnify, and hold harmless Ganganagar Property and its employees, contractors, agents, officers, and directors from and against any and all claims, damages, obligations, losses, liabilities, costs or debt, and expenses (including but not limited to attorney's fees), resulting from or arising out of a) your use and access of the Service, or b) a breach of these Terms.
                    </p>

                    <h2 className="text-2xl font-bold font-headline mt-8">7. Changes to Terms</h2>
                    <p>
                        We reserve the right, at our sole discretion, to modify or replace these Terms at any time. We will provide notice of any changes by posting the new Terms and Conditions on this page and updating the "Last updated" date. Your continued use of the Platform after any such changes constitutes your acceptance of the new Terms.
                    </p>

                    <h2 className="text-2xl font-bold font-headline mt-8">8. Governing Law</h2>
                    <p>
                        These Terms shall be governed and construed in accordance with the laws of India, without regard to its conflict of law provisions. Any disputes arising from these Terms will be subject to the exclusive jurisdiction of the courts located in Sri Ganganagar, Rajasthan.
                    </p>

                    <h2 className="text-2xl font-bold font-headline mt-8">9. Contact Us</h2>
                    <p>
                        If you have any questions about these Terms, please contact us at the details provided on our contact page.
                    </p>
                </div>
            </div>
        </div>
    );
}
