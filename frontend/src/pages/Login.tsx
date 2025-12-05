import { useState } from "react";
import { useLocation } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, LogIn, Mail, Lock } from "lucide-react";

export default function Login() {
  const { t, language } = useLanguage();
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await login(formData.email, formData.password);
      toast({
        title: language === "ne" ? "सफलता" : "Success",
        description: language === "ne" ? "सफलतापूर्वक लगइन भयो" : "Successfully logged in",
      });
      setLocation("/");
    } catch (error) {
      toast({
        title: language === "ne" ? "त्रुटि" : "Error",
        description:
          error instanceof Error
            ? error.message
            : language === "ne"
              ? "लगइन गर्न सकिएन"
              : "Failed to login",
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
            <LogIn className="h-8 w-8" />
          </div>
          <CardTitle className="text-3xl font-bold">
            {language === "ne" ? "लगइन गर्नुहोस्" : "Login"}
          </CardTitle>
          <CardDescription>
            {language === "ne"
              ? "आफ्नो खातामा लगइन गर्नुहोस्"
              : "Sign in to your account"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-base">
                {language === "ne" ? "इमेल" : "Email"}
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
              <Label htmlFor="password" className="text-base">
                {language === "ne" ? "पासवर्ड" : "Password"}
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  placeholder={language === "ne" ? "तपाईंको पासवर्ड" : "••••••••"}
                  className="h-12 pl-10"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                  disabled={isLoading}
                  data-testid="input-password"
                />
              </div>
            </div>

            <Button
              type="submit"
              className="h-12 w-full text-base"
              disabled={isLoading}
              data-testid="button-login"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  {language === "ne" ? "लगइन हुँदैछ..." : "Logging in..."}
                </>
              ) : (
                <>
                  <LogIn className="mr-2 h-5 w-5" />
                  {language === "ne" ? "लगइन गर्नुहोस्" : "Login"}
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm">
            <p className="text-muted-foreground">
              {language === "ne" ? "खाता छैन?" : "Don't have an account?"}{" "}
              <Button
                variant="link"
                className="h-auto p-0 font-semibold"
                onClick={() => setLocation("/register")}
                data-testid="link-register"
              >
                {language === "ne" ? "दर्ता गर्नुहोस्" : "Register"}
              </Button>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

