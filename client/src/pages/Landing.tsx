import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import Navigation from "@/components/Navigation";
import EarningsCalculator from "@/components/EarningsCalculator";
import ProductCard from "@/components/ProductCard";
import CommissionTiers from "@/components/CommissionTiers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { affiliateRegistrationSchema } from "@shared/schema";
import type { AffiliateRegistration } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Rocket,
  Play,
  Percent,
  Clock,
  Coins,
  Medal,
  Crown,
  Check,
  ChartLine,
  ShoppingCart,
  Users,
  DollarSign,
  ArrowUp,
  Trophy,
  Mail,
  Phone,
  MessageCircle,
  Star,
  Plus,
  Grid3x3,
  Handshake,
  Facebook,
  Twitter,
  Linkedin,
  Instagram,
  Inbox
} from "lucide-react";

export default function Landing() {
  const { toast } = useToast();
  const [activeCategory, setActiveCategory] = useState("All Products");

  // Queries for public data
  const { data: statistics = {
    totalAffiliates: 0,
    totalSales: 0,
    totalCommissions: 0,
    avgMonthlyEarnings: 0
  } } = useQuery({
    queryKey: ["/api/statistics"],
  });

  const { data: topPerformers = [] } = useQuery({
    queryKey: ["/api/top-performers"],
  });

  const { data: products = [] } = useQuery({
    queryKey: ["/api/products"],
  });

  // Registration form
  const registrationForm = useForm<AffiliateRegistration>({
    resolver: zodResolver(affiliateRegistrationSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      username: "",
      phone: "",
      password: "",
      confirmPassword: "",
      referralCode: "",
      terms: false,
    },
  });

  // Login form
  const loginForm = useForm({
    defaultValues: {
      email: "",
      password: "",
      remember: false,
    },
  });

  const onRegister = async (data: AffiliateRegistration) => {
    try {
      await apiRequest("POST", "/api/auth/register", data);
      toast({
        title: "Registration Successful!",
        description: "Your affiliate account has been created. You can now log in.",
      });
      registrationForm.reset();
    } catch (error) {
      toast({
        title: "Registration Failed",
        description: error instanceof Error ? error.message : "An error occurred during registration",
        variant: "destructive",
      });
    }
  };

  const loginMutation = useMutation({
    mutationFn: async (data: { email: string; password: string }) => {
      return apiRequest("POST", "/api/auth/login", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Login Successful!",
        description: "Welcome back to Easy Care Marketing.",
      });
    },
    onError: (error) => {
      toast({
        title: "Invalid",
        description: "Please check your email and password",
        variant: "destructive",
      });
    },
  });

  const onLogin = (data: { email: string; password: string }) => {
    loginMutation.mutate(data);
  };

  const categories = ["All Products", "Health & Wellness", "Beauty & Care", "Supplements", "Equipment"];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navigation />
      
      <main className="pt-16">
        {/* Hero Section */}
        <section id="home" className="relative py-20 lg:py-32 overflow-hidden" data-testid="hero-section">
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-5">
            <div 
              className="absolute inset-0" 
              style={{
                backgroundImage: "radial-gradient(circle at 25% 25%, hsl(var(--primary)) 2px, transparent 2px)",
                backgroundSize: "40px 40px"
              }}
            />
          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              {/* Hero Content */}
              <div className="text-center lg:text-left">
                <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
                  Turn Your{" "}
                  <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                    Network
                  </span>{" "}
                  Into Income
                </h1>
                <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto lg:mx-0">
                  Join thousands of successful affiliates earning up to 22% commission with Easy Care Marketing.
                  No investment required, flexible work schedule, unlimited earning potential.
                </p>

                {/* Key Benefits */}
                <div className="flex flex-wrap justify-center lg:justify-start gap-4 mb-8">
                  <Badge variant="secondary" className="flex items-center space-x-2 px-4 py-2" data-testid="benefit-commission">
                    <Percent className="h-4 w-4" />
                    <span>Up to 22% Commission</span>
                  </Badge>
                  <Badge variant="secondary" className="flex items-center space-x-2 px-4 py-2" data-testid="benefit-flexible">
                    <Clock className="h-4 w-4" />
                    <span>Flexible Work</span>
                  </Badge>
                  <Badge variant="secondary" className="flex items-center space-x-2 px-4 py-2" data-testid="benefit-investment">
                    <Coins className="h-4 w-4" />
                    <span>No Investment</span>
                  </Badge>
                </div>

                {/* CTAs */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                  <Button size="lg" className="px-8 py-4" data-testid="button-join-program">
                    <Rocket className="mr-2 h-5 w-5" />
                    Join Our Affiliate Program
                  </Button>
                  <Button size="lg" variant="outline" className="px-8 py-4" data-testid="button-learn-more">
                    <Play className="mr-2 h-5 w-5" />
                    Learn More
                  </Button>
                </div>
              </div>

              {/* Earnings Calculator */}
              <EarningsCalculator />
            </div>
          </div>
        </section>

        {/* Statistics Dashboard */}
        <section className="py-16 bg-muted/30" data-testid="statistics-section">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="font-serif text-3xl lg:text-4xl font-bold mb-4">Platform Statistics</h2>
              <p className="text-lg text-muted-foreground">Real-time data from our growing affiliate community</p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
              <Card className="text-center" data-testid="stat-affiliates">
                <CardContent className="p-6">
                  <div className="text-3xl font-bold text-primary mb-1">
                    {statistics?.totalAffiliates?.toLocaleString() || "12,847"}
                  </div>
                  <div className="text-sm text-muted-foreground">Total Affiliates</div>
                  <div className="text-xs text-green-600 mt-2">
                    <ArrowUp className="inline h-3 w-3 mr-1" />
                    +23% this month
                  </div>
                </CardContent>
              </Card>

              <Card className="text-center" data-testid="stat-sales">
                <CardContent className="p-6">
                  <div className="text-3xl font-bold text-primary mb-1">
                    {statistics?.totalSales?.toLocaleString() || "284,951"}
                  </div>
                  <div className="text-sm text-muted-foreground">Products Sold</div>
                  <div className="text-xs text-green-600 mt-2">
                    <ArrowUp className="inline h-3 w-3 mr-1" />
                    +18% this month
                  </div>
                </CardContent>
              </Card>

              <Card className="text-center" data-testid="stat-commissions">
                <CardContent className="p-6">
                  <div className="text-3xl font-bold text-primary mb-1">
                    ${statistics?.totalCommissions || "2.8M"}
                  </div>
                  <div className="text-sm text-muted-foreground">Commissions Paid</div>
                  <div className="text-xs text-green-600 mt-2">
                    <ArrowUp className="inline h-3 w-3 mr-1" />
                    +31% this month
                  </div>
                </CardContent>
              </Card>

              <Card className="text-center" data-testid="stat-earnings">
                <CardContent className="p-6">
                  <div className="text-3xl font-bold text-primary mb-1">
                    ${statistics?.avgMonthlyEarnings || "1,847"}
                  </div>
                  <div className="text-sm text-muted-foreground">Avg Monthly Earnings</div>
                  <div className="text-xs text-green-600 mt-2">
                    <ArrowUp className="inline h-3 w-3 mr-1" />
                    +12% this month
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Top Performer Spotlight */}
            {topPerformers && topPerformers.length > 0 && (
              <Card data-testid="top-performer-spotlight">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Trophy className="mr-2 h-5 w-5" />
                    Top Performer Spotlight
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-3 gap-6">
                    <div className="text-center">
                      <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-full mx-auto mb-4 flex items-center justify-center text-2xl font-bold text-white">
                        {topPerformers[0]?.initials || "SM"}
                      </div>
                      <div className="font-semibold" data-testid="top-performer-name">
                        {topPerformers[0]?.name || "Sarah Martinez"}
                      </div>
                      <div className="text-sm text-muted-foreground capitalize">
                        {topPerformers[0]?.level || "Gold"} Level Affiliate
                      </div>
                      <div className="text-lg font-bold text-primary mt-2" data-testid="top-performer-earnings">
                        ${topPerformers[0]?.totalCommissions || "8,420"}
                      </div>
                      <div className="text-xs text-muted-foreground">This Month</div>
                    </div>
                    <div className="md:col-span-2">
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Sales This Month</span>
                          <span className="font-bold">{topPerformers[0]?.totalSales || 47} sales</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Commission Rate</span>
                          <span className="font-bold text-primary">
                            {topPerformers[0]?.level === "platinum" ? "22%" : 
                             topPerformers[0]?.level === "gold" ? "18%" :
                             topPerformers[0]?.level === "silver" ? "15%" : "12%"}
                          </span>
                        </div>
                        <Card className="bg-accent/50">
                          <CardContent className="p-4">
                            <div className="text-sm font-medium mb-2">💬 Success Quote</div>
                            <blockquote className="text-sm italic text-muted-foreground">
                              "Easy Care Marketing transformed my side hustle into a full-time income. The support team is amazing!"
                            </blockquote>
                          </CardContent>
                        </Card>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </section>

        {/* Commission Structure */}
        <CommissionTiers />

        {/* How It Works */}
        <section className="py-20" data-testid="how-it-works-section">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="font-serif text-3xl lg:text-4xl font-bold mb-4">How It Works</h2>
              <p className="text-lg text-muted-foreground">Get started in 3 simple steps</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-primary text-primary-foreground rounded-full mx-auto mb-6 flex items-center justify-center text-2xl font-bold">
                  1
                </div>
                <h3 className="font-bold text-xl mb-4">Sign Up</h3>
                <p className="text-muted-foreground mb-6">
                  Register for free and get instant access to your personal affiliate dashboard with training materials.
                </p>
                <Card className="bg-accent/30">
                  <CardContent className="p-4 space-y-2">
                    <div className="text-sm font-medium flex items-center justify-center">
                      <Check className="mr-2 h-4 w-4 text-green-600" />
                      Free registration
                    </div>
                    <div className="text-sm font-medium flex items-center justify-center">
                      <Check className="mr-2 h-4 w-4 text-green-600" />
                      Instant activation
                    </div>
                    <div className="text-sm font-medium flex items-center justify-center">
                      <Check className="mr-2 h-4 w-4 text-green-600" />
                      Welcome bonus
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-primary text-primary-foreground rounded-full mx-auto mb-6 flex items-center justify-center text-2xl font-bold">
                  2
                </div>
                <h3 className="font-bold text-xl mb-4">Sell Products</h3>
                <p className="text-muted-foreground mb-6">
                  Promote our high-quality products using your unique referral link and marketing materials.
                </p>
                <Card className="bg-accent/30">
                  <CardContent className="p-4 space-y-2">
                    <div className="text-sm font-medium flex items-center justify-center">
                      <Check className="mr-2 h-4 w-4 text-green-600" />
                      Marketing materials
                    </div>
                    <div className="text-sm font-medium flex items-center justify-center">
                      <Check className="mr-2 h-4 w-4 text-green-600" />
                      Personal referral link
                    </div>
                    <div className="text-sm font-medium flex items-center justify-center">
                      <Check className="mr-2 h-4 w-4 text-green-600" />
                      Sales tracking
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-primary text-primary-foreground rounded-full mx-auto mb-6 flex items-center justify-center text-2xl font-bold">
                  3
                </div>
                <h3 className="font-bold text-xl mb-4">Earn Commissions</h3>
                <p className="text-muted-foreground mb-6">
                  Get paid weekly with automatic commission calculation and level-based bonuses.
                </p>
                <Card className="bg-accent/30">
                  <CardContent className="p-4 space-y-2">
                    <div className="text-sm font-medium flex items-center justify-center">
                      <Check className="mr-2 h-4 w-4 text-green-600" />
                      Weekly payments
                    </div>
                    <div className="text-sm font-medium flex items-center justify-center">
                      <Check className="mr-2 h-4 w-4 text-green-600" />
                      Automatic calculation
                    </div>
                    <div className="text-sm font-medium flex items-center justify-center">
                      <Check className="mr-2 h-4 w-4 text-green-600" />
                      Level-up bonuses
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* Product Showcase */}
        <section id="products" className="py-20 bg-muted/30" data-testid="products-section">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="font-serif text-3xl lg:text-4xl font-bold mb-4">Featured Products</h2>
              <p className="text-lg text-muted-foreground">High-quality products with attractive commission rates</p>
            </div>

            {/* Category Filter */}
            <div className="flex flex-wrap justify-center gap-2 mb-12">
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={activeCategory === category ? "default" : "outline"}
                  onClick={() => setActiveCategory(category)}
                  data-testid={`filter-${category.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  {category}
                </Button>
              ))}
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {products?.slice(0, 3).map((product: any) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            <div className="text-center mt-12">
              <Button variant="outline" size="lg" data-testid="button-view-all-products">
                <Grid3x3 className="mr-2 h-5 w-5" />
                View All Products (120+)
              </Button>
            </div>
          </div>
        </section>

        {/* Authentication Section */}
        <section id="signup" className="py-20" data-testid="auth-section">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="font-serif text-3xl lg:text-4xl font-bold mb-4">Start Your Journey Today</h2>
              <p className="text-lg text-muted-foreground">Join thousands of successful affiliates earning with Easy Care Marketing</p>
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
              {/* Registration Form */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-center">Affiliate Registration</CardTitle>
                </CardHeader>
                <CardContent>
                  <Form {...registrationForm}>
                    <form onSubmit={registrationForm.handleSubmit(onRegister)} className="space-y-6" data-testid="form-registration">
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={registrationForm.control}
                          name="firstName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>First Name</FormLabel>
                              <FormControl>
                                <Input placeholder="John" {...field} data-testid="input-first-name" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={registrationForm.control}
                          name="lastName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Last Name</FormLabel>
                              <FormControl>
                                <Input placeholder="Doe" {...field} data-testid="input-last-name" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={registrationForm.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email Address</FormLabel>
                            <FormControl>
                              <Input type="email" placeholder="john@example.com" {...field} data-testid="input-email" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={registrationForm.control}
                        name="username"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Username</FormLabel>
                            <FormControl>
                              <Input placeholder="johndoe123" {...field} data-testid="input-username" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={registrationForm.control}
                        name="phone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Phone Number</FormLabel>
                            <FormControl>
                              <Input type="tel" placeholder="+1 (555) 123-4567" {...field} data-testid="input-phone" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={registrationForm.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Password</FormLabel>
                            <FormControl>
                              <Input type="password" placeholder="••••••••" {...field} data-testid="input-password" />
                            </FormControl>
                            <FormMessage />
                            <p className="text-xs text-muted-foreground">
                              Must be at least 8 characters with uppercase, lowercase, and numbers
                            </p>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={registrationForm.control}
                        name="confirmPassword"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Confirm Password</FormLabel>
                            <FormControl>
                              <Input type="password" placeholder="••••••••" {...field} data-testid="input-confirm-password" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={registrationForm.control}
                        name="referralCode"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Referral Code (Optional)</FormLabel>
                            <FormControl>
                              <Input placeholder="FRIEND123" {...field} data-testid="input-referral-code" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={registrationForm.control}
                        name="terms"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                data-testid="checkbox-terms"
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel className="text-sm">
                                I agree to the{" "}
                                <a href="#" className="text-primary hover:underline">
                                  Terms & Conditions
                                </a>{" "}
                                and{" "}
                                <a href="#" className="text-primary hover:underline">
                                  Privacy Policy
                                </a>
                              </FormLabel>
                              <FormMessage />
                            </div>
                          </FormItem>
                        )}
                      />

                      <Button
                        type="submit"
                        className="w-full"
                        disabled={registrationForm.formState.isSubmitting}
                        data-testid="button-create-account"
                      >
                        <Users className="mr-2 h-5 w-5" />
                        Create Affiliate Account
                      </Button>
                    </form>
                  </Form>
                </CardContent>
              </Card>

              {/* Login Form */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-center">Affiliate Login</CardTitle>
                </CardHeader>
                <CardContent>
                  <Form {...loginForm}>
                    <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-6" data-testid="form-login">
                      <FormField
                        control={loginForm.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email Address</FormLabel>
                            <FormControl>
                              <Input type="email" placeholder="john@example.com" {...field} data-testid="input-login-email" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={loginForm.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Password</FormLabel>
                            <FormControl>
                              <Input type="password" placeholder="••••••••" {...field} data-testid="input-login-password" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={loginForm.control}
                        name="remember"
                        render={({ field }) => (
                          <FormItem className="flex items-center space-x-2">
                            <FormControl>
                              <Checkbox 
                                checked={field.value} 
                                onCheckedChange={field.onChange} 
                                data-testid="checkbox-remember"
                              />
                            </FormControl>
                            <FormLabel>Remember me</FormLabel>
                          </FormItem>
                        )}
                      />

                      <Button
                        type="submit"
                        className="w-full"
                        disabled={loginMutation.isPending}
                        data-testid="button-login"
                      >
                        <Handshake className="mr-2 h-5 w-5" />
                        {loginMutation.isPending ? "Logging in..." : "Login to Dashboard"}
                      </Button>
                    </form>
                  </Form>

                  {/* Success Stories */}
                  <div className="mt-8 pt-6 border-t space-y-4">
                    <h4 className="font-medium text-center">What Our Affiliates Say</h4>
                    <Card className="bg-accent/30">
                      <CardContent className="p-4">
                        <div className="flex items-center mb-2">
                          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-xs font-bold text-primary-foreground mr-3">
                            JL
                          </div>
                          <div>
                            <div className="font-medium text-sm">Jessica Lee</div>
                            <div className="text-xs text-muted-foreground">Platinum Affiliate</div>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          "I've earned over $15,000 in my first 6 months. The platform is easy to use and payments are always on time!"
                        </p>
                      </CardContent>
                    </Card>

                    <Card className="bg-accent/30">
                      <CardContent className="p-4">
                        <div className="flex items-center mb-2">
                          <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center text-xs font-bold text-secondary-foreground mr-3">
                            MR
                          </div>
                          <div>
                            <div className="font-medium text-sm">Mike Rodriguez</div>
                            <div className="text-xs text-muted-foreground">Gold Affiliate</div>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          "The commission structure is fantastic and the support team is incredibly helpful!"
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-16 bg-secondary text-secondary-foreground" data-testid="footer">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
              <div>
                <div className="flex items-center space-x-3 mb-6">
                  <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                    <Handshake className="text-primary-foreground text-lg" />
                  </div>
                  <span className="font-serif text-xl font-bold">Easy Care Marketing</span>
                </div>
                <p className="text-sm text-secondary-foreground/80 mb-4">
                  Empowering entrepreneurs worldwide through our innovative affiliate marketing platform. 
                  Join thousands of successful affiliates today.
                </p>
                <div className="flex space-x-4">
                  <a href="#" className="text-secondary-foreground/60 hover:text-secondary-foreground transition-colors">
                    <Facebook className="h-5 w-5" />
                  </a>
                  <a href="#" className="text-secondary-foreground/60 hover:text-secondary-foreground transition-colors">
                    <Twitter className="h-5 w-5" />
                  </a>
                  <a href="#" className="text-secondary-foreground/60 hover:text-secondary-foreground transition-colors">
                    <Linkedin className="h-5 w-5" />
                  </a>
                  <a href="#" className="text-secondary-foreground/60 hover:text-secondary-foreground transition-colors">
                    <Instagram className="h-5 w-5" />
                  </a>
                </div>
              </div>

              <div>
                <h3 className="font-bold text-lg mb-4">Quick Links</h3>
                <ul className="space-y-2 text-sm">
                  <li><a href="#" className="text-secondary-foreground/80 hover:text-secondary-foreground transition-colors">About Us</a></li>
                  <li><a href="#" className="text-secondary-foreground/80 hover:text-secondary-foreground transition-colors">How It Works</a></li>
                  <li><a href="#" className="text-secondary-foreground/80 hover:text-secondary-foreground transition-colors">Commission Structure</a></li>
                  <li><a href="#" className="text-secondary-foreground/80 hover:text-secondary-foreground transition-colors">Success Stories</a></li>
                  <li><a href="#" className="text-secondary-foreground/80 hover:text-secondary-foreground transition-colors">Training Center</a></li>
                </ul>
              </div>

              <div>
                <h3 className="font-bold text-lg mb-4">Support</h3>
                <ul className="space-y-2 text-sm">
                  <li><a href="#" className="text-secondary-foreground/80 hover:text-secondary-foreground transition-colors">Help Center</a></li>
                  <li><a href="#" className="text-secondary-foreground/80 hover:text-secondary-foreground transition-colors">Contact Support</a></li>
                  <li><a href="#" className="text-secondary-foreground/80 hover:text-secondary-foreground transition-colors">Terms & Conditions</a></li>
                  <li><a href="#" className="text-secondary-foreground/80 hover:text-secondary-foreground transition-colors">Privacy Policy</a></li>
                  <li><a href="#" className="text-secondary-foreground/80 hover:text-secondary-foreground transition-colors">Affiliate Agreement</a></li>
                </ul>
              </div>

              <div>
                <h3 className="font-bold text-lg mb-4">Stay Updated</h3>
                <p className="text-sm text-secondary-foreground/80 mb-4">
                  Get the latest updates on new products, commission changes, and success tips.
                </p>
                <div className="space-y-3">
                  <Input
                    type="email"
                    placeholder="Enter your email"
                    className="bg-background/10 border-secondary-foreground/20 placeholder:text-secondary-foreground/60"
                    data-testid="input-newsletter"
                  />
                  <Button className="w-full" data-testid="button-subscribe">
                    Subscribe
                  </Button>
                </div>
              </div>
            </div>

            {/* Contact Info */}
            <div className="border-t border-secondary-foreground/20 pt-8 mb-8">
              <div className="grid md:grid-cols-3 gap-6 text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start">
                  <Inbox className="text-primary mr-3 h-5 w-5" />
                  <div>
                    <div className="font-medium">Email Us</div>
                    <div className="text-sm text-secondary-foreground/80">support@easycaremarketing.com</div>
                  </div>
                </div>
                <div className="flex items-center justify-center md:justify-start">
                  <Phone className="text-primary mr-3 h-5 w-5" />
                  <div>
                    <div className="font-medium">Call Us</div>
                    <div className="text-sm text-secondary-foreground/80">+1 (800) 123-4567</div>
                  </div>
                </div>
                <div className="flex items-center justify-center md:justify-start">
                  <MessageCircle className="text-primary mr-3 h-5 w-5" />
                  <div>
                    <div className="font-medium">Live Chat</div>
                    <div className="text-sm text-secondary-foreground/80">Available 24/7</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Copyright */}
            <div className="border-t border-secondary-foreground/20 pt-8 text-center">
              <p className="text-sm text-secondary-foreground/80">
                © 2024 Easy Care Marketing. All rights reserved. | Made with ❤️ for entrepreneurs worldwide.
              </p>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
