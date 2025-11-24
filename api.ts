
import { User, Investment, Transaction, DashboardStats, AdminStats, WaitlistEntry, Business, Product, EscrowOrder } from '../types';

class AgrocoAPI {
  private users: any[];
  private investments: Investment[];
  private transactions: Transaction[];
  private waitlist: WaitlistEntry[];
  private businesses: Business[];
  private products: Product[];
  private orders: EscrowOrder[];

  constructor() {
    // Initialize with mock data
    this.users = [
      { 
        id: 1, 
        name: 'Demo User', 
        email: 'demo@agroco.test', 
        password: 'demo123', 
        mainBalance: 50000,
        profitBalance: 4500,
        createdAt: '2024-01-15',
        role: 'user',
        affiliateCode: 'DEMO123',
        referralEarnings: 150
      },
      { 
        id: 2, 
        name: 'Prosper Obiesie', 
        email: 'obiesieprosper@gmail.com', 
        password: 'admin3045', 
        mainBalance: 75000,
        profitBalance: 21000,
        createdAt: '2024-02-01',
        role: 'admin',
        affiliateCode: 'ADMIN01',
        referralEarnings: 0
      },
      {
        id: 3,
        name: 'Alice Johnson', 
        email: 'alice@test.com', 
        password: 'password', 
        mainBalance: 12500,
        profitBalance: 3200,
        createdAt: '2024-03-10',
        role: 'user',
        affiliateCode: 'ALICE88',
        referralEarnings: 0
      },
      {
        id: 4,
        name: 'Green Valley Global',
        email: 'supply@greenvalley.test',
        password: 'password',
        mainBalance: 5000,
        profitBalance: 10000,
        createdAt: '2024-01-01',
        role: 'user',
        affiliateCode: 'GREEN99',
        referralEarnings: 500
      }
    ];
    
    this.investments = [
      { 
        id: 1, 
        userId: 1, 
        plan: 'fisher-unit', 
        planName: "Fisher's Unit Plan",
        amount: 5000, 
        status: 'active', 
        createdAt: '2024-10-01',
        currentReturn: 1500,
        daysActive: 15,
        dailyRate: 0.02
      },
      { 
        id: 2, 
        userId: 1, 
        plan: 'agroco-farm', 
        planName: 'Agroco Farm Plan',
        amount: 10000, 
        status: 'active', 
        createdAt: '2024-09-15',
        currentReturn: 3000,
        daysActive: 30,
        dailyRate: 0.04
      }
    ];
    
    this.transactions = [
      { id: 1, userId: 1, userName: 'Demo User', type: 'deposit', amount: 50000, status: 'completed', createdAt: '2024-09-01T10:00:00', description: 'Initial Deposit - BTC', method: 'btc' },
      { id: 2, userId: 1, userName: 'Demo User', type: 'investment', amount: 5000, status: 'completed', createdAt: '2024-10-01T14:30:00', description: "Fisher's Unit Plan" },
      { id: 3, userId: 1, userName: 'Demo User', type: 'profit', amount: 100, status: 'completed', createdAt: '2024-10-02T00:00:00', description: 'Daily ROI - Fisher Unit' },
      { id: 4, userId: 3, userName: 'Alice Johnson', type: 'withdrawal', amount: 1500, status: 'pending', createdAt: '2024-10-25T09:15:00', description: 'Withdrawal to ETH', method: 'eth', address: '0x71C...9A2' },
      { id: 5, userId: 1, userName: 'Demo User', type: 'deposit', amount: 2500, status: 'pending', createdAt: '2024-10-26T11:20:00', description: 'Deposit via USDT', method: 'usdt' }
    ];

    this.waitlist = [
      { email: 'earlybird@crypto.com', createdAt: '2024-10-20T08:30:00' },
      { email: 'investor@whale.net', createdAt: '2024-10-22T14:15:00' }
    ];

    this.businesses = [
      {
        id: 1,
        userId: 4,
        name: 'Green Valley Global',
        description: 'Premium agricultural tools, real estate, and utility management.',
        category: 'Real Estate',
        verified: true,
        joinedAt: '2024-01-01',
        ownerIdImage: 'mock_id.jpg',
        businessImage: 'mock_biz.jpg'
      }
    ];

    this.products = [
      {
        id: 1,
        businessId: 1,
        sellerName: 'Green Valley Global',
        name: '5 Acres Farm Land - Texas',
        price: 45000,
        image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80',
        description: 'Prime agricultural land suitable for cattle or crops. Includes water rights.',
        category: 'Real Estate',
        createdAt: '2024-01-05'
      },
      {
        id: 2,
        businessId: 1,
        sellerName: 'Green Valley Global',
        name: 'Solar Irrigation Pump',
        price: 1200,
        image: 'https://images.unsplash.com/photo-1592833159155-c62df1b65634?auto=format&fit=crop&w=800&q=80',
        description: 'High-efficiency solar water pump for off-grid irrigation. Capable of pumping 5000L/hour.',
        category: 'Equipment',
        createdAt: '2024-01-05'
      },
       {
        id: 3,
        businessId: 1,
        sellerName: 'Green Valley Global',
        name: 'Annual Crop Insurance',
        price: 299,
        image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=800&q=80',
        description: 'Full coverage insurance for drought, flood, and pest damage for up to 10 acres.',
        category: 'Insurance',
        createdAt: '2024-02-15'
      }
    ];

    this.orders = [];
  }

  async register(name: string, email: string, password: string): Promise<{ success: boolean; user: User }> {
    await this.delay(500);
    if (this.users.find(u => u.email === email)) {
      throw new Error('Email already exists');
    }
    const affiliateCode = name.substring(0, 3).toUpperCase() + Math.floor(Math.random() * 1000);
    const user = { 
      id: this.users.length + 1, 
      name, 
      email, 
      password,
      mainBalance: 0,
      profitBalance: 0,
      createdAt: new Date().toISOString(),
      role: 'user',
      affiliateCode,
      referralEarnings: 0
    };
    this.users.push(user);
    return { success: true, user: this.sanitizeUser(user) };
  }

  async login(email: string, password: string): Promise<{ success: boolean; user: User; token: string }> {
    await this.delay(500);
    const user = this.users.find(u => u.email === email && u.password === password);
    if (!user) {
      throw new Error('Invalid email or password');
    }
    return { success: true, user: this.sanitizeUser(user), token: 'token-' + user.id };
  }

  async createDeposit(userId: number, data: { amount: number; method: string; address?: string }): Promise<{ success: boolean; deposit: Transaction }> {
    await this.delay(700);
    const user = this.users.find(u => u.id === userId);
    const deposit: Transaction = {
      id: this.transactions.length + 1,
      userId,
      userName: user?.name || 'Unknown',
      type: 'deposit',
      amount: data.amount,
      status: 'pending',
      description: `Deposit via ${data.method.toUpperCase()}`,
      createdAt: new Date().toISOString(),
      method: data.method,
      address: data.address
    };
    
    this.transactions.unshift(deposit); // Add to top
    return { success: true, deposit };
  }

  async createWithdrawal(userId: number, data: { amount: number; method: string; walletAddress: string }): Promise<{ success: boolean; withdrawal: Transaction }> {
    await this.delay(700);
    const user = this.users.find(u => u.id === userId);
    
    if (data.amount > user.profitBalance) {
      throw new Error('Insufficient profit balance');
    }
    
    const withdrawal: Transaction = {
      id: this.transactions.length + 1,
      userId,
      userName: user?.name || 'Unknown',
      type: 'withdrawal',
      amount: data.amount,
      status: 'pending',
      description: `Withdrawal to ${data.method.toUpperCase()}`,
      createdAt: new Date().toISOString(),
      method: data.method,
      address: data.walletAddress
    };
    
    this.transactions.unshift(withdrawal);
    user.profitBalance -= data.amount;
    
    return { success: true, withdrawal };
  }

  async createInvestment(userId: number, data: { plan: string; planName: string; amount: number; dailyRate: number }): Promise<{ success: boolean; investment: Investment }> {
    await this.delay(700);
    const user = this.users.find(u => u.id === userId);
    
    if (data.amount > user.mainBalance) {
      throw new Error('Insufficient main balance');
    }
    
    const investment: Investment = {
      id: this.investments.length + 1,
      userId,
      ...data,
      status: 'active',
      createdAt: new Date().toISOString(),
      currentReturn: 0,
      daysActive: 0
    };
    
    this.investments.push(investment);
    user.mainBalance -= data.amount;
    
    this.transactions.unshift({
      id: this.transactions.length + 1,
      userId,
      userName: user.name,
      type: 'investment',
      amount: data.amount,
      status: 'completed',
      description: data.planName,
      createdAt: new Date().toISOString()
    });
    
    return { success: true, investment };
  }

  async getUserData(userId: number): Promise<{ user: User; stats: DashboardStats }> {
    await this.delay(300);
    const user = this.users.find(u => u.id === userId);
    if (!user) throw new Error('User not found');
    
    const userInvestments = this.investments.filter(inv => inv.userId === userId);
    const totalInvested = userInvestments.reduce((sum, inv) => sum + inv.amount, 0);
    const totalProfit = userInvestments.reduce((sum, inv) => sum + (inv.currentReturn || 0), 0);
    const activeInvestments = userInvestments.filter(inv => inv.status === 'active').length;
    
    const deposits = this.transactions.filter(t => t.userId === userId && t.type === 'deposit');
    const totalDeposits = deposits.reduce((sum, d) => sum + d.amount, 0);
    
    return {
      user: this.sanitizeUser(user),
      stats: {
        mainBalance: user.mainBalance,
        profitBalance: user.profitBalance,
        totalInvested,
        totalProfit,
        totalDeposits,
        activeInvestments,
        totalBalance: user.mainBalance + user.profitBalance,
        referralEarnings: user.referralEarnings || 0
      }
    };
  }

  async getUserInvestments(userId: number): Promise<Investment[]> {
    await this.delay(300);
    return this.investments.filter(inv => inv.userId === userId);
  }

  async getTransactions(userId: number, filter: string = 'all'): Promise<Transaction[]> {
    await this.delay(300);
    let txs = this.transactions.filter(tx => tx.userId === userId);
    
    if (filter !== 'all') {
      txs = txs.filter(tx => tx.type === filter);
    }
    
    return txs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async joinWaitlist(email: string): Promise<{ success: boolean }> {
    await this.delay(800);
    if (this.waitlist.find(w => w.email === email)) {
      throw new Error('Email is already on the waitlist!');
    }
    this.waitlist.unshift({
      email,
      createdAt: new Date().toISOString()
    });
    return { success: true };
  }

  // --- Marketplace Methods ---

  async getProducts(search?: string): Promise<Product[]> {
    await this.delay(400);
    if (!search) return [...this.products];
    return this.products.filter(p => 
      p.name.toLowerCase().includes(search.toLowerCase()) || 
      p.description.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
    );
  }

  async getBusinessByUserId(userId: number): Promise<Business | undefined> {
    await this.delay(300);
    return this.businesses.find(b => b.userId === userId);
  }

  async registerBusiness(userId: number, data: { name: string; description: string; category: string; ownerIdImage: string; businessImage: string }): Promise<Business> {
    await this.delay(1500); // Increased delay for "Verification"
    const existing = this.businesses.find(b => b.userId === userId);
    if (existing) throw new Error("User already has a registered business.");

    if (!data.ownerIdImage || !data.businessImage) {
      throw new Error("Strict ID and Premise verification is required.");
    }

    const business: Business = {
      id: this.businesses.length + 1,
      userId,
      name: data.name,
      description: data.description,
      category: data.category,
      verified: true, // Mock verification as "true" after delay for demo
      joinedAt: new Date().toISOString(),
      ownerIdImage: data.ownerIdImage,
      businessImage: data.businessImage
    };
    this.businesses.push(business);
    return business;
  }

  async addProduct(userId: number, data: { name: string; price: number; image: string; description: string; category: string }): Promise<Product> {
    await this.delay(600);
    const business = this.businesses.find(b => b.userId === userId);
    if (!business) throw new Error("You must register a business first.");

    const product: Product = {
      id: this.products.length + 1,
      businessId: business.id,
      sellerName: business.name,
      ...data,
      createdAt: new Date().toISOString()
    };
    this.products.unshift(product);
    return product;
  }

  async createEscrowOrder(userId: number, productId: number): Promise<EscrowOrder> {
    await this.delay(1000);
    const user = this.users.find(u => u.id === userId);
    const product = this.products.find(p => p.id === productId);
    
    if (!user) throw new Error("User not found");
    if (!product) throw new Error("Product not found");

    if (user.mainBalance < product.price) {
      throw new Error("Insufficient funds in Main Balance to cover escrow.");
    }

    const business = this.businesses.find(b => b.id === product.businessId);
    const sellerId = business ? business.userId : 0;

    if (userId === sellerId) {
      throw new Error("You cannot buy your own product.");
    }

    // 1% Ecosystem Fee Calculation
    const feePercentage = 0.01;
    const feeAmount = product.price * feePercentage;
    const sellerNetAmount = product.price - feeAmount;

    // Deduct full amount from buyer (Price)
    user.mainBalance -= product.price;

    // Create transaction record for buyer
    this.transactions.unshift({
      id: this.transactions.length + 1,
      userId,
      userName: user.name,
      type: 'escrow_debit',
      amount: product.price,
      status: 'completed',
      description: `Escrow Payment (AGC): ${product.name}`,
      createdAt: new Date().toISOString()
    });

    const order: EscrowOrder = {
      id: this.orders.length + 1,
      buyerId: userId,
      sellerId: sellerId,
      productId: product.id,
      productName: product.name,
      amount: product.price,
      fee: feeAmount,
      netAmount: sellerNetAmount,
      currency: 'AGC',
      status: 'pending_fulfillment', // Initial status for best escrow flow
      verificationStatus: 'unverified',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.orders.unshift(order);
    return order;
  }

  async verifyBiometric(userId: number): Promise<boolean> {
    // Simulate a face verification backend call
    await this.delay(2500);
    return true;
  }

  async fulfillOrder(userId: number, orderId: number, details: string): Promise<EscrowOrder> {
    await this.delay(800);
    const order = this.orders.find(o => o.id === orderId);
    if (!order) throw new Error("Order not found");
    if (order.sellerId !== userId) throw new Error("Unauthorized");
    if (order.status !== 'pending_fulfillment') throw new Error("Order cannot be fulfilled in current state");

    order.status = 'fulfilled';
    order.fulfillmentDetails = details;
    order.updatedAt = new Date().toISOString();
    return order;
  }

  async disputeOrder(userId: number, orderId: number, reason: string): Promise<EscrowOrder> {
    await this.delay(800);
    const order = this.orders.find(o => o.id === orderId);
    if (!order) throw new Error("Order not found");
    if (order.buyerId !== userId && order.sellerId !== userId) throw new Error("Unauthorized");
    if (order.status === 'completed') throw new Error("Cannot dispute completed order");

    order.status = 'disputed';
    order.disputeReason = reason;
    order.updatedAt = new Date().toISOString();
    return order;
  }

  async getUserOrders(userId: number): Promise<{ buying: EscrowOrder[], selling: EscrowOrder[] }> {
    await this.delay(400);
    const buying = this.orders.filter(o => o.buyerId === userId);
    const selling = this.orders.filter(o => o.sellerId === userId);
    return { buying, selling };
  }

  async confirmOrderReceipt(userId: number, orderId: number): Promise<EscrowOrder> {
    await this.delay(800);
    const order = this.orders.find(o => o.id === orderId);
    if (!order) throw new Error("Order not found");
    if (order.buyerId !== userId) throw new Error("Unauthorized action");
    if (order.status === 'completed') throw new Error("Order already completed");
    
    // Allow release from pending_fulfillment OR fulfilled, but generally expect fulfilled.
    
    order.status = 'completed';
    order.verificationStatus = 'verified';
    order.updatedAt = new Date().toISOString();

    // Release funds to seller (Net amount after 1% fee)
    const seller = this.users.find(u => u.id === order.sellerId);
    if (seller) {
      seller.profitBalance += order.netAmount; // Sellers receive funds in profit balance (withdrawable)
      
      this.transactions.unshift({
        id: this.transactions.length + 1,
        userId: seller.id,
        userName: seller.name,
        type: 'escrow_credit',
        amount: order.netAmount,
        status: 'completed',
        description: `Escrow Release (AGC): ${order.productName}`,
        createdAt: new Date().toISOString()
      });
    }

    return order;
  }

  // --- Admin Methods ---

  async getAllUsers(): Promise<User[]> {
    await this.delay(500);
    return this.users.map(u => this.sanitizeUser(u));
  }

  async getAllTransactions(): Promise<Transaction[]> {
    await this.delay(500);
    return this.transactions.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async getWaitlist(): Promise<WaitlistEntry[]> {
    await this.delay(500);
    return [...this.waitlist];
  }

  async getAdminStats(): Promise<AdminStats> {
    await this.delay(500);
    const totalUsers = this.users.length;
    const totalInvested = this.investments.reduce((sum, inv) => sum + inv.amount, 0);
    const totalDeposits = this.transactions
      .filter(t => t.type === 'deposit' && t.status === 'completed')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const pendingWithdrawalsTxs = this.transactions.filter(t => t.type === 'withdrawal' && t.status === 'pending');
    
    return {
      totalUsers,
      totalInvested,
      totalDeposits,
      pendingWithdrawals: pendingWithdrawalsTxs.length,
      pendingWithdrawalsAmount: pendingWithdrawalsTxs.reduce((sum, t) => sum + t.amount, 0),
      totalWaitlist: this.waitlist.length
    };
  }

  async updateTransactionStatus(txId: number, status: 'completed' | 'rejected'): Promise<Transaction> {
    await this.delay(600);
    const tx = this.transactions.find(t => t.id === txId);
    if (!tx) throw new Error('Transaction not found');
    
    tx.status = status;
    
    // If rejected withdrawal, refund the user
    if (tx.type === 'withdrawal' && status === 'rejected') {
      const user = this.users.find(u => u.id === tx.userId);
      if (user) {
        user.profitBalance += tx.amount;
      }
    }
    
    // If approved deposit, credit the user
    if (tx.type === 'deposit' && status === 'completed') {
       const user = this.users.find(u => u.id === tx.userId);
       if (user) {
         user.mainBalance += tx.amount;
       }
    }

    return tx;
  }

  private sanitizeUser(user: any): User {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...safeUser } = user;
    return safeUser as User;
  }

  private delay(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export const api = new AgrocoAPI();
