import { Link, useLocation } from "wouter";
import { Stethoscope, User, FileText, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import * as VisuallyHidden from "@radix-ui/react-visually-hidden";

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { href: "/", label: "Home", icon: Stethoscope },
    { href: "/profile", label: "My Profile", icon: User },
    { href: "/matches", label: "Find Matches", icon: Stethoscope },
    { href: "/agreement", label: "Agreements", icon: FileText },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background font-sans">
      <header className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-primary text-white p-1.5 rounded-lg">
              <Stethoscope className="h-6 w-6" />
            </div>
            <span className="text-xl font-bold text-primary font-heading tracking-tight">MedMatch</span>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.href;
              return (
                <Link key={item.href} href={item.href} className={cn(
                  "flex items-center gap-2 text-sm font-medium transition-colors hover:text-primary cursor-pointer",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}>
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
            <Button variant="outline" size="sm" className="ml-4 gap-2">
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          </nav>

          {/* Mobile Nav */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <VisuallyHidden.Root>
                <SheetTitle>Navigation Menu</SheetTitle>
                <SheetDescription>Mobile navigation links</SheetDescription>
              </VisuallyHidden.Root>
              <nav className="flex flex-col gap-4 mt-8">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location === item.href;
                  return (
                    <Link key={item.href} href={item.href} onClick={() => setIsOpen(false)} className={cn(
                      "flex items-center gap-4 p-2 rounded-md transition-colors hover:bg-muted cursor-pointer",
                      isActive ? "bg-primary/10 text-primary font-semibold" : "text-muted-foreground"
                    )}>
                      <Icon className="h-5 w-5" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      <main className="flex-1">
        {children}
      </main>

      <footer className="border-t bg-white py-12 mt-20">
        <div className="container mx-auto px-4 text-center text-muted-foreground text-sm">
          <div className="flex items-center justify-center gap-2 mb-4">
             <div className="bg-primary/10 text-primary p-1 rounded">
              <Stethoscope className="h-4 w-4" />
            </div>
            <span className="font-bold text-foreground">MedMatch</span>
          </div>
          <p>&copy; 2025 MedMatch Inc. All rights reserved.</p>
          <p className="mt-2">Connecting Physicians and Nurse Practitioners for better healthcare.</p>
        </div>
      </footer>
    </div>
  );
}
