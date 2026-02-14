import { useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useConnectionStatus } from "@/hooks/use-integration";
import { Loader2, CheckCircle2, XCircle, Search, Building2, Link2 } from "lucide-react";
import { motion } from "framer-motion";

export default function Status() {
  const [locationIdInput, setLocationIdInput] = useState("");
  const [searchId, setSearchId] = useState<string | null>(null);

  const { data: status, isLoading, isError, error } = useConnectionStatus(searchId);

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (locationIdInput.trim()) {
      setSearchId(locationIdInput.trim());
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans bg-slate-50/50">
      <Header />

      <main className="flex-1 pt-24 pb-20">
        <div className="container mx-auto px-4 md:px-6 max-w-3xl">
          <div className="text-center mb-10">
            <h1 className="text-3xl md:text-4xl font-display font-bold mb-4">Connection Status</h1>
            <p className="text-muted-foreground">
              Enter your GoHighLevel Location ID to check the health of your integration.
            </p>
          </div>

          <Card className="shadow-lg border-border/60 bg-white">
            <CardHeader>
              <CardTitle>Verify Integration</CardTitle>
              <CardDescription>
                We'll check the connectivity for both GoHighLevel and Wafeq.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCheck} className="flex gap-3 mb-8">
                <Input
                  placeholder="Enter Location ID (e.g., X7d9...)"
                  value={locationIdInput}
                  onChange={(e) => setLocationIdInput(e.target.value)}
                  className="h-12 text-lg"
                />
                <Button type="submit" size="lg" className="h-12 px-6" disabled={isLoading}>
                  {isLoading ? <Loader2 className="animate-spin w-5 h-5" /> : <Search className="w-5 h-5" />}
                </Button>
              </form>

              {searchId && isLoading && (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <Loader2 className="w-10 h-10 animate-spin mb-4 text-primary" />
                  <p>Checking connection status...</p>
                </div>
              )}

              {searchId && !isLoading && isError && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-red-50 text-red-900 border border-red-200 rounded-xl p-6 flex items-start gap-4"
                >
                  <XCircle className="w-6 h-6 shrink-0 text-red-600 mt-0.5" />
                  <div>
                    <h3 className="font-bold text-lg mb-1">Connection Not Found</h3>
                    <p>
                      We couldn't find a configuration for Location ID <strong>{searchId}</strong>. 
                      Please ensure you have installed the integration correctly.
                    </p>
                  </div>
                </motion.div>
              )}

              {status && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <div className="grid md:grid-cols-2 gap-4">
                    {/* GHL Status */}
                    <div className={`p-6 rounded-xl border ${status.isGhlConnected ? 'bg-green-50 border-green-200' : 'bg-amber-50 border-amber-200'}`}>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-white rounded-lg shadow-sm">
                            <Link2 className="w-5 h-5 text-slate-700" />
                          </div>
                          <span className="font-semibold text-lg">GoHighLevel</span>
                        </div>
                        {status.isGhlConnected ? (
                          <span className="px-3 py-1 bg-green-200 text-green-800 text-xs font-bold rounded-full uppercase tracking-wide">
                            Active
                          </span>
                        ) : (
                          <span className="px-3 py-1 bg-amber-200 text-amber-800 text-xs font-bold rounded-full uppercase tracking-wide">
                            Disconnected
                          </span>
                        )}
                      </div>
                      <p className={`text-sm ${status.isGhlConnected ? 'text-green-800' : 'text-amber-800'}`}>
                        {status.isGhlConnected 
                          ? "Access token is valid. Webhooks are receiving events."
                          : "Authorization expired or revoked. Please reconnect."}
                      </p>
                    </div>

                    {/* Wafeq Status */}
                    <div className={`p-6 rounded-xl border ${status.isWafeqConnected ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-white rounded-lg shadow-sm">
                            <Building2 className="w-5 h-5 text-blue-600" />
                          </div>
                          <span className="font-semibold text-lg">Wafeq</span>
                        </div>
                        {status.isWafeqConnected ? (
                          <span className="px-3 py-1 bg-green-200 text-green-800 text-xs font-bold rounded-full uppercase tracking-wide">
                            Connected
                          </span>
                        ) : (
                          <span className="px-3 py-1 bg-red-200 text-red-800 text-xs font-bold rounded-full uppercase tracking-wide">
                            Missing Config
                          </span>
                        )}
                      </div>
                      <p className={`text-sm ${status.isWafeqConnected ? 'text-green-800' : 'text-red-800'}`}>
                        {status.isWafeqConnected 
                          ? "API Key configured. Ready to create invoices."
                          : "API Key or Org ID missing. Please complete setup."}
                      </p>
                    </div>
                  </div>

                  <div className="mt-8 pt-6 border-t border-border/50 text-center">
                    <p className="text-muted-foreground text-sm mb-4">
                      Need to update your configuration?
                    </p>
                    <Button variant="outline">Re-authorize Application</Button>
                  </div>
                </motion.div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
