import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Loader2, Send, CheckCircle } from "lucide-react";

export default function AffiliateApply() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [socialMedia, setSocialMedia] = useState("");
  const [contactDetails, setContactDetails] = useState("");

  const handleSubmit = async () => {
    if (!name || !email) {
      toast({ title: "Error", description: "Name and email are required.", variant: "destructive" });
      return;
    }

    setIsLoading(true);
    try {
      await apiRequest("POST", "/api/affiliate/apply", {
        name,
        email,
        socialMedia: socialMedia || undefined,
        contactDetails: contactDetails || undefined,
      });
      setSubmitted(true);
      toast({ title: "Application Submitted!", description: "We'll review your application and get back to you." });
    } catch (err: any) {
      toast({ title: "Error", description: "Failed to submit application. Please try again.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center py-12 px-4">
        <Card className="w-full max-w-md text-center" data-testid="card-application-success">
          <CardContent className="p-8 space-y-4">
            <CheckCircle className="h-16 w-16 text-profit mx-auto" />
            <h2 className="text-2xl font-bold">Application Submitted!</h2>
            <p className="text-muted-foreground">
              Thank you for applying to the PepperProp Affiliate Program. Our team will review your application and contact you shortly.
            </p>
            <Button onClick={() => setLocation("/")} data-testid="button-back-home">
              Back to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4">
      <Card className="w-full max-w-lg" data-testid="card-affiliate-apply">
        <CardHeader>
          <CardTitle className="text-2xl">Affiliate Application</CardTitle>
          <CardDescription>
            Tell us about yourself and how you plan to promote PepperProp
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Full Name *</Label>
            <Input
              id="name"
              placeholder="John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              data-testid="input-name"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email *</Label>
            <Input
              id="email"
              type="email"
              placeholder="john@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              data-testid="input-email"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="social">Social Media Channels</Label>
            <Textarea
              id="social"
              placeholder="YouTube, Twitter, Instagram, TikTok — share your channels and follower counts"
              value={socialMedia}
              onChange={(e) => setSocialMedia(e.target.value)}
              data-testid="input-social"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="contact">Contact Details</Label>
            <Textarea
              id="contact"
              placeholder="Telegram, Discord, WhatsApp, or other preferred contact methods"
              value={contactDetails}
              onChange={(e) => setContactDetails(e.target.value)}
              data-testid="input-contact"
            />
          </div>

          <Button
            className="w-full"
            onClick={handleSubmit}
            disabled={isLoading}
            data-testid="button-submit-application"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" />
                Submit Application
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
