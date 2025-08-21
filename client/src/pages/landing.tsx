import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, Camera, AlertTriangle, Activity, Shield, Settings } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 pb-20">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-slate-900 dark:text-white mb-4">
            Auckland Traffic Dashboard
          </h1>
          <p className="text-xl text-slate-600 dark:text-slate-400 mb-8">
            Real-time traffic monitoring for Auckland's motorways
          </p>
          <Button 
            size="lg" 
            onClick={() => window.location.href = '/api/login'}
            className="bg-primary hover:bg-primary/90"
            data-testid="button-login"
          >
            <Shield className="w-5 h-5 mr-2" />
            Sign In to Get Started
          </Button>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-16">
          <Card className="hover:shadow-lg transition-shadow" data-testid="card-feature-cameras">
            <CardHeader>
              <Camera className="w-8 h-8 text-primary mb-2" />
              <CardTitle>Live Traffic Cameras</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                View real-time traffic camera feeds from all major Auckland motorways. 
                Check traffic conditions before you travel.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow" data-testid="card-feature-alerts">
            <CardHeader>
              <AlertTriangle className="w-8 h-8 text-amber-500 mb-2" />
              <CardTitle>Traffic Alerts</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Stay informed with real-time traffic incidents, road closures, 
                and construction updates across Auckland.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow" data-testid="card-feature-status">
            <CardHeader>
              <Activity className="w-8 h-8 text-green-500 mb-2" />
              <CardTitle>Motorway Status</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Interactive map showing the current status of all motorways with 
                color-coded indicators for open, incidents, or closed sections.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow" data-testid="card-feature-location">
            <CardHeader>
              <MapPin className="w-8 h-8 text-blue-500 mb-2" />
              <CardTitle>Auckland Focused</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Exclusively focused on Auckland area traffic monitoring including 
                SH1, SH16, SH18, and SH20 motorways.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow" data-testid="card-feature-personal">
            <CardHeader>
              <Settings className="w-8 h-8 text-purple-500 mb-2" />
              <CardTitle>Personalized Experience</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Save your favorite cameras and motorways, set refresh intervals, 
                and customize alert notifications to suit your commute.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow" data-testid="card-feature-updates">
            <CardHeader>
              <Activity className="w-8 h-8 text-indigo-500 mb-2" />
              <CardTitle>Real-time Updates</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Auto-refreshing data keeps you updated with the latest traffic 
                conditions without manual page reloads.
              </CardDescription>
            </CardContent>
          </Card>
        </div>

        {/* CTA Section */}
        <div className="text-center mt-16 p-8 bg-white dark:bg-slate-800 rounded-lg shadow-lg">
          <h2 className="text-3xl font-bold mb-4">Ready to Monitor Auckland Traffic?</h2>
          <p className="text-lg text-slate-600 dark:text-slate-400 mb-6">
            Sign in to access all features and personalize your traffic monitoring experience.
          </p>
          <Button 
            size="lg" 
            onClick={() => window.location.href = '/api/login'}
            className="bg-primary hover:bg-primary/90"
            data-testid="button-login-cta"
          >
            <Shield className="w-5 h-5 mr-2" />
            Sign In Now
          </Button>
        </div>
      </div>
    </div>
  );
}