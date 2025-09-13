import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Check, X, Eye, User } from "lucide-react";

interface Sale {
  id: string;
  affiliateId: string;
  productId: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  quantity: number;
  totalAmount: string;
  commissionAmount: string;
  paymentMethod: string;
  proofFiles?: string[];
  notes?: string;
  location?: string;
  status: string;
  saleDate: string;
  createdAt: string;
}

interface AdminSalesTableProps {
  sales: Sale[];
  isLoading: boolean;
  onSaleAction: (saleId: string, status: string, adminNotes?: string) => void;
}

export default function AdminSalesTable({ sales, isLoading, onSaleAction }: AdminSalesTableProps) {
  const [selectedSales, setSelectedSales] = useState<string[]>([]);
  const [viewingSale, setViewingSale] = useState<Sale | null>(null);
  const [adminNotes, setAdminNotes] = useState("");

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedSales(sales.map(sale => sale.id));
    } else {
      setSelectedSales([]);
    }
  };

  const handleSelectSale = (saleId: string, checked: boolean) => {
    if (checked) {
      setSelectedSales(prev => [...prev, saleId]);
    } else {
      setSelectedSales(prev => prev.filter(id => id !== saleId));
    }
  };

  const handleSaleAction = (saleId: string, status: string, notes?: string) => {
    onSaleAction(saleId, status, notes);
    setViewingSale(null);
    setAdminNotes("");
  };

  const handleBulkAction = (status: string) => {
    selectedSales.forEach(saleId => {
      onSaleAction(saleId, status);
    });
    setSelectedSales([]);
  };

  const getPaymentMethodDisplay = (method: string) => {
    switch (method) {
      case "cash": return "Cash on Delivery";
      case "online": return "Online Payment";
      case "bank_transfer": return "Bank Transfer";
      default: return method;
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
        <p className="text-muted-foreground">Loading pending sales...</p>
      </div>
    );
  }

  if (!sales || sales.length === 0) {
    return (
      <div className="text-center py-8">
        <Check className="h-12 w-12 mx-auto mb-4 text-green-600" />
        <p className="text-muted-foreground">No pending sales to verify</p>
      </div>
    );
  }

  return (
    <div className="space-y-4" data-testid="admin-sales-table">
      {/* Bulk Actions */}
      {selectedSales.length > 0 && (
        <div className="flex items-center gap-4 p-4 bg-accent/30 rounded-lg">
          <span className="text-sm font-medium">
            {selectedSales.length} sale(s) selected
          </span>
          <Button 
            size="sm" 
            onClick={() => handleBulkAction("verified")}
            data-testid="button-bulk-approve-action"
          >
            <Check className="mr-2 h-4 w-4" />
            Approve Selected
          </Button>
          <Button 
            size="sm" 
            variant="destructive"
            onClick={() => handleBulkAction("rejected")}
            data-testid="button-bulk-reject-action"
          >
            <X className="mr-2 h-4 w-4" />
            Reject Selected
          </Button>
        </div>
      )}

      {/* Desktop Table */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full" data-testid="table-sales-desktop">
          <thead className="border-b border-border">
            <tr>
              <th className="text-left py-3 px-4 font-medium text-sm text-muted-foreground">
                <Checkbox
                  checked={selectedSales.length === sales.length}
                  onCheckedChange={handleSelectAll}
                  data-testid="checkbox-select-all"
                />
              </th>
              <th className="text-left py-3 px-4 font-medium text-sm text-muted-foreground">Affiliate</th>
              <th className="text-left py-3 px-4 font-medium text-sm text-muted-foreground">Customer</th>
              <th className="text-left py-3 px-4 font-medium text-sm text-muted-foreground">Amount</th>
              <th className="text-left py-3 px-4 font-medium text-sm text-muted-foreground">Commission</th>
              <th className="text-left py-3 px-4 font-medium text-sm text-muted-foreground">Date</th>
              <th className="text-left py-3 px-4 font-medium text-sm text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {sales.map((sale) => (
              <tr key={sale.id} data-testid={`row-sale-${sale.id}`}>
                <td className="py-3 px-4">
                  <Checkbox
                    checked={selectedSales.includes(sale.id)}
                    onCheckedChange={(checked) => handleSelectSale(sale.id, checked as boolean)}
                    data-testid={`checkbox-sale-${sale.id}`}
                  />
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center">
                    <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-xs font-bold text-primary-foreground mr-3">
                      <User className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="font-medium">Affiliate</div>
                      <div className="text-xs text-muted-foreground">ID: {sale.affiliateId.slice(-8)}</div>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4">
                  <div>
                    <div className="font-medium">{sale.customerName}</div>
                    <div className="text-xs text-muted-foreground">{sale.customerPhone}</div>
                    {sale.customerEmail && (
                      <div className="text-xs text-muted-foreground">{sale.customerEmail}</div>
                    )}
                  </div>
                </td>
                <td className="py-3 px-4">
                  <div>
                    <div className="font-medium">${sale.totalAmount}</div>
                    <div className="text-xs text-muted-foreground">
                      {getPaymentMethodDisplay(sale.paymentMethod)}
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4 font-medium text-green-600">${sale.commissionAmount}</td>
                <td className="py-3 px-4 text-sm">
                  {new Date(sale.saleDate).toLocaleDateString()}
                </td>
                <td className="py-3 px-4">
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => handleSaleAction(sale.id, "verified")}
                      data-testid={`button-approve-${sale.id}`}
                    >
                      <Check className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleSaleAction(sale.id, "rejected")}
                      data-testid={`button-reject-${sale.id}`}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setViewingSale(sale)}
                          data-testid={`button-view-${sale.id}`}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>Sale Details</DialogTitle>
                        </DialogHeader>
                        {viewingSale && <SaleDetailsView sale={viewingSale} onAction={handleSaleAction} />}
                      </DialogContent>
                    </Dialog>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="lg:hidden space-y-4" data-testid="sales-cards-mobile">
        {sales.map((sale) => (
          <Card key={sale.id} data-testid={`card-sale-${sale.id}`}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-4">
                <Checkbox
                  checked={selectedSales.includes(sale.id)}
                  onCheckedChange={(checked) => handleSelectSale(sale.id, checked as boolean)}
                />
                <Badge variant="outline">${sale.commissionAmount}</Badge>
              </div>
              
              <div className="space-y-2 mb-4">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Customer:</span>
                  <span className="text-sm font-medium">{sale.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Amount:</span>
                  <span className="text-sm font-medium">${sale.totalAmount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Payment:</span>
                  <span className="text-sm">{getPaymentMethodDisplay(sale.paymentMethod)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Date:</span>
                  <span className="text-sm">{new Date(sale.saleDate).toLocaleDateString()}</span>
                </div>
              </div>
              
              <div className="flex gap-2">
                <Button
                  size="sm"
                  className="flex-1"
                  onClick={() => handleSaleAction(sale.id, "verified")}
                >
                  <Check className="mr-2 h-4 w-4" />
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  className="flex-1"
                  onClick={() => handleSaleAction(sale.id, "rejected")}
                >
                  <X className="mr-2 h-4 w-4" />
                  Reject
                </Button>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setViewingSale(sale)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Sale Details</DialogTitle>
                    </DialogHeader>
                    {viewingSale && <SaleDetailsView sale={viewingSale} onAction={handleSaleAction} />}
                  </DialogContent>
                </Dialog>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function SaleDetailsView({ sale, onAction }: { sale: Sale; onAction: (saleId: string, status: string, notes?: string) => void }) {
  const [adminNotes, setAdminNotes] = useState("");

  return (
    <div className="space-y-6" data-testid={`sale-details-${sale.id}`}>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label className="text-sm font-medium text-muted-foreground">Customer Name</Label>
          <p className="font-medium">{sale.customerName}</p>
        </div>
        <div>
          <Label className="text-sm font-medium text-muted-foreground">Phone</Label>
          <p>{sale.customerPhone}</p>
        </div>
        {sale.customerEmail && (
          <div>
            <Label className="text-sm font-medium text-muted-foreground">Email</Label>
            <p>{sale.customerEmail}</p>
          </div>
        )}
        <div>
          <Label className="text-sm font-medium text-muted-foreground">Total Amount</Label>
          <p className="font-medium">${sale.totalAmount}</p>
        </div>
        <div>
          <Label className="text-sm font-medium text-muted-foreground">Commission</Label>
          <p className="font-medium text-green-600">${sale.commissionAmount}</p>
        </div>
        <div>
          <Label className="text-sm font-medium text-muted-foreground">Payment Method</Label>
          <p>{sale.paymentMethod}</p>
        </div>
        <div>
          <Label className="text-sm font-medium text-muted-foreground">Quantity</Label>
          <p>{sale.quantity}</p>
        </div>
        <div>
          <Label className="text-sm font-medium text-muted-foreground">Sale Date</Label>
          <p>{new Date(sale.saleDate).toLocaleDateString()}</p>
        </div>
      </div>

      {sale.location && (
        <div>
          <Label className="text-sm font-medium text-muted-foreground">Location</Label>
          <p>{sale.location}</p>
        </div>
      )}

      {sale.notes && (
        <div>
          <Label className="text-sm font-medium text-muted-foreground">Sale Notes</Label>
          <p className="bg-muted p-3 rounded-lg text-sm">{sale.notes}</p>
        </div>
      )}

      {sale.proofFiles && sale.proofFiles.length > 0 && (
        <div>
          <Label className="text-sm font-medium text-muted-foreground">Proof Files</Label>
          <div className="space-y-2">
            {sale.proofFiles.map((file, index) => (
              <div key={index} className="bg-muted p-2 rounded text-sm">
                {file}
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <Label htmlFor="adminNotes">Admin Notes (Optional)</Label>
        <Textarea
          id="adminNotes"
          value={adminNotes}
          onChange={(e) => setAdminNotes(e.target.value)}
          placeholder="Add notes about this sale verification..."
          className="mt-2"
          data-testid="textarea-admin-notes"
        />
      </div>

      <div className="flex gap-4">
        <Button
          className="flex-1"
          onClick={() => onAction(sale.id, "verified", adminNotes)}
          data-testid="button-approve-detail"
        >
          <Check className="mr-2 h-4 w-4" />
          Approve Sale
        </Button>
        <Button
          variant="destructive"
          className="flex-1"
          onClick={() => onAction(sale.id, "rejected", adminNotes)}
          data-testid="button-reject-detail"
        >
          <X className="mr-2 h-4 w-4" />
          Reject Sale
        </Button>
      </div>
    </div>
  );
}
