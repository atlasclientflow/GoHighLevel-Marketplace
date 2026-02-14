import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle2, RefreshCw, ShieldCheck, Zap } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import beatLogo from "@assets/beat_logo_1771100463204.png";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col font-sans">
      <Header />
      
      <main className="flex-1 pt-16">
        {/* Hero Section */}
        <section className="relative py-20 md:py-32 overflow-hidden">
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]"></div>
          <div className="absolute top-0 right-0 -z-10 opacity-30">
            <div className="w-[600px] h-[600px] bg-blue-100 rounded-full blur-3xl translate-x-1/3 -translate-y-1/3"></div>
          </div>

          <div className="container mx-auto px-4 md:px-6">
            <div className="flex flex-col items-center text-center max-w-4xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/5 text-primary text-sm font-medium mb-6">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                  Official Integration Partner
                </span>
                <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-bold text-foreground tracking-tight leading-[1.1] mb-6">
                  Sync GoHighLevel with <br/>
                  <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    Wafeq Accounting
                  </span>
                </h1>
                <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
                  Automate your invoicing, payment syncing, and contact management. 
                  Eliminate manual data entry and keep your books perfectly balanced.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                  <Button size="lg" className="h-12 px-8 text-base">
                    Install Integration
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                  <Link href="/status">
                    <Button variant="outline" size="lg" className="h-12 px-8 text-base w-full sm:w-auto">
                      Check Connection Status
                    </Button>
                  </Link>
                </div>
              </motion.div>
            </div>

            {/* Abstract Dashboard Preview */}
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="mt-16 md:mt-24 relative mx-auto max-w-5xl"
            >
              <div className="rounded-xl bg-card border border-border shadow-2xl overflow-hidden aspect-[16/9] md:aspect-[21/9] flex items-center justify-center bg-slate-50 relative group">
                <div className="absolute inset-0 bg-gradient-to-tr from-slate-100 to-white opacity-50"></div>
                
                {/* Integration Visual */}
                <div className="relative z-10 flex items-center gap-8 md:gap-16">
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl bg-white shadow-lg flex items-center justify-center border border-border p-4">
                       {/* GHL Logo Placeholder - using BeatApp logo */}
                       <img src={beatLogo} alt="BeatApp Logo" className="w-full h-auto object-contain" />
                    </div>
                    <span className="font-medium text-slate-600">CRM Data</span>
                  </div>

                  <div className="flex flex-col items-center gap-2">
                    <div className="flex gap-1">
                      {[1,2,3].map(i => (
                        <div key={i} className={`w-2 h-2 rounded-full bg-blue-500 animate-bounce`} style={{ animationDelay: `${i * 0.1}s` }}></div>
                      ))}
                    </div>
                    <RefreshCw className="w-6 h-6 text-blue-500" />
                  </div>

                  <div className="flex flex-col items-center gap-4">
                    <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl bg-white shadow-lg flex items-center justify-center border border-border">
                       {/* Wafeq Logo Placeholder */}
                       <span className="font-bold text-2xl text-blue-600">Wafeq</span>
                    </div>
                    <span className="font-medium text-slate-600">Invoices</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Features Grid */}
        <section id="features" className="py-20 bg-muted/30">
          <div className="container mx-auto px-4 md:px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">Enterprise-Grade Features</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Built for agencies and businesses that need reliable financial data synchronization.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  icon: <RefreshCw className="w-6 h-6 text-blue-600" />,
                  title: "Real-time Sync",
                  desc: "Contacts and invoices sync instantly between platforms. No more waiting for nightly batches."
                },
                {
                  icon: <ShieldCheck className="w-6 h-6 text-blue-600" />,
                  title: "Secure & Compliant",
                  desc: "Bank-level encryption for your data. Fully compliant with regional accounting standards."
                },
                {
                  icon: <Zap className="w-6 h-6 text-blue-600" />,
                  title: "Automated Triggers",
                  desc: "Create invoices automatically when a deal moves to 'Won' stage in your pipeline."
                }
              ].map((feature, i) => (
                <motion.div
                  key={i}
                  whileHover={{ y: -5 }}
                  className="bg-card p-8 rounded-2xl shadow-sm border border-border/50 hover:shadow-md transition-all"
                >
                  <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center mb-6">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {feature.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-20">
          <div className="container mx-auto px-4 md:px-6">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <div>
                <h2 className="text-3xl md:text-4xl font-display font-bold mb-6">Simple Setup Process</h2>
                <div className="space-y-8">
                  {[
                    "Click 'Install Integration' to authorize GoHighLevel.",
                    "Log in to your Wafeq account to link your organization.",
                    "Map your custom fields and pipeline stages.",
                    "Sit back and watch your invoices generate automatically."
                  ].map((step, i) => (
                    <div key={i} className="flex gap-4">
                      <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm shrink-0">
                        {i + 1}
                      </div>
                      <p className="text-lg text-muted-foreground pt-1">{step}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-8 border border-border/50">
                {/* Visual representation of mapping fields */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-4 bg-white rounded-lg border border-border shadow-sm">
                    <span className="font-medium">Deal Stage: Closed Won</span>
                    <ArrowRight className="w-4 h-4 text-muted-foreground" />
                    <span className="font-medium text-blue-600">Action: Create Invoice</span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-white rounded-lg border border-border shadow-sm">
                    <span className="font-medium">Contact: Email</span>
                    <ArrowRight className="w-4 h-4 text-muted-foreground" />
                    <span className="font-medium text-blue-600">Client: Email Address</span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-white rounded-lg border border-border shadow-sm">
                    <span className="font-medium">Product: Name</span>
                    <ArrowRight className="w-4 h-4 text-muted-foreground" />
                    <span className="font-medium text-blue-600">Line Item: Description</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        
        {/* CTA */}
        <section className="py-20 bg-primary text-primary-foreground">
          <div className="container mx-auto px-4 md:px-6 text-center">
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-6">Ready to streamline your finances?</h2>
            <p className="text-blue-100 text-lg max-w-2xl mx-auto mb-8">
              Join thousands of businesses using ConnectFlow to integrate their CRM and Accounting.
            </p>
            <Button size="lg" variant="secondary" className="h-12 px-8 text-primary font-bold">
              Start Integration Now
            </Button>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
