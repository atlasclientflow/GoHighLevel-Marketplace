import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";

export default function Success() {
  return (
    <div className="min-h-screen flex flex-col font-sans bg-slate-50/50">
      <Header />

      <main className="flex-1 flex items-center justify-center py-20">
        <div className="container px-4 md:px-6 max-w-lg">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl shadow-xl border border-border p-8 md:p-12 text-center"
          >
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10 text-green-600" />
            </div>
            
            <h1 className="text-3xl font-display font-bold mb-4 text-foreground">
              Setup Successful!
            </h1>
            
            <p className="text-muted-foreground mb-8 text-lg">
              GoHighLevel has been successfully connected. Your location is now ready to sync with Wafeq.
            </p>

            <div className="space-y-4">
              <Link href="/status">
                <Button size="lg" className="w-full">
                  Verify Connection
                </Button>
              </Link>
              <Link href="/">
                <Button variant="outline" className="w-full">
                  Return Home
                </Button>
              </Link>
            </div>
            
            <div className="mt-8 pt-8 border-t border-border">
              <p className="text-sm text-muted-foreground">
                You can close this window now.
              </p>
            </div>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
