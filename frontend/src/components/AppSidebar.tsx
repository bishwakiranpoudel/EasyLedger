import { useLocation } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarHeader,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  Users,
  ShoppingCart,
  ShoppingBag,
  Package,
  Receipt,
  CreditCard,
  FileText,
  List,
} from "lucide-react";

const menuItems = [
  { key: "dashboard", path: "/", icon: LayoutDashboard },
  { key: "parties", path: "/parties", icon: Users },
  { key: "sales", path: "/sales", icon: ShoppingCart },
  { key: "purchases", path: "/purchases", icon: ShoppingBag },
  { key: "items", path: "/items", icon: Package },
  { key: "expenses", path: "/expenses", icon: Receipt },
  { key: "payments", path: "/payments", icon: CreditCard },
  { key: "transactions", path: "/transactions", icon: List },
  { key: "reports", path: "/reports", icon: FileText },
];

export function AppSidebar() {
  const [location, setLocation] = useLocation();
  const { t, language } = useLanguage();

  return (
    <Sidebar>
      <SidebarHeader className="border-b px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <LayoutDashboard className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">HamroLedger</h2>
            <p className="text-xs text-muted-foreground">
              {language === "ne" ? "खाता व्यवस्थापन" : "Accounting System"}
            </p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = location === item.path;
                return (
                  <SidebarMenuItem key={item.path}>
                    <SidebarMenuButton
                      onClick={() => setLocation(item.path)}
                      className={`min-h-12 ${isActive ? "bg-sidebar-accent" : ""}`}
                      data-testid={`link-${item.key}`}
                    >
                      <Icon className="h-5 w-5" />
                      <span className="text-base">{t(item.key)}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
