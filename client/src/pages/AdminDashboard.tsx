import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import Navigation from "@/components/Navigation";
import AdminSalesTable from "@/components/AdminSalesTable";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts";
import { toast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import {
  ChartLine,
  ShoppingCart,
  Users,
  DollarSign,
  ArrowUp,
  Check,
  X,
  Eye,
  TrendingUp,
  Package,
  UserCheck,
  BarChart3
} from "lucide-react";

export default function AdminDashboard() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();
  
  // Enhanced state management
  const [activeView, setActiveView] = useState("overview");
  const [selectedTimeRange, setSelectedTimeRange] = useState("30days");
  const [affiliateFilter, setAffiliateFilter] = useState("all");

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || user?.role !== 'admin')) {
      toast({
        title: "Admin Access Required",
        description: "Please log in with an admin account to access this dashboard.",
        variant: "destructive",
      });
      // Redirect to landing page for login form
      setTimeout(() => {
        window.location.href = "/";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, user]);

  // Queries
  const { data: adminStats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/admin/statistics"],
    enabled: isAuthenticated && user?.role === 'admin',
    retry: false,
  });

  const { data: pendingSales, isLoading: pendingSalesLoading } = useQuery({
    queryKey: ["/api/admin/sales/pending"],
    enabled: isAuthenticated && user?.role === 'admin',
    retry: false,
  });

  const { data: allSales, isLoading: allSalesLoading } = useQuery({
    queryKey: ["/api/admin/sales"],
    enabled: isAuthenticated && user?.role === 'admin',
    retry: false,
  });

  const { data: affiliates, isLoading: affiliatesLoading } = useQuery({
    queryKey: ["/api/admin/affiliates"],
    enabled: isAuthenticated && user?.role === 'admin',
    retry: false,
  });

  // Mutations
  const verifySale = useMutation({
    mutationFn: async ({ saleId, status, adminNotes }: { saleId: string, status: string, adminNotes?: string }) => {
      await apiRequest("PUT", `/api/admin/sales/${saleId}/verify`, { status, adminNotes });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/sales/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/statistics"] });
      toast({
        title: "Success",
        description: "Sale status updated successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "Admin access required. Redirecting to login...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to update sale status",
        variant: "destructive",
      });
    },
  });

  const handleSaleAction = (saleId: string, status: string, adminNotes?: string) => {
    verifySale.mutate({ saleId, status, adminNotes });
  };

  // Enhanced data processing for admin analytics
  const adminAnalyticsData = useMemo(() => {
    if (!allSales || !Array.isArray(allSales)) return [];
    
    const filtered = allSales.filter((sale: any) => {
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

    const dailyData: { [key: string]: { sales: number; revenue: number; commissions: number } } = {};
    
    filtered.forEach((sale: any) => {
      const day = new Date(sale.saleDate || sale.createdAt).toLocaleDateString();
      if (!dailyData[day]) {
        dailyData[day] = { sales: 0, revenue: 0, commissions: 0 };
      }
      dailyData[day].sales += 1;
      dailyData[day].revenue += parseFloat(sale.saleAmount || "0");
      dailyData[day].commissions += parseFloat(sale.commissionAmount || "0");
    });

    return Object.entries(dailyData)
      .map(([date, data]) => ({
        date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        sales: data.sales,
        revenue: Math.round(data.revenue * 100) / 100,
        commissions: Math.round(data.commissions * 100) / 100
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-7); // Show last 7 data points
  }, [allSales, selectedTimeRange]);

  const affiliatePerformanceData = useMemo(() => {
    if (!allSales || !affiliates || !Array.isArray(allSales) || !Array.isArray(affiliates)) return [];
    
    // Filter affiliates based on affiliateFilter
    let filteredAffiliates = affiliates;
    if (affiliateFilter === "active") {
      filteredAffiliates = affiliates.filter((affiliate: any) => {
        const hasRecentSales = allSales.some((sale: any) => {
          const saleDate = new Date(sale.saleDate || sale.createdAt);
          const daysDiff = Math.floor((Date.now() - saleDate.getTime()) / (1000 * 60 * 60 * 24));
          return sale.affiliateId === affiliate.id && daysDiff <= 30;
        });
        return hasRecentSales;
      });
    }
    
    const affiliateMap: { [key: string]: { name: string; sales: number; commissions: number } } = {};
    
    allSales.forEach((sale: any) => {
      const affiliate = filteredAffiliates.find((a: any) => a.id === sale.affiliateId);
      if (!affiliate) return; // Skip if affiliate not in filtered list
      
      const affiliateName = `${affiliate.firstName} ${affiliate.lastName}`;
      
      if (!affiliateMap[sale.affiliateId]) {
        affiliateMap[sale.affiliateId] = { name: affiliateName, sales: 0, commissions: 0 };
      }
      if (sale.status === "verified") {
        affiliateMap[sale.affiliateId].sales += 1;
        affiliateMap[sale.affiliateId].commissions += parseFloat(sale.commissionAmount || "0");
      }
    });

    let result = Object.values(affiliateMap).sort((a, b) => b.sales - a.sales);
    
    // Apply top-performers filter
    if (affiliateFilter === "top-performers") {
      result = result.slice(0, 3); // Show only top 3 performers
    } else {
      result = result.slice(0, 5); // Show top 5 normally
    }

    return result.map((data, index) => ({
      ...data,
      commissions: Math.round(data.commissions * 100) / 100,
      fill: ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#8dd1e1'][index]
    }));
  }, [allSales, affiliates, affiliateFilter]);

  const salesStatusData = useMemo(() => {
    if (!allSales || !Array.isArray(allSales)) return [];
    
    const statusMap: { [key: string]: number } = {};
    allSales.forEach((sale: any) => {
      statusMap[sale.status] = (statusMap[sale.status] || 0) + 1;
    });

    const colors = { verified: '#22c55e', pending: '#f59e0b', rejected: '#ef4444' };
    return Object.entries(statusMap).map(([status, count]) => ({
      name: status.charAt(0).toUpperCase() + status.slice(1),
      value: count,
      fill: colors[status as keyof typeof colors] || '#6b7280'
    }));
  }, [allSales]);

  if (isLoading || statsLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="pt-16 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
            <p className="mt-4 text-muted-foreground">Loading admin dashboard...</p>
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
          {/* Admin Header */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2" data-testid="text-admin-title">
                Admin Dashboard
              </h1>
              <p className="text-muted-foreground">
                Manage affiliates, verify sales, and monitor platform performance
              </p>
            </div>
            <div className="mt-4 lg:mt-0 flex items-center gap-2">
              <Button variant="outline" data-testid="button-export">
                Export Data
              </Button>
              <Button data-testid="button-settings">
                Settings
              </Button>
            </div>
          </div>

          {/* Enhanced Analytics Controls */}
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 gap-4">
            <div className="flex items-center gap-4">
              <Select value={selectedTimeRange} onValueChange={setSelectedTimeRange}>
                <SelectTrigger className="w-[180px]" data-testid="select-admin-time-range">
                  <SelectValue placeholder="Select time range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7days">Last 7 days</SelectItem>
                  <SelectItem value="30days">Last 30 days</SelectItem>
                  <SelectItem value="90days">Last 3 months</SelectItem>
                  <SelectItem value="365days">Last 12 months</SelectItem>
                </SelectContent>
              </Select>
              <Select value={affiliateFilter} onValueChange={setAffiliateFilter}>
                <SelectTrigger className="w-[150px]" data-testid="select-affiliate-filter">
                  <SelectValue placeholder="Filter affiliates" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Affiliates</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="top-performers">Top Performers</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <Button onClick={() => setActiveView("overview")} variant={activeView === "overview" ? "default" : "outline"} size="sm" data-testid="button-admin-view-overview">
                <Eye className="h-4 w-4 mr-1" />
                Overview
              </Button>
              <Button onClick={() => setActiveView("analytics")} variant={activeView === "analytics" ? "default" : "outline"} size="sm" data-testid="button-admin-view-analytics">
                <BarChart3 className="h-4 w-4 mr-1" />
                Analytics
              </Button>
            </div>
          </div>

          {/* Executive Summary */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200" data-testid="card-admin-revenue">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <ChartLine className="h-8 w-8 text-blue-600" />
                  <Badge className="bg-blue-100 text-blue-700">+12%</Badge>
                </div>
                <div className="text-2xl font-bold mb-1">
                  ${adminStats?.totalRevenue || "284,951"}
                </div>
                <div className="text-sm text-muted-foreground">Total Revenue</div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200" data-testid="card-admin-sales">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <ShoppingCart className="h-8 w-8 text-green-600" />
                  <Badge className="bg-green-100 text-green-700">+8%</Badge>
                </div>
                <div className="text-2xl font-bold mb-1">
                  {adminStats?.totalSales?.toLocaleString() || "4,832"}
                </div>
                <div className="text-sm text-muted-foreground">Total Sales</div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200" data-testid="card-admin-affiliates">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <Users className="h-8 w-8 text-yellow-600" />
                  <Badge className="bg-yellow-100 text-yellow-700">+23%</Badge>
                </div>
                <div className="text-2xl font-bold mb-1">
                  {adminStats?.totalAffiliates?.toLocaleString() || "12,847"}
                </div>
                <div className="text-sm text-muted-foreground">Active Affiliates</div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200" data-testid="card-admin-commissions">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <DollarSign className="h-8 w-8 text-purple-600" />
                  <Badge className="bg-purple-100 text-purple-700">+15%</Badge>
                </div>
                <div className="text-2xl font-bold mb-1">
                  ${adminStats?.totalCommissions || "42,738"}
                </div>
                <div className="text-sm text-muted-foreground">Commissions Paid</div>
              </CardContent>
            </Card>
          </div>

          {/* Admin Navigation Tabs */}
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
              <TabsTrigger value="sales" data-testid="tab-sales-mgmt">
                Sales Management
                {pendingSales && pendingSales.length > 0 && (
                  <Badge className="ml-2 bg-red-100 text-red-700">
                    {pendingSales.length}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="affiliates" data-testid="tab-affiliates-mgmt">Affiliate Management</TabsTrigger>
              <TabsTrigger value="products" data-testid="tab-products-mgmt">Product Management</TabsTrigger>
              <TabsTrigger value="analytics" data-testid="tab-analytics">Analytics</TabsTrigger>
            </TabsList>

            <TabsContent value="overview">
              <div className="grid lg:grid-cols-2 gap-8">
                {/* Sales Trend Chart */}
                <Card data-testid="card-sales-trend">
                  <CardHeader>
                    <CardTitle>Sales Trend (Last 7 Days)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-64 flex items-end justify-between space-x-2">
                      {Array.from({ length: 7 }, (_, i) => {
                        const heights = [60, 80, 45, 90, 75, 55, 40];
                        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
                        return (
                          <div key={i} className="flex flex-col items-center">
                            <div 
                              className="bg-blue-500 w-8 rounded-t mb-2 transition-all duration-300 hover:bg-blue-600"
                              style={{ height: `${heights[i]}%` }}
                            />
                            <span className="text-xs text-muted-foreground">{days[i]}</span>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>

                {/* Top Products */}
                <Card data-testid="card-top-products">
                  <CardHeader>
                    <CardTitle>Top Selling Products</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {[
                        { name: "Premium Omega-3", sales: 847, revenue: "$42,353", growth: "+15%" },
                        { name: "Anti-Aging Serum", sales: 523, revenue: "$67,994", growth: "+22%" },
                        { name: "Fitness Tracker Pro", sales: 412, revenue: "$82,396", growth: "+8%" }
                      ].map((product, index) => (
                        <div key={index} className="flex items-center justify-between" data-testid={`product-${index}`}>
                          <div className="flex items-center">
                            <div className={`w-10 h-10 rounded-lg mr-3 ${
                              index === 0 ? 'bg-blue-100' : 
                              index === 1 ? 'bg-green-100' : 'bg-yellow-100'
                            }`} />
                            <div>
                              <div className="font-medium text-sm">{product.name}</div>
                              <div className="text-xs text-muted-foreground">{product.sales} sales</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-sm">{product.revenue}</div>
                            <div className="text-xs text-green-600">{product.growth}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="sales">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    Pending Sales Verification
                    <div className="flex gap-2">
                      <Button 
                        variant="default" 
                        size="sm"
                        data-testid="button-bulk-approve"
                      >
                        <Check className="mr-2 h-4 w-4" />
                        Bulk Approve
                      </Button>
                      <Button 
                        variant="destructive" 
                        size="sm"
                        data-testid="button-bulk-reject"
                      >
                        <X className="mr-2 h-4 w-4" />
                        Bulk Reject
                      </Button>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <AdminSalesTable 
                    sales={pendingSales || []} 
                    isLoading={pendingSalesLoading}
                    onSaleAction={handleSaleAction}
                  />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="affiliates">
              <Card>
                <CardHeader>
                  <CardTitle>Affiliate Management</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <UserCheck className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
                    <p className="text-muted-foreground">Affiliate management features coming soon</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="products">
              <Card>
                <CardHeader>
                  <CardTitle>Product Management</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
                    <p className="text-muted-foreground">Product management features coming soon</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="analytics">
              {allSalesLoading || affiliatesLoading ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {Array.from({ length: 4 }).map((_, i) => (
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
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Revenue and Sales Trend */}
                  <Card data-testid="card-admin-revenue-trend">
                    <CardHeader>
                      <CardTitle>Revenue & Sales Trend</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ChartContainer config={{
                        revenue: { label: "Revenue", color: "#8884d8" },
                        sales: { label: "Sales", color: "#82ca9d" },
                        commissions: { label: "Commissions", color: "#ffc658" }
                      }} className="h-64">
                        <AreaChart data={adminAnalyticsData.length > 0 ? adminAnalyticsData : [
                          { date: 'No Data', sales: 0, revenue: 0, commissions: 0 }
                        ]}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" />
                          <YAxis />
                          <ChartTooltip content={<ChartTooltipContent />} />
                          <Area type="monotone" dataKey="revenue" stackId="1" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
                          <Area type="monotone" dataKey="commissions" stackId="2" stroke="#ffc658" fill="#ffc658" fillOpacity={0.6} />
                        </AreaChart>
                      </ChartContainer>
                    </CardContent>
                  </Card>

                  {/* Sales Status Distribution */}
                  <Card data-testid="card-admin-sales-status">
                    <CardHeader>
                      <CardTitle>Sales Status Distribution</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ChartContainer config={{
                        verified: { label: "Verified", color: "#22c55e" },
                        pending: { label: "Pending", color: "#f59e0b" },
                        rejected: { label: "Rejected", color: "#ef4444" }
                      }} className="h-64">
                        <PieChart>
                          <Pie
                            data={salesStatusData.length > 0 ? salesStatusData : [
                              { name: 'No sales data', value: 1, fill: '#e0e0e0' }
                            ]}
                            cx="50%"
                            cy="50%"
                            outerRadius={80}
                            dataKey="value"
                            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                          >
                            {(salesStatusData.length > 0 ? salesStatusData : [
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

                  {/* Top Performing Affiliates */}
                  <Card data-testid="card-admin-top-affiliates">
                    <CardHeader>
                      <CardTitle>Top Performing Affiliates</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ChartContainer config={{
                        sales: { label: "Sales", color: "#8884d8" },
                        commissions: { label: "Commissions", color: "#82ca9d" }
                      }} className="h-64">
                        <BarChart data={affiliatePerformanceData.length > 0 ? affiliatePerformanceData : [
                          { name: 'No affiliate data', sales: 0, commissions: 0, fill: '#e0e0e0' }
                        ]}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                          <YAxis />
                          <ChartTooltip content={<ChartTooltipContent />} />
                          <Bar dataKey="sales" fill="#8884d8" />
                          <Bar dataKey="commissions" fill="#82ca9d" />
                        </BarChart>
                      </ChartContainer>
                    </CardContent>
                  </Card>

                  {/* Platform Performance Summary */}
                  <Card data-testid="card-admin-performance-summary">
                    <CardHeader>
                      <CardTitle>Platform Performance Summary</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="text-center p-4 bg-blue-50 rounded-lg">
                            <div className="text-2xl font-bold text-blue-600">
                              {adminStats?.averageOrderValue || "$67.50"}
                            </div>
                            <div className="text-sm text-muted-foreground">Avg Order Value</div>
                          </div>
                          <div className="text-center p-4 bg-green-50 rounded-lg">
                            <div className="text-2xl font-bold text-green-600">
                              {adminStats?.conversionRate || "15.2%"}
                            </div>
                            <div className="text-sm text-muted-foreground">Conversion Rate</div>
                          </div>
                        </div>
                        
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium">Total Sales Volume</span>
                            <span className="text-sm text-muted-foreground">{adminStats?.totalSales || 4832}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium">Active Affiliates</span>
                            <span className="text-sm text-muted-foreground">{adminStats?.activeAffiliates || 287}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium">Pending Reviews</span>
                            <span className="text-sm text-muted-foreground">{pendingSales?.length || 0}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium">Commission Rate Range</span>
                            <span className="text-sm text-muted-foreground">12% - 22%</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
