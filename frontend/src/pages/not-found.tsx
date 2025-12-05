import { useLocation } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileQuestion } from "lucide-react";

export default function NotFound() {
  const [, setLocation] = useLocation();
  const { language } = useLanguage();

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Card className="max-w-md p-8 text-center">
        <div className="mb-6 flex justify-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
            <FileQuestion className="h-10 w-10 text-muted-foreground" />
          </div>
        </div>
        <h1 className="mb-2 text-3xl font-bold">404</h1>
        <h2 className="mb-4 text-xl font-semibold">
          {language === "ne" ? "पृष्ठ भेटिएन" : "Page Not Found"}
        </h2>
        <p className="mb-6 text-muted-foreground">
          {language === "ne" 
            ? "तपाईंले खोज्नुभएको पृष्ठ अवस्थित छैन।"
            : "The page you are looking for does not exist."}
        </p>
        <Button
          size="lg"
          className="min-h-12"
          onClick={() => setLocation("/")}
          data-testid="button-go-home"
        >
          {language === "ne" ? "गृहपृष्ठमा जानुहोस्" : "Go to Dashboard"}
        </Button>
      </Card>
    </div>
  );
}
