import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Moon, Sun, Menu, X, Handshake } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Navigation() {
  const { isAuthenticated, user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { toast } = useToast();

  const logoutMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/auth/logout");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Logged Out",
        description: "You have been successfully logged out.",
      });
    },
    onError: (error) => {
      toast({
        title: "Logout Failed",
        description: error instanceof Error ? error.message : "An error occurred during logout",
        variant: "destructive",
      });
    },
  });

  const handleLogin = () => {
    // Scroll to login section instead of redirecting
    scrollToSection('signup');
  };

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
  };

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileMenuOpen(false);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border" data-testid="navigation">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center space-x-3" data-testid="logo">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <Handshake className="text-primary-foreground text-lg" />
            </div>
            <span className="font-serif text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Easy Care Marketing
            </span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {!isAuthenticated ? (
              <>
                <button 
                  onClick={() => scrollToSection('home')}
                  className="px-3 py-2 text-sm font-medium hover:text-primary transition-colors"
                  data-testid="nav-home"
                >
                  Home
                </button>
                <button 
                  onClick={() => scrollToSection('about')}
                  className="px-3 py-2 text-sm font-medium hover:text-primary transition-colors"
                  data-testid="nav-about"
                >
                  About
                </button>
                <button 
                  onClick={() => scrollToSection('products')}
                  className="px-3 py-2 text-sm font-medium hover:text-primary transition-colors"
                  data-testid="nav-products"
                >
                  Products
                </button>
                <button 
                  onClick={() => scrollToSection('signup')}
                  className="px-3 py-2 text-sm font-medium hover:text-primary transition-colors"
                  data-testid="nav-program"
                >
                  Join Program
                </button>
              </>
            ) : (
              <>
                <a href="/" className="px-3 py-2 text-sm font-medium hover:text-primary transition-colors" data-testid="nav-dashboard">
                  Dashboard
                </a>
                {user?.role === 'admin' && (
                  <a href="/admin" className="px-3 py-2 text-sm font-medium hover:text-primary transition-colors" data-testid="nav-admin">
                    Admin
                  </a>
                )}
              </>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-4">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={toggleTheme}
              data-testid="button-theme-toggle"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            
            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                <span className="hidden md:block text-sm text-muted-foreground">
                  Welcome, {user?.firstName || 'User'}
                </span>
                <Button 
                  variant="outline" 
                  onClick={handleLogout}
                  data-testid="button-logout"
                >
                  Logout
                </Button>
              </div>
            ) : (
              <>
                <Button 
                  variant="outline" 
                  className="hidden md:block"
                  onClick={handleLogin}
                  data-testid="button-login"
                >
                  Login
                </Button>
                <Button 
                  onClick={() => scrollToSection('signup')}
                  data-testid="button-start-earning"
                >
                  Start Earning Today
                </Button>
              </>
            )}
            
            <Button 
              variant="ghost" 
              size="icon"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="button-mobile-menu"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border bg-background/95 backdrop-blur-sm" data-testid="mobile-menu">
            <div className="px-2 pt-2 pb-3 space-y-1">
              {!isAuthenticated ? (
                <>
                  <button 
                    onClick={() => scrollToSection('home')}
                    className="block w-full text-left px-3 py-2 text-base font-medium hover:text-primary transition-colors"
                  >
                    Home
                  </button>
                  <button 
                    onClick={() => scrollToSection('about')}
                    className="block w-full text-left px-3 py-2 text-base font-medium hover:text-primary transition-colors"
                  >
                    About
                  </button>
                  <button 
                    onClick={() => scrollToSection('products')}
                    className="block w-full text-left px-3 py-2 text-base font-medium hover:text-primary transition-colors"
                  >
                    Products
                  </button>
                  <button 
                    onClick={() => scrollToSection('signup')}
                    className="block w-full text-left px-3 py-2 text-base font-medium hover:text-primary transition-colors"
                  >
                    Join Program
                  </button>
                  <div className="pt-4">
                    <Button 
                      className="w-full"
                      onClick={handleLogin}
                    >
                      Login
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <a href="/" className="block px-3 py-2 text-base font-medium hover:text-primary transition-colors">
                    Dashboard
                  </a>
                  {user?.role === 'admin' && (
                    <a href="/admin" className="block px-3 py-2 text-base font-medium hover:text-primary transition-colors">
                      Admin
                    </a>
                  )}
                  <div className="pt-4">
                    <Button 
                      variant="outline"
                      className="w-full"
                      onClick={handleLogout}
                    >
                      Logout
                    </Button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
