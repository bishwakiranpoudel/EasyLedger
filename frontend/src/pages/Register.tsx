import { useState } from "react";
import { useLocation } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, UserPlus, Mail, Lock, User, Building } from "lucide-react";

export default function Register() {
  const { t, language } = useLanguage();
  const { register } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    organizationName: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast({
        title: language === "ne" ? "त्रुटि" : "Error",
        description: language === "ne" ? "पासवर्ड मिलेन" : "Passwords do not match",
        variant: "destructive",
      });
      return;
    }

    if (formData.password.length < 6) {
      toast({
        title: language === "ne" ? "त्रुटि" : "Error",
        description: language === "ne" ? "पासवर्ड कम्तीमा ६ अक्षरको हुनुपर्छ" : "Password must be at least 6 characters",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        organizationName: formData.organizationName || undefined,
      });
      toast({
        title: language === "ne" ? "सफलता" : "Success",
        description: language === "ne" ? "खाता सफलतापूर्वक सिर्जना भयो" : "Account created successfully",
      });
      setLocation("/");
    } catch (error) {
      toast({
        title: language === "ne" ? "त्रुटि" : "Error",
        description:
          error instanceof Error
            ? error.message
            : language === "ne"
              ? "दर्ता गर्न सकिएन"
              : "Failed to register",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-background to-muted p-4">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="space-y-1 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <UserPlus className="h-8 w-8" />
          </div>
          <CardTitle className="text-3xl font-bold">
            {language === "ne" ? "दर्ता गर्नुहोस्" : "Register"}
          </CardTitle>
          <CardDescription>
            {language === "ne"
              ? "नयाँ खाता सिर्जना गर्नुहोस्"
              : "Create a new account"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-base">
                {language === "ne" ? "नाम" : "Name"} *
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="name"
                  type="text"
                  placeholder={language === "ne" ? "तपाईंको नाम" : "Your name"}
                  className="h-12 pl-10"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  disabled={isLoading}
                  data-testid="input-name"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-base">
                {language === "ne" ? "इमेल" : "Email"} *
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder={language === "ne" ? "तपाईंको इमेल" : "your@email.com"}
                  className="h-12 pl-10"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  disabled={isLoading}
                  data-testid="input-email"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="organizationName" className="text-base">
                {language === "ne" ? "संस्था/व्यवसायको नाम" : "Organization/Business Name"}
              </Label>
              <div className="relative">
                <Building className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="organizationName"
                  type="text"
                  placeholder={language === "ne" ? "व्यवसायको नाम (वैकल्पिक)" : "Business name (optional)"}
                  className="h-12 pl-10"
                  value={formData.organizationName}
                  onChange={(e) => setFormData({ ...formData, organizationName: e.target.value })}
                  disabled={isLoading}
                  data-testid="input-organization"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-base">
                {language === "ne" ? "पासवर्ड" : "Password"} *
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  placeholder={language === "ne" ? "कम्तीमा ६ अक्षर" : "At least 6 characters"}
                  className="h-12 pl-10"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                  disabled={isLoading}
                  data-testid="input-password"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-base">
                {language === "ne" ? "पासवर्ड पुष्टि गर्नुहोस्" : "Confirm Password"} *
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder={language === "ne" ? "पासवर्ड पुनः प्रविष्ट गर्नुहोस्" : "Re-enter password"}
                  className="h-12 pl-10"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  required
                  disabled={isLoading}
                  data-testid="input-confirm-password"
                />
              </div>
            </div>

            <Button
              type="submit"
              className="h-12 w-full text-base"
              disabled={isLoading}
              data-testid="button-register"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  {language === "ne" ? "दर्ता हुँदैछ..." : "Registering..."}
                </>
              ) : (
                <>
                  <UserPlus className="mr-2 h-5 w-5" />
                  {language === "ne" ? "दर्ता गर्नुहोस्" : "Register"}
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm">
            <p className="text-muted-foreground">
              {language === "ne" ? "पहिले नै खाता छ?" : "Already have an account?"}{" "}
              <Button
                variant="link"
                className="h-auto p-0 font-semibold"
                onClick={() => setLocation("/login")}
                data-testid="link-login"
              >
                {language === "ne" ? "लगइन गर्नुहोस्" : "Login"}
              </Button>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

