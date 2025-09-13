import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import Navigation from "@/components/Navigation";
import SalesForm from "@/components/SalesForm";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { toast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import {
  Plus,
  TrendingUp,
  DollarSign,
  Medal,
  Users,
  ChartLine,
  Clock,
  CheckCircle,
  XCircle,
  Bell,
  Copy,
  Share2,
  Target,
  Filter,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  Eye
} from "lucide-react";

export default function Dashboard() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [showSalesForm, setShowSalesForm] = useState(false);
  const [selectedTimeRange, setSelectedTimeRange] = useState("7days");
  const [salesFilter, setSalesFilter] = useState("all");
  const [activeView, setActiveView] = useState("overview");
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Authentication Required",
        description: "Please log in to access your dashboard.",
        variant: "destructive",
      });
      // Redirect to landing page for login form
      setTimeout(() => {
        window.location.href = "/";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading]);

  // Queries
  const { data: dashboardStats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/affiliate/dashboard"],
    enabled: isAuthenticated,
    retry: false,
  });

  const { data: sales, isLoading: salesLoading } = useQuery({
    queryKey: ["/api/affiliate/sales"],
    enabled: isAuthenticated,
    retry: false,
  });

  const { data: referrals, isLoading: referralsLoading } = useQuery({
    queryKey: ["/api/affiliate/referrals"],
    enabled: isAuthenticated,
    retry: false,
  });

  const { data: notifications, isLoading: notificationsLoading } = useQuery({
    queryKey: ["/api/affiliate/notifications"],
    enabled: isAuthenticated,
    retry: false,
  });

  const { data: products } = useQuery({
    queryKey: ["/api/products"],
  });

  // Mutations
  const markNotificationRead = useMutation({
    mutationFn: async (notificationId: string) => {
      await apiRequest("PUT", `/api/notifications/${notificationId}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/affiliate/notifications"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to mark notification as read",
        variant: "destructive",
      });
    },
  });

  const handleSaleSubmitted = () => {
    setShowSalesForm(false);
    queryClient.invalidateQueries({ queryKey: ["/api/affiliate/sales"] });
    queryClient.invalidateQueries({ queryKey: ["/api/affiliate/dashboard"] });
    toast({
      title: "Sale Submitted!",
      description: "Your sale has been submitted for admin verification.",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "verified": return "bg-green-100 text-green-800";
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "rejected": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case "bronze": return "text-orange-600";
      case "silver": return "text-gray-600";
      case "gold": return "text-yellow-600";
      case "platinum": return "text-purple-600";
      default: return "text-gray-600";
    }
  };

  const calculateProgressToNextLevel = (totalSales: number, currentLevel: string) => {
    const levelRequirements = {
      bronze: { min: 0, max: 10, next: "silver" },
      silver: { min: 11, max: 25, next: "gold" },
      gold: { min: 26, max: 50, next: "platinum" },
      platinum: { min: 50, max: 50, next: null }
    };
    
    const current = levelRequirements[currentLevel as keyof typeof levelRequirements];
    if (!current || !current.next) return { progress: 100, remaining: 0, nextLevel: null };
    
    const progress = Math.min(((totalSales - current.min) / (current.max - current.min)) * 100, 100);
    const remaining = Math.max(current.max - totalSales + 1, 0);
    
    return { progress, remaining, nextLevel: current.next };
  };

  const copyReferralCode = () => {
    if (user?.referralCode) {
      navigator.clipboard.writeText(user.referralCode);
      toast({
        title: "Copied!",
        description: "Referral code copied to clipboard",
      });
    }
  };

  // Process real data for charts based on filters - MUST be before early return
  const processedSalesData = useMemo(() => {
    const salesArray = Array.isArray(sales) ? sales : [];
    if (salesArray.length === 0) return [];
    
    const filtered = sales.filter((sale: any) => {
      if (salesFilter !== "all" && sale.status !== salesFilter) return false;
      
      const saleDate = new Date(sale.saleDate || sale.createdAt);
      const now = new Date();
      const daysDiff = Math.floor((now.getTime() - saleDate.getTime()) / (1000 * 60 * 60 * 24));
      
      switch (selectedTimeRange) {
        case "7days": return daysDiff <= 7;
        case "30days": return daysDiff <= 30;
        case "90days": return daysDiff <= 90;
        case "365days": return daysDiff <= 365;
        default: return true;
      }
    });

    // Group by day and aggregate
    const dailyData: { [key: string]: { sales: number; commission: number } } = {};
    
    filtered.forEach((sale: any) => {
      const day = new Date(sale.saleDate || sale.createdAt).toLocaleDateString('en-US', { weekday: 'short' });
      if (!dailyData[day]) {
        dailyData[day] = { sales: 0, commission: 0 };
      }
      dailyData[day].sales += 1;
      dailyData[day].commission += parseFloat(sale.commissionAmount || "0");
    });

    return Object.entries(dailyData).map(([name, data]) => ({
      name,
      sales: data.sales,
      commission: Math.round(data.commission * 100) / 100
    }));
  }, [sales, selectedTimeRange, salesFilter]);

  const categoryData = useMemo(() => {
    const salesArray = Array.isArray(sales) ? sales : [];
    const productsArray = Array.isArray(products) ? products : [];
    if (salesArray.length === 0) return [];
    
    const filtered = salesArray.filter((sale: any) => {
      if (salesFilter !== "all" && sale.status !== salesFilter) return false;
      return true;
    });

    const categoryMap: { [key: string]: number } = {};
    
    filtered.forEach((sale: any) => {
      const product = productsArray.find((p: any) => p.id === sale.productId);
      const category = product?.category || "Other";
      categoryMap[category] = (categoryMap[category] || 0) + 1;
    });

    const colors = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#8dd1e1'];
    return Object.entries(categoryMap).map(([name, value], index) => ({
      name,
      value,
      fill: colors[index % colors.length]
    }));
  }, [sales, products, salesFilter]);

  const safeStats = dashboardStats || {};
  const progressData = calculateProgressToNextLevel(
    safeStats.totalSales || 0, 
    safeStats.level || "bronze"
  );

  const notificationsArray = Array.isArray(notifications) ? notifications : [];
  const unreadNotifications = notificationsArray.filter((n: any) => !n.isRead);

  if (isLoading || statsLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="pt-16 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
            <p className="mt-4 text-muted-foreground">Loading dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Welcome Header */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2" data-testid="text-welcome">
                Welcome back, {user?.firstName || "Affiliate"}! 👋
              </h1>
              <p className="text-muted-foreground">
                Here's your performance overview for this month
              </p>
            </div>
            <div className="mt-4 lg:mt-0 flex items-center gap-4">
              {unreadNotifications.length > 0 && (
                <Button
                  variant="outline"
                  size="icon"
                  className="relative"
                  data-testid="button-notifications"
                >
                  <Bell className="h-4 w-4" />
                  <Badge className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs">
                    {unreadNotifications.length}
                  </Badge>
                </Button>
              )}
              <Dialog open={showSalesForm} onOpenChange={setShowSalesForm}>
                <DialogTrigger asChild>
                  <Button data-testid="button-add-sale">
                    <Plus className="mr-2 h-4 w-4" />
                    Add New Sale
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Submit New Sale</DialogTitle>
                  </DialogHeader>
                  <SalesForm 
                    products={products || []} 
                    onSuccess={handleSaleSubmitted} 
                  />
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Enhanced Analytics Controls */}
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 gap-4">
            <div className="flex items-center gap-4">
              <Select value={selectedTimeRange} onValueChange={setSelectedTimeRange}>
                <SelectTrigger className="w-[180px]" data-testid="select-time-range">
                  <SelectValue placeholder="Select time range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7days">Last 7 days</SelectItem>
                  <SelectItem value="30days">Last 30 days</SelectItem>
                  <SelectItem value="90days">Last 3 months</SelectItem>
                  <SelectItem value="365days">Last 12 months</SelectItem>
                </SelectContent>
              </Select>
              <Select value={salesFilter} onValueChange={setSalesFilter}>
                <SelectTrigger className="w-[150px]" data-testid="select-sales-filter">
                  <SelectValue placeholder="Filter" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sales</SelectItem>
                  <SelectItem value="verified">Verified</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <Button onClick={() => setActiveView("overview")} variant={activeView === "overview" ? "default" : "outline"} size="sm" data-testid="button-view-overview">
                <Eye className="h-4 w-4 mr-1" />
                Overview
              </Button>
              <Button onClick={() => setActiveView("analytics")} variant={activeView === "analytics" ? "default" : "outline"} size="sm" data-testid="button-view-analytics">
                <ChartLine className="h-4 w-4 mr-1" />
                Analytics
              </Button>
            </div>
          </div>

          {/* Dashboard Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card data-testid="card-total-sales">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-muted-foreground">Total Sales</span>
                  <ChartLine className="h-4 w-4 text-blue-600" />
                </div>
                <div className="text-2xl font-bold">{dashboardStats?.totalSales || 0}</div>
                <div className="text-xs text-green-600 mt-1">
                  {dashboardStats?.verifiedSales || 0} verified
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-commissions">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-muted-foreground">Commissions</span>
                  <DollarSign className="h-4 w-4 text-green-600" />
                </div>
                <div className="text-2xl font-bold">${dashboardStats?.totalCommissions || "0.00"}</div>
                <div className="text-xs text-green-600 mt-1">
                  {dashboardStats?.commissionRate * 100 || 12}% rate
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-level">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-muted-foreground">Current Level</span>
                  <Medal className="h-4 w-4 text-yellow-600" />
                </div>
                <div className={`text-2xl font-bold capitalize ${getLevelColor(dashboardStats?.level || "bronze")}`}>
                  {dashboardStats?.level || "Bronze"}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {dashboardStats?.commissionRate * 100 || 12}% commission
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-referrals">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-muted-foreground">Referrals</span>
                  <Users className="h-4 w-4 text-purple-600" />
                </div>
                <div className="text-2xl font-bold">{dashboardStats?.totalReferrals || 0}</div>
                <div className="text-xs text-muted-foreground mt-1">
                  Active referrals
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Enhanced Analytics Section */}
          {activeView === "analytics" && (
            salesLoading ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {Array.from({ length: 2 }).map((_, i) => (
                  <Card key={i}>
                    <CardContent className="p-6">
                      <div className="animate-pulse">
                        <div className="h-4 bg-gray-200 rounded w-1/3 mb-4"></div>
                        <div className="h-64 bg-gray-200 rounded"></div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Sales Trend Chart */}
                <Card data-testid="card-sales-trend">
                  <CardHeader>
                    <CardTitle>Sales Performance Trend</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ChartContainer config={{
                      sales: { label: "Sales", color: "#8884d8" },
                      commission: { label: "Commission", color: "#82ca9d" }
                    }} className="h-64">
                      <AreaChart data={processedSalesData.length > 0 ? processedSalesData : [
                        { name: 'No Data', sales: 0, commission: 0 }
                      ]}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Area type="monotone" dataKey="commission" stackId="1" stroke="#82ca9d" fill="#82ca9d" fillOpacity={0.6} />
                        <Area type="monotone" dataKey="sales" stackId="1" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
                      </AreaChart>
                    </ChartContainer>
                  </CardContent>
                </Card>

                {/* Performance by Category */}
                <Card data-testid="card-category-breakdown">
                  <CardHeader>
                    <CardTitle>Sales by Category</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ChartContainer config={{
                      health: { label: "Health & Wellness", color: "#8884d8" },
                      beauty: { label: "Beauty & Care", color: "#82ca9d" },
                      supplements: { label: "Supplements", color: "#ffc658" },
                      equipment: { label: "Equipment", color: "#ff7300" }
                    }} className="h-64">
                      <PieChart>
                        <Pie
                          data={categoryData.length > 0 ? categoryData : [
                            { name: 'No sales data', value: 1, fill: '#e0e0e0' }
                          ]}
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          dataKey="value"
                          label
                        >
                          {(categoryData.length > 0 ? categoryData : [
                            { name: 'No sales data', value: 1, fill: '#e0e0e0' }
                          ]).map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Pie>
                        <ChartTooltip />
                      </PieChart>
                    </ChartContainer>
                  </CardContent>
                </Card>
              </div>
            )
          )}

          {/* Progress to Next Level */}
          {progressData.nextLevel && (
            <Card className="mb-8" data-testid="card-progress">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-lg">Progress to {progressData.nextLevel?.charAt(0).toUpperCase() + progressData.nextLevel?.slice(1)} Level</h3>
                  <span className="text-sm font-medium text-muted-foreground">
                    {progressData.remaining} more sales needed
                  </span>
                </div>
                <Progress value={progressData.progress} className="mb-2" />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{dashboardStats?.totalSales || 0} sales</span>
                  <span className="font-medium text-primary">
                    Unlock {dashboardStats?.level === "gold" ? "22%" : dashboardStats?.level === "silver" ? "18%" : "15%"} commission rate!
                  </span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Referral Code Section */}
          <Card className="mb-8" data-testid="card-referral">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-lg mb-2">Your Referral Code</h3>
                  <p className="text-muted-foreground mb-4">
                    Share this code with friends to earn referral bonuses
                  </p>
                  <div className="flex items-center gap-2">
                    <code className="bg-muted px-3 py-2 rounded-lg font-mono text-lg">
                      {user?.referralCode || "N/A"}
                    </code>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={copyReferralCode}
                      data-testid="button-copy-referral"
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      data-testid="button-share-referral"
                    >
                      <Share2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="bg-accent/30 rounded-lg p-4 text-center">
                  <Target className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <div className="font-bold text-lg">{dashboardStats?.totalReferrals || 0}</div>
                  <div className="text-sm text-muted-foreground">Successful Referrals</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tabs for detailed information */}
          <Tabs defaultValue="sales" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="sales" data-testid="tab-sales">Recent Sales</TabsTrigger>
              <TabsTrigger value="notifications" data-testid="tab-notifications">
                Notifications
                {unreadNotifications.length > 0 && (
                  <Badge className="ml-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs">
                    {unreadNotifications.length}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="referrals" data-testid="tab-referrals">Referrals</TabsTrigger>
            </TabsList>

            <TabsContent value="sales">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Sales</CardTitle>
                </CardHeader>
                <CardContent>
                  {salesLoading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                      <p className="text-muted-foreground">Loading sales...</p>
                    </div>
                  ) : !sales || sales.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">No sales found</p>
                      <Button
                        className="mt-4"
                        onClick={() => setShowSalesForm(true)}
                        data-testid="button-first-sale"
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Submit Your First Sale
                      </Button>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full" data-testid="table-sales">
                        <thead className="border-b">
                          <tr>
                            <th className="text-left py-3 px-4 font-medium text-sm text-muted-foreground">Product</th>
                            <th className="text-left py-3 px-4 font-medium text-sm text-muted-foreground">Customer</th>
                            <th className="text-left py-3 px-4 font-medium text-sm text-muted-foreground">Amount</th>
                            <th className="text-left py-3 px-4 font-medium text-sm text-muted-foreground">Commission</th>
                            <th className="text-left py-3 px-4 font-medium text-sm text-muted-foreground">Status</th>
                            <th className="text-left py-3 px-4 font-medium text-sm text-muted-foreground">Date</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {sales?.slice(0, 10).map((sale: any) => {
                            const product = products?.find((p: any) => p.id === sale.productId);
                            return (
                              <tr key={sale.id} data-testid={`row-sale-${sale.id}`}>
                                <td className="py-3 px-4">{product?.name || "Unknown Product"}</td>
                                <td className="py-3 px-4">
                                  <div>
                                    <div className="font-medium">{sale.customerName}</div>
                                    <div className="text-xs text-muted-foreground">{sale.customerPhone}</div>
                                  </div>
                                </td>
                                <td className="py-3 px-4 font-medium">${sale.totalAmount}</td>
                                <td className="py-3 px-4 font-medium text-green-600">${sale.commissionAmount}</td>
                                <td className="py-3 px-4">
                                  <Badge className={getStatusColor(sale.status)}>
                                    {sale.status === "verified" && <CheckCircle className="w-3 h-3 mr-1" />}
                                    {sale.status === "pending" && <Clock className="w-3 h-3 mr-1" />}
                                    {sale.status === "rejected" && <XCircle className="w-3 h-3 mr-1" />}
                                    {sale.status}
                                  </Badge>
                                </td>
                                <td className="py-3 px-4 text-sm">
                                  {new Date(sale.createdAt).toLocaleDateString()}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="notifications">
              <Card>
                <CardHeader>
                  <CardTitle>Notifications</CardTitle>
                </CardHeader>
                <CardContent>
                  {notificationsLoading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                      <p className="text-muted-foreground">Loading notifications...</p>
                    </div>
                  ) : !notifications || notifications.length === 0 ? (
                    <div className="text-center py-8">
                      <Bell className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
                      <p className="text-muted-foreground">No notifications yet</p>
                    </div>
                  ) : (
                    <div className="space-y-4" data-testid="list-notifications">
                      {notifications?.map((notification: any) => (
                        <Card 
                          key={notification.id} 
                          className={`cursor-pointer transition-colors ${
                            !notification.isRead ? "border-primary/50 bg-primary/5" : ""
                          }`}
                          onClick={() => !notification.isRead && markNotificationRead.mutate(notification.id)}
                          data-testid={`notification-${notification.id}`}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <h4 className="font-medium">{notification.title}</h4>
                                  {!notification.isRead && (
                                    <Badge variant="secondary" className="text-xs">New</Badge>
                                  )}
                                </div>
                                <p className="text-sm text-muted-foreground mb-2">
                                  {notification.message}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {new Date(notification.createdAt).toLocaleString()}
                                </p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="referrals">
              <Card>
                <CardHeader>
                  <CardTitle>Your Referrals</CardTitle>
                </CardHeader>
                <CardContent>
                  {referralsLoading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                      <p className="text-muted-foreground">Loading referrals...</p>
                    </div>
                  ) : !referrals || referrals.length === 0 ? (
                    <div className="text-center py-8">
                      <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
                      <p className="text-muted-foreground">No referrals yet</p>
                      <p className="text-sm text-muted-foreground mt-2">
                        Share your referral code to start earning referral bonuses!
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4" data-testid="list-referrals">
                      {referrals?.map((referral: any) => (
                        <Card key={referral.id} data-testid={`referral-${referral.id}`}>
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <div className="font-medium">Referral #{referral.id.slice(-8)}</div>
                                <div className="text-sm text-muted-foreground">
                                  Bonus: ${referral.bonusAmount}
                                </div>
                              </div>
                              <Badge variant={referral.status === "active" ? "default" : "secondary"}>
                                {referral.status}
                              </Badge>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
