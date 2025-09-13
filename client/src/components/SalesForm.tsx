import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Upload, CalendarDays } from "lucide-react";

const saleFormSchema = z.object({
  productId: z.string().min(1, "Please select a product"),
  quantity: z.number().min(1, "Quantity must be at least 1"),
  customerName: z.string().min(2, "Customer name must be at least 2 characters"),
  customerPhone: z.string().min(10, "Please enter a valid phone number"),
  customerEmail: z.string().email("Please enter a valid email").optional().or(z.literal("")),
  totalAmount: z.string().min(1, "Please enter the total amount"),
  paymentMethod: z.string().min(1, "Please select a payment method"),
  notes: z.string().optional(),
  location: z.string().optional(),
  saleDate: z.string().min(1, "Please select a sale date"),
});

type SaleFormData = z.infer<typeof saleFormSchema>;

interface Product {
  id: string;
  name: string;
  sellingPrice: string;
  commissionRate: string;
}

interface SalesFormProps {
  products: Product[];
  onSuccess: () => void;
}

export default function SalesForm({ products, onSuccess }: SalesFormProps) {
  const { toast } = useToast();
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  const form = useForm<SaleFormData>({
    resolver: zodResolver(saleFormSchema),
    defaultValues: {
      productId: "",
      quantity: 1,
      customerName: "",
      customerPhone: "",
      customerEmail: "",
      totalAmount: "",
      paymentMethod: "",
      notes: "",
      location: "",
      saleDate: new Date().toISOString().split('T')[0],
    },
  });

  const createSale = useMutation({
    mutationFn: async (data: SaleFormData) => {
      // Convert quantity to number and calculate total if needed
      const submitData = {
        ...data,
        quantity: Number(data.quantity),
        totalAmount: data.totalAmount,
        proofFiles: selectedFiles.map(f => f.name), // In real app, upload files first
      };
      
      await apiRequest("POST", "/api/affiliate/sales", submitData);
    },
    onSuccess: () => {
      toast({
        title: "Sale Submitted!",
        description: "Your sale has been submitted for admin verification.",
      });
      form.reset();
      setSelectedFiles([]);
      onSuccess();
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to submit sale",
        variant: "destructive",
      });
    },
  });

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setSelectedFiles(prev => [...prev, ...files]);
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const onSubmit = (data: SaleFormData) => {
    createSale.mutate(data);
  };

  // Calculate commission when product and quantity change
  const selectedProduct = products.find(p => p.id === form.watch("productId"));
  const quantity = form.watch("quantity");
  const estimatedCommission = selectedProduct && quantity 
    ? (parseFloat(selectedProduct.sellingPrice) * quantity * parseFloat(selectedProduct.commissionRate)).toFixed(2)
    : "0.00";

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" data-testid="form-sales">
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="productId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Product</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-product">
                      <SelectValue placeholder="Select a product" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {products.map((product) => (
                      <SelectItem key={product.id} value={product.id}>
                        {product.name} - ${product.sellingPrice}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="quantity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Quantity</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    min="1" 
                    {...field}
                    onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                    data-testid="input-quantity"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="customerName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Customer Name</FormLabel>
                <FormControl>
                  <Input placeholder="John Doe" {...field} data-testid="input-customer-name" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="customerPhone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Customer Phone</FormLabel>
                <FormControl>
                  <Input placeholder="+1 (555) 123-4567" {...field} data-testid="input-customer-phone" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="customerEmail"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Customer Email (Optional)</FormLabel>
              <FormControl>
                <Input type="email" placeholder="john@example.com" {...field} data-testid="input-customer-email" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="totalAmount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Total Amount ($)</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="99.99" 
                    {...field}
                    data-testid="input-total-amount"
                  />
                </FormControl>
                <FormMessage />
                {selectedProduct && (
                  <p className="text-xs text-muted-foreground">
                    Suggested: ${(parseFloat(selectedProduct.sellingPrice) * quantity).toFixed(2)}
                  </p>
                )}
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="paymentMethod"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Payment Method</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-payment-method">
                      <SelectValue placeholder="Select payment method" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="cash">Cash on Delivery</SelectItem>
                    <SelectItem value="online">Online Payment</SelectItem>
                    <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="location"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Location (Optional)</FormLabel>
                <FormControl>
                  <Input placeholder="City, State" {...field} data-testid="input-location" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="saleDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Sale Date</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input type="date" {...field} data-testid="input-sale-date" />
                    <CalendarDays className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes (Optional)</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Additional notes about the sale..." 
                  {...field} 
                  data-testid="textarea-notes"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* File Upload */}
        <div>
          <Label>Proof of Sale (Optional)</Label>
          <div className="mt-2">
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-border rounded-lg cursor-pointer hover:bg-accent/50 transition-colors">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Upload className="w-8 h-8 mb-3 text-muted-foreground" />
                <p className="mb-2 text-sm text-muted-foreground">
                  <span className="font-semibold">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-muted-foreground">PNG, JPG, PDF up to 10MB</p>
              </div>
              <input 
                type="file" 
                className="hidden" 
                multiple 
                accept="image/*,.pdf"
                onChange={handleFileUpload}
                data-testid="input-file-upload"
              />
            </label>
          </div>
          
          {selectedFiles.length > 0 && (
            <div className="mt-4 space-y-2">
              <p className="text-sm font-medium">Selected files:</p>
              {selectedFiles.map((file, index) => (
                <div key={index} className="flex items-center justify-between bg-accent/30 p-2 rounded">
                  <span className="text-sm">{file.name}</span>
                  <Button 
                    type="button" 
                    variant="ghost" 
                    size="sm"
                    onClick={() => removeFile(index)}
                    data-testid={`button-remove-file-${index}`}
                  >
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Commission Preview */}
        {selectedProduct && (
          <div className="bg-accent/30 rounded-lg p-4">
            <h4 className="font-medium mb-2">Commission Preview</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Commission Rate:</span>
                <span className="ml-2 font-medium">{(parseFloat(selectedProduct.commissionRate) * 100).toFixed(1)}%</span>
              </div>
              <div>
                <span className="text-muted-foreground">Estimated Earning:</span>
                <span className="ml-2 font-medium text-green-600" data-testid="text-estimated-commission">
                  ${estimatedCommission}
                </span>
              </div>
            </div>
          </div>
        )}

        <Button 
          type="submit" 
          className="w-full" 
          disabled={createSale.isPending}
          data-testid="button-submit-sale"
        >
          {createSale.isPending ? "Submitting..." : "Submit Sale for Verification"}
        </Button>
      </form>
    </Form>
  );
}
