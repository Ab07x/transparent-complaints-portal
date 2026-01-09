import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Shield, Users, TrendingUp } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <Shield className="h-8 w-8 text-blue-600" />
              <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Complaints Portal
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/track">
                <Button variant="ghost">Track Complaint</Button>
              </Link>
              <Link href="/submit">
                <Button>Submit Complaint</Button>
              </Link>
              <Link href="/dashboard">
                <Button variant="outline">Dashboard</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Transparent Complaints &{" "}
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Compliance Portal
            </span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            A secure, transparent platform for submitting and tracking complaints.
            Built for NGOs, SMEs, and institutions committed to accountability.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Link href="/submit">
              <Button size="lg" className="text-lg px-8">
                Submit a Complaint
              </Button>
            </Link>
            <Link href="/track">
              <Button size="lg" variant="outline" className="text-lg px-8">
                Track Your Complaint
              </Button>
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <Card className="hover:shadow-lg transition-all">
            <CardHeader>
              <FileText className="h-10 w-10 text-blue-600 mb-2" />
              <CardTitle>Easy Submission</CardTitle>
              <CardDescription>
                Submit complaints anonymously or with your details in minutes
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition-all">
            <CardHeader>
              <Shield className="h-10 w-10 text-indigo-600 mb-2" />
              <CardTitle>Secure & Private</CardTitle>
              <CardDescription>
                Your data is protected with enterprise-grade security
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition-all">
            <CardHeader>
              <TrendingUp className="h-10 w-10 text-purple-600 mb-2" />
              <CardTitle>Real-time Tracking</CardTitle>
              <CardDescription>
                Track your complaint status with a unique tracking code
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition-all">
            <CardHeader>
              <Users className="h-10 w-10 text-pink-600 mb-2" />
              <CardTitle>Full Transparency</CardTitle>
              <CardDescription>
                Complete audit trail of all actions and updates
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* How It Works */}
        <Card className="mb-16">
          <CardHeader>
            <CardTitle className="text-2xl">How It Works</CardTitle>
            <CardDescription>Simple, transparent, and secure</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="bg-blue-100 text-blue-600 rounded-full w-12 h-12 flex items-center justify-center text-xl font-bold mx-auto mb-4">
                  1
                </div>
                <h3 className="font-semibold text-lg mb-2">Submit</h3>
                <p className="text-gray-600">
                  Fill out the complaint form with relevant details. Choose to remain anonymous or provide contact info.
                </p>
              </div>
              <div className="text-center">
                <div className="bg-indigo-100 text-indigo-600 rounded-full w-12 h-12 flex items-center justify-center text-xl font-bold mx-auto mb-4">
                  2
                </div>
                <h3 className="font-semibold text-lg mb-2">Track</h3>
                <p className="text-gray-600">
                  Receive a unique tracking code to monitor your complaint's progress in real-time.
                </p>
              </div>
              <div className="text-center">
                <div className="bg-purple-100 text-purple-600 rounded-full w-12 h-12 flex items-center justify-center text-xl font-bold mx-auto mb-4">
                  3
                </div>
                <h3 className="font-semibold text-lg mb-2">Resolve</h3>
                <p className="text-gray-600">
                  Our team reviews and responds to your complaint with full transparency and accountability.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* CTA */}
        <div className="text-center bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-12 text-white">
          <h2 className="text-3xl font-bold mb-4">Ready to get started?</h2>
          <p className="text-xl mb-8 text-blue-100">
            Submit your complaint now or track an existing one
          </p>
          <div className="flex justify-center gap-4">
            <Link href="/submit">
              <Button size="lg" variant="secondary" className="text-lg px-8">
                Submit Complaint
              </Button>
            </Link>
            <Link href="/track">
              <Button
                size="lg"
                variant="outline"
                className="text-lg px-8 bg-white/10 border-white text-white hover:bg-white/20"
              >
                Track Complaint
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white/80 backdrop-blur-md border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-600">
            <p>&copy; 2026 Complaints & Compliance Portal. All rights reserved.</p>
            <p className="mt-2 text-sm">
              Built with transparency, security, and accountability in mind.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
