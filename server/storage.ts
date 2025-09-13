import {
  users,
  products,
  sales,
  referrals,
  commissions,
  notifications,
  type User,
  type UpsertUser,
  type Product,
  type InsertProduct,
  type Sale,
  type InsertSale,
  type Referral,
  type InsertReferral,
  type Commission,
  type InsertCommission,
  type Notification,
  type InsertNotification,
} from "@shared/schema";
import { randomUUID } from "crypto";
import { emailService } from "./emailService";
import { hashPassword, verifyPassword } from "./customAuth";

// Generate unique numeric user ID as specified in requirements
function generateUniqueUserId(): string {
  return Date.now().toString() + Math.floor(Math.random() * 10000).toString();
}

// Generate referral code
function generateReferralCode(firstName: string, lastName: string): string {
  const base = (firstName.substring(0, 2) + lastName.substring(0, 2)).toUpperCase();
  const numbers = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return base + numbers;
}

// Calculate commission based on user level
function getCommissionRate(level: string): number {
  switch (level) {
    case 'bronze': return 0.12;
    case 'silver': return 0.15;
    case 'gold': return 0.18;
    case 'platinum': return 0.22;
    default: return 0.12;
  }
}

// Update user level based on total sales
function calculateLevel(totalSales: number): string {
  if (totalSales >= 50) return 'platinum';
  if (totalSales >= 26) return 'gold';
  if (totalSales >= 11) return 'silver';
  return 'bronze';
}

export interface IStorage {
  // User operations (for custom authentication)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createAffiliate(userData: any): Promise<User>;
  authenticateUser(email: string, password: string): Promise<User | null>;
  updateUserLevel(userId: string): Promise<void>;
  
  // Product operations
  getProducts(category?: string): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, updates: Partial<Product>): Promise<Product>;
  
  // Sales operations
  getSales(affiliateId?: string, status?: string): Promise<Sale[]>;
  getSale(id: string): Promise<Sale | undefined>;
  createSale(sale: InsertSale): Promise<Sale>;
  updateSaleStatus(id: string, status: string, adminNotes?: string, verifiedBy?: string): Promise<Sale>;
  getSalesByStatus(status: string): Promise<Sale[]>;
  
  // Referral operations
  getReferrals(referrerId: string): Promise<Referral[]>;
  createReferral(referral: InsertReferral): Promise<Referral>;
  
  // Commission operations
  getCommissions(affiliateId?: string): Promise<Commission[]>;
  createCommission(commission: InsertCommission): Promise<Commission>;
  
  // Notification operations
  getNotifications(userId: string): Promise<Notification[]>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationAsRead(id: string): Promise<void>;
  
  // Analytics operations
  getStatistics(): Promise<any>;
  getAffiliateStats(affiliateId: string): Promise<any>;
  getTopPerformers(): Promise<any>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private products: Map<string, Product> = new Map();
  private sales: Map<string, Sale> = new Map();
  private referrals: Map<string, Referral> = new Map();
  private commissions: Map<string, Commission> = new Map();
  private notifications: Map<string, Notification> = new Map();

  constructor() {
    this.initializeDefaultData();
  }

  private initializeDefaultData() {
    // Initialize default products
    const defaultProducts: Product[] = [
      {
        id: "prod1",
        name: "Premium Omega-3 Supplements",
        description: "High-quality fish oil capsules with EPA and DHA for heart and brain health.",
        category: "Health & Wellness",
        costPrice: "25.00",
        sellingPrice: "49.99",
        commissionRate: "0.1800",
        quantityAvailable: 500,
        imageUrl: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?ixlib=rb-4.0.3",
        rating: "4.80",
        reviewCount: 324,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "prod2",
        name: "Luxury Anti-Aging Serum",
        description: "Advanced peptide formula for reducing fine lines and promoting youthful skin.",
        category: "Beauty & Care",
        costPrice: "65.00",
        sellingPrice: "129.99",
        commissionRate: "0.2200",
        quantityAvailable: 200,
        imageUrl: "https://images.unsplash.com/photo-1556228720-195a672e8a03?ixlib=rb-4.0.3",
        rating: "4.90",
        reviewCount: 156,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "prod3",
        name: "Smart Fitness Tracker Pro",
        description: "Advanced fitness tracker with heart rate monitoring and GPS capabilities.",
        category: "Equipment",
        costPrice: "120.00",
        sellingPrice: "199.99",
        commissionRate: "0.1500",
        quantityAvailable: 150,
        imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3",
        rating: "4.70",
        reviewCount: 892,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    ];

    defaultProducts.forEach(product => {
      this.products.set(product.id, product);
    });
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const existingUser = this.users.get(userData.id || "");
    
    if (existingUser) {
      const updatedUser: User = {
        ...existingUser,
        ...userData,
        updatedAt: new Date(),
      };
      this.users.set(updatedUser.id, updatedUser);
      return updatedUser;
    }
    
    const userId = userData.id || generateUniqueUserId();
    const newUser: User = {
      id: userId,
      email: userData.email || null,
      firstName: userData.firstName || null,
      lastName: userData.lastName || null,
      profileImageUrl: userData.profileImageUrl || null,
      username: null,
      phone: null,
      role: "affiliate",
      referralCode: userData.firstName && userData.lastName ? 
        generateReferralCode(userData.firstName, userData.lastName) : null,
      referredBy: null,
      level: "bronze",
      totalSales: 0,
      totalCommissions: "0.00",
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    this.users.set(userId, newUser);
    return newUser;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async authenticateUser(email: string, password: string): Promise<User | null> {
    const user = await this.getUserByEmail(email);
    if (!user || !user.isActive) {
      return null;
    }

    const isValid = await verifyPassword(password, user.passwordHash);
    return isValid ? user : null;
  }

  async createAffiliate(userData: any): Promise<User> {
    const userId = generateUniqueUserId();
    const referralCode = generateReferralCode(userData.firstName, userData.lastName);
    const passwordHash = await hashPassword(userData.password);
    
    const newUser: User = {
      id: userId,
      email: userData.email,
      passwordHash,
      firstName: userData.firstName,
      lastName: userData.lastName,
      profileImageUrl: null,
      username: userData.username,
      phone: userData.phone,
      role: "affiliate",
      referralCode,
      referredBy: userData.referralCode || null,
      level: "bronze",
      totalSales: 0,
      totalCommissions: "0.00",
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.users.set(userId, newUser);

    // Create referral relationship if referral code was used
    if (userData.referralCode) {
      const referrer = Array.from(this.users.values()).find(u => u.referralCode === userData.referralCode);
      if (referrer) {
        await this.createReferral({
          referrerId: referrer.id,
          referredId: userId,
          bonusAmount: "10.00",
          status: "active",
        });
      }
    }

    // Send welcome email
    try {
      await emailService.sendWelcomeEmail(
        newUser.email || '',
        newUser.firstName || 'New Affiliate',
        newUser.referralCode || ''
      );
    } catch (error) {
      console.log('Welcome email failed to send:', error);
    }

    return newUser;
  }

  async updateUserLevel(userId: string): Promise<void> {
    const user = this.users.get(userId);
    if (!user) return;

    const newLevel = calculateLevel(user.totalSales || 0);
    if (newLevel !== user.level) {
      user.level = newLevel;
      user.updatedAt = new Date();
      this.users.set(userId, user);

      // Create notification for level up
      await this.createNotification({
        userId,
        title: "🎉 Level Up!",
        message: `Congratulations! You've reached ${newLevel.charAt(0).toUpperCase() + newLevel.slice(1)} level with ${getCommissionRate(newLevel) * 100}% commission rate!`,
        type: "success",
      });

      // Send level up email
      try {
        await emailService.sendLevelUpNotification(
          user.email || '',
          user.firstName || 'Affiliate',
          newLevel,
          getCommissionRate(newLevel) * 100
        );
      } catch (error) {
        console.log('Level up email failed to send:', error);
      }
    }
  }

  // Product operations
  async getProducts(category?: string): Promise<Product[]> {
    const products = Array.from(this.products.values()).filter(p => p.isActive);
    if (category && category !== "All Products") {
      return products.filter(p => p.category === category);
    }
    return products;
  }

  async getProduct(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async createProduct(productData: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const product: Product = {
      id,
      ...productData,
      description: productData.description || null,
      quantityAvailable: productData.quantityAvailable || 0,
      imageUrl: productData.imageUrl || null,
      rating: productData.rating || "0.00",
      reviewCount: productData.reviewCount || 0,
      isActive: productData.isActive !== undefined ? productData.isActive : true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.products.set(id, product);
    return product;
  }

  async updateProduct(id: string, updates: Partial<Product>): Promise<Product> {
    const product = this.products.get(id);
    if (!product) throw new Error("Product not found");
    
    const updatedProduct = { ...product, ...updates, updatedAt: new Date() };
    this.products.set(id, updatedProduct);
    return updatedProduct;
  }

  // Sales operations
  async getSales(affiliateId?: string, status?: string): Promise<Sale[]> {
    let sales = Array.from(this.sales.values());
    
    if (affiliateId) {
      sales = sales.filter(s => s.affiliateId === affiliateId);
    }
    
    if (status) {
      sales = sales.filter(s => s.status === status);
    }
    
    return sales.sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  async getSale(id: string): Promise<Sale | undefined> {
    return this.sales.get(id);
  }

  async createSale(saleData: InsertSale): Promise<Sale> {
    const id = randomUUID();
    const product = await this.getProduct(saleData.productId);
    const affiliate = await this.getUser(saleData.affiliateId);
    
    if (!product || !affiliate) {
      throw new Error("Product or affiliate not found");
    }

    const commissionRate = getCommissionRate(affiliate.level);
    const commissionAmount = (parseFloat(saleData.totalAmount || "0") * commissionRate).toFixed(2);

    const sale: Sale = {
      id,
      ...saleData,
      location: saleData.location || null,
      customerEmail: saleData.customerEmail || null,
      quantity: saleData.quantity || 1,
      notes: saleData.notes || null,
      saleDate: saleData.saleDate || new Date(),
      commissionAmount,
      status: "pending",
      adminNotes: null,
      verifiedBy: null,
      verifiedAt: null,
      createdAt: new Date(),
    };

    this.sales.set(id, sale);

    // Create notification for affiliate
    await this.createNotification({
      userId: saleData.affiliateId,
      title: "Sale Submitted",
      message: `Your sale for ${product.name} has been submitted for verification.`,
      type: "info",
    });

    return sale;
  }

  async updateSaleStatus(id: string, status: string, adminNotes?: string, verifiedBy?: string): Promise<Sale> {
    const sale = this.sales.get(id);
    if (!sale) throw new Error("Sale not found");

    sale.status = status;
    sale.adminNotes = adminNotes || null;
    sale.verifiedBy = verifiedBy || null;
    sale.verifiedAt = status === "verified" ? new Date() : null;

    this.sales.set(id, sale);

    // Update affiliate stats if verified
    if (status === "verified") {
      const affiliate = this.users.get(sale.affiliateId);
      if (affiliate) {
        affiliate.totalSales = (affiliate.totalSales || 0) + (sale.quantity || 1);
        affiliate.totalCommissions = (parseFloat(affiliate.totalCommissions || "0") + parseFloat(sale.commissionAmount)).toFixed(2);
        this.users.set(affiliate.id, affiliate);
        
        // Check for level up
        await this.updateUserLevel(affiliate.id);

        // Create commission record
        await this.createCommission({
          affiliateId: sale.affiliateId,
          saleId: id,
          type: "sale_commission",
          amount: sale.commissionAmount,
          status: "pending",
        });
      }
    }

    // Create notification
    const notificationTitle = status === "verified" ? "Sale Verified! 🎉" : "Sale Update";
    const notificationMessage = status === "verified" ? 
      `Your sale has been verified! Commission: $${sale.commissionAmount}` :
      `Your sale status has been updated to ${status}.`;

    await this.createNotification({
      userId: sale.affiliateId,
      title: notificationTitle,
      message: notificationMessage,
      type: status === "verified" ? "success" : "info",
    });

    // Send status update email
    try {
      const affiliate = this.users.get(sale.affiliateId);
      const product = this.products.get(sale.productId);
      if (affiliate && product) {
        await emailService.sendSaleStatusUpdate(
          affiliate.email || '',
          affiliate.firstName || 'Affiliate',
          product.name || 'Product',
          status,
          status === "verified" ? sale.commissionAmount : undefined
        );
      }
    } catch (error) {
      console.log('Sale status email failed to send:', error);
    }

    return sale;
  }

  async getSalesByStatus(status: string): Promise<Sale[]> {
    return Array.from(this.sales.values())
      .filter(s => s.status === status)
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  // Referral operations
  async getReferrals(referrerId: string): Promise<Referral[]> {
    return Array.from(this.referrals.values())
      .filter(r => r.referrerId === referrerId)
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  async createReferral(referralData: InsertReferral): Promise<Referral> {
    const id = randomUUID();
    const referral: Referral = {
      id,
      ...referralData,
      status: referralData.status || "active",
      bonusAmount: referralData.bonusAmount || "0.00",
      createdAt: new Date(),
    };
    this.referrals.set(id, referral);
    return referral;
  }

  // Commission operations
  async getCommissions(affiliateId?: string): Promise<Commission[]> {
    let commissions = Array.from(this.commissions.values());
    
    if (affiliateId) {
      commissions = commissions.filter(c => c.affiliateId === affiliateId);
    }
    
    return commissions.sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  async createCommission(commissionData: InsertCommission): Promise<Commission> {
    const id = randomUUID();
    const commission: Commission = {
      id,
      ...commissionData,
      saleId: commissionData.saleId || null,
      referralId: commissionData.referralId || null,
      status: commissionData.status || "pending",
      paidAt: null,
      createdAt: new Date(),
    };
    this.commissions.set(id, commission);
    return commission;
  }

  // Notification operations
  async getNotifications(userId: string): Promise<Notification[]> {
    return Array.from(this.notifications.values())
      .filter(n => n.userId === userId)
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  async createNotification(notificationData: InsertNotification): Promise<Notification> {
    const id = randomUUID();
    const notification: Notification = {
      id,
      ...notificationData,
      isRead: false,
      createdAt: new Date(),
    };
    this.notifications.set(id, notification);
    return notification;
  }

  async markNotificationAsRead(id: string): Promise<void> {
    const notification = this.notifications.get(id);
    if (notification) {
      notification.isRead = true;
      this.notifications.set(id, notification);
    }
  }

  // Analytics operations
  async getStatistics(): Promise<any> {
    const totalAffiliates = Array.from(this.users.values()).filter(u => u.role === "affiliate").length;
    const totalSales = Array.from(this.sales.values()).filter(s => s.status === "verified").length;
    const totalCommissions = Array.from(this.commissions.values())
      .reduce((sum, c) => sum + parseFloat(c.amount), 0);
    const avgMonthlyEarnings = totalAffiliates > 0 ? (totalCommissions / totalAffiliates) : 0;

    return {
      totalAffiliates,
      totalSales,
      totalCommissions: totalCommissions.toFixed(2),
      avgMonthlyEarnings: avgMonthlyEarnings.toFixed(2),
    };
  }

  async getAffiliateStats(affiliateId: string): Promise<any> {
    const affiliate = this.users.get(affiliateId);
    const sales = await this.getSales(affiliateId);
    const referrals = await this.getReferrals(affiliateId);
    const commissions = await this.getCommissions(affiliateId);

    const verifiedSales = sales.filter(s => s.status === "verified");
    const pendingSales = sales.filter(s => s.status === "pending");
    
    return {
      level: affiliate?.level || "bronze",
      totalSales: affiliate?.totalSales || 0,
      totalCommissions: affiliate?.totalCommissions || "0.00",
      verifiedSales: verifiedSales.length,
      pendingSales: pendingSales.length,
      totalReferrals: referrals.length,
      commissionRate: getCommissionRate(affiliate?.level || "bronze"),
    };
  }

  async getTopPerformers(): Promise<any> {
    const affiliates = Array.from(this.users.values())
      .filter(u => u.role === "affiliate")
      .sort((a, b) => parseFloat(b.totalCommissions) - parseFloat(a.totalCommissions))
      .slice(0, 3);

    return affiliates.map(affiliate => ({
      id: affiliate.id,
      name: `${affiliate.firstName || 'Unknown'} ${affiliate.lastName || 'User'}`,
      level: affiliate.level || 'bronze',
      totalSales: affiliate.totalSales || 0,
      totalCommissions: affiliate.totalCommissions || '0.00',
      initials: `${affiliate.firstName?.charAt(0) || 'U'}${affiliate.lastName?.charAt(0) || 'U'}`,
    }));
  }
}

export const storage = new MemStorage();
