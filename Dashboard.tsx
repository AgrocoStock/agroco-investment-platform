
import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { User, DashboardStats, Investment, Transaction, Plan } from '../types';
import { 
  Wallet, TrendingUp, BarChart3, DollarSign, ArrowDownLeft, 
  ArrowUpRight, RefreshCw, PieChart, Download, PlusCircle, MinusCircle, Users, Copy 
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Modal } from '../components/ui/Modal';

interface DashboardProps {
  user: User;
}

export const Dashboard: React.FC<DashboardProps> = ({ user }) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'deposit' | 'withdraw' | 'invest' | 'history'>('overview');

  // Modal States
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [showInvestModal, setShowInvestModal] = useState(false);
  
  // Form States
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('btc');
  const [walletAddress, setWalletAddress] = useState('');
  const [selectedPlanId, setSelectedPlanId] = useState('');
  const [processing, setProcessing] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [copied, setCopied] = useState(false);

  const plans: Plan[] = [
    {
      id: 'harvest-plan',
      name: "Harvest Plan",
      minAmount: 25000,
      maxAmount: 99999,
      dailyRate: '2% / 2 Months',
      dailyRateNum: 0.02, // Represents the rate factor for calculation
      description: 'Automated returns of 2% over a 2-month period.',
      features: ['2% Return', 'Duration: 2 Months', 'Min. $25,000', 'Includes 1 Mom Earth NFT']
    },
    {
      id: 'traders-plan',
      name: "Traders Plan",
      minAmount: 100000,
      maxAmount: 599999,
      dailyRate: '2.5% / 2 Months',
      dailyRateNum: 0.025,
      description: 'Enhanced returns of 2.5% over a 2-month period.',
      features: ['2.5% Return', 'Duration: 2 Months', 'Min. $100,000', 'Includes 5 Mom Earth NFTs'],
      recommended: true
    },
    {
      id: 'agroco-farm-plan',
      name: 'Agroco Farm Plan',
      minAmount: 600000,
      dailyRate: '3.5% / 3 Months',
      dailyRateNum: 0.035,
      description: 'Premium returns of 3.5% over a 3-month period.',
      features: ['3.5% Return', 'Duration: 3 Months', 'Min. $600,000', 'Includes 10 Mom Earth NFTs']
    }
  ];

  const loadData = async () => {
    try {
      const [userData, userInv, userTx] = await Promise.all([
        api.getUserData(user.id),
        api.getUserInvestments(user.id),
        api.getTransactions(user.id)
      ]);
      setStats(userData.stats);
      setInvestments(userInv);
      setTransactions(userTx);
    } catch (error) {
      console.error("Failed to load data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id]);

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);
    try {
      await api.createDeposit(user.id, { amount: parseFloat(amount), method });
      setMsg({ type: 'success', text: 'Deposit request created successfully!' });
      setTimeout(() => {
        setShowDepositModal(false);
        setMsg({ type: '', text: '' });
        setAmount('');
        loadData();
      }, 1500);
    } catch (err) {
      setMsg({ type: 'error', text: 'Failed to create deposit.' });
    } finally {
      setProcessing(false);
    }
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);
    try {
      await api.createWithdrawal(user.id, { amount: parseFloat(amount), method, walletAddress });
      setMsg({ type: 'success', text: 'Withdrawal request submitted!' });
      setTimeout(() => {
        setShowWithdrawModal(false);
        setMsg({ type: '', text: '' });
        setAmount('');
        loadData();
      }, 1500);
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message || 'Withdrawal failed' });
    } finally {
      setProcessing(false);
    }
  };

  const handleInvest = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);
    setMsg({ type: '', text: '' });
    
    const plan = plans.find(p => p.id === selectedPlanId);
    if (!plan) return;

    const investAmount = parseFloat(amount);

    // Validation
    if (investAmount < plan.minAmount) {
      setMsg({ type: 'error', text: `Minimum investment for this plan is $${plan.minAmount.toLocaleString()}` });
      setProcessing(false);
      return;
    }
    if (plan.maxAmount && investAmount > plan.maxAmount) {
      setMsg({ type: 'error', text: `Maximum investment for this plan is $${plan.maxAmount.toLocaleString()}` });
      setProcessing(false);
      return;
    }

    try {
      await api.createInvestment(user.id, { 
        plan: plan.id, 
        planName: plan.name, 
        amount: investAmount, 
        dailyRate: plan.dailyRateNum 
      });
      setMsg({ type: 'success', text: 'Investment started successfully!' });
      setTimeout(() => {
        setShowInvestModal(false);
        setMsg({ type: '', text: '' });
        setAmount('');
        setSelectedPlanId('');
        loadData();
      }, 1500);
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message || 'Investment failed' });
    } finally {
      setProcessing(false);
    }
  };

  const copyReferral = () => {
    if (user.affiliateCode) {
      navigator.clipboard.writeText(`https://agroco.test/register?ref=${user.affiliateCode}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Chart Data Mockup based on transactions
  const chartData = transactions
    .filter(t => t.status === 'completed')
    .map((t, i) => ({
      name: new Date(t.createdAt).toLocaleDateString(),
      amount: t.amount,
      balance: 50000 + (i * 1000) // Mock accumulated balance
    })).slice(0, 7);

  if (loading || !stats) return (
    <div className="flex items-center justify-center h-[60vh]">
      <RefreshCw className="animate-spin text-green-600" size={48} />
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">Welcome back, {user.name}</p>
        </div>
        <div className="mt-4 md:mt-0 flex space-x-3">
          <button 
            onClick={() => setShowDepositModal(true)}
            className="flex items-center bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition shadow-sm"
          >
            <ArrowDownLeft className="mr-2" size={18} /> Deposit
          </button>
          <button 
            onClick={() => setShowWithdrawModal(true)}
            className="flex items-center bg-white text-gray-700 border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50 transition shadow-sm"
          >
            <ArrowUpRight className="mr-2" size={18} /> Withdraw
          </button>
          <button 
             onClick={() => setShowInvestModal(true)}
             className="flex items-center bg-yellow-400 text-green-900 px-4 py-2 rounded-lg hover:bg-yellow-300 transition shadow-sm font-semibold"
          >
            <PlusCircle className="mr-2" size={18} /> New Investment
          </button>
        </div>
      </div>

      {/* Affiliate Banner */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl p-4 mb-8 text-white flex flex-col md:flex-row items-center justify-between shadow-lg">
        <div className="flex items-center gap-4 mb-4 md:mb-0">
          <div className="bg-white/20 p-3 rounded-full">
            <Users className="text-white" size={24} />
          </div>
          <div>
            <h3 className="font-bold text-lg">Affiliate Program</h3>
            <p className="text-purple-100 text-sm">Earn 5% commission on every referral deposit.</p>
          </div>
        </div>
        <div className="flex items-center gap-4 bg-white/10 px-4 py-2 rounded-lg border border-white/20">
          <div className="text-right">
            <p className="text-xs text-purple-200 uppercase font-bold">Your Code</p>
            <p className="font-mono font-bold text-xl tracking-widest">{user.affiliateCode}</p>
          </div>
          <button 
            onClick={copyReferral}
            className="p-2 hover:bg-white/20 rounded-lg transition"
            title="Copy Link"
          >
            {copied ? <RefreshCw size={20} className="text-green-300" /> : <Copy size={20} />}
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Main Balance</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">${stats.mainBalance.toLocaleString()}</h3>
            </div>
            <div className="p-2 bg-green-50 rounded-lg text-green-600">
              <Wallet size={24} />
            </div>
          </div>
          <div className="mt-4 text-xs text-green-600 flex items-center">
             <span className="font-medium">Available for investment</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Profit Balance</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">${stats.profitBalance.toLocaleString()}</h3>
            </div>
            <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
              <TrendingUp size={24} />
            </div>
          </div>
          <div className="mt-4 text-xs text-blue-600 flex items-center">
             <span className="font-medium">Withdrawable anytime</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Active Investments</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">${stats.totalInvested.toLocaleString()}</h3>
            </div>
            <div className="p-2 bg-purple-50 rounded-lg text-purple-600">
              <PieChart size={24} />
            </div>
          </div>
          <div className="mt-4 text-xs text-purple-600 flex items-center">
             <span className="font-medium">{stats.activeInvestments} active plans running</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Referral Earnings</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">${stats.referralEarnings.toLocaleString()}</h3>
            </div>
            <div className="p-2 bg-yellow-50 rounded-lg text-yellow-600">
              <DollarSign size={24} />
            </div>
          </div>
          <div className="mt-4 text-xs text-yellow-600 flex items-center">
             <span className="font-medium">Lifetime commission</span>
          </div>
        </div>
      </div>

      {/* Main Content Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            {['overview', 'history'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`py-4 px-6 font-medium text-sm border-b-2 transition-colors ${
                  activeTab === tab
                    ? 'border-green-500 text-green-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="space-y-8">
              {/* Active Investments Table */}
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-4">Active Investments</h3>
                {investments.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-gray-50 text-gray-500 font-medium">
                        <tr>
                          <th className="px-4 py-3 rounded-l-lg">Plan</th>
                          <th className="px-4 py-3">Amount</th>
                          <th className="px-4 py-3">Return Rate</th>
                          <th className="px-4 py-3">Current Profit</th>
                          <th className="px-4 py-3">Days Active</th>
                          <th className="px-4 py-3 rounded-r-lg">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {investments.map((inv) => (
                          <tr key={inv.id} className="hover:bg-gray-50 transition">
                            <td className="px-4 py-3 font-medium text-gray-900">{inv.planName}</td>
                            <td className="px-4 py-3 text-gray-600">${inv.amount.toLocaleString()}</td>
                            <td className="px-4 py-3 text-green-600">{(inv.dailyRate * 100).toFixed(1)}%</td>
                            <td className="px-4 py-3 text-green-600 font-medium">+${inv.currentReturn.toLocaleString()}</td>
                            <td className="px-4 py-3 text-gray-600">{inv.daysActive}</td>
                            <td className="px-4 py-3">
                              <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                Active
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                    <p className="text-gray-500">No active investments found.</p>
                    <button 
                      onClick={() => setShowInvestModal(true)}
                      className="mt-2 text-green-600 font-medium hover:underline"
                    >
                      Start investing now
                    </button>
                  </div>
                )}
              </div>

              {/* Chart Area */}
              <div className="h-80 w-full">
                 <h3 className="text-lg font-bold text-gray-900 mb-4">Portfolio Growth</h3>
                 <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData.length > 0 ? chartData : [{name: 'Start', amount: 0, balance: 0}]}>
                      <defs>
                        <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#16a34a" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="#16a34a" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                      <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                      <Tooltip 
                        contentStyle={{backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'}}
                      />
                      <Area type="monotone" dataKey="balance" stroke="#16a34a" strokeWidth={2} fillOpacity={1} fill="url(#colorBalance)" />
                    </AreaChart>
                 </ResponsiveContainer>
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-4">Transaction History</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-50 text-gray-500 font-medium">
                    <tr>
                      <th className="px-4 py-3 rounded-l-lg">Type</th>
                      <th className="px-4 py-3">Description</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3 rounded-r-lg">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {transactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-gray-50 transition">
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                            ${tx.type === 'deposit' ? 'bg-green-100 text-green-800' : 
                              tx.type === 'withdrawal' ? 'bg-red-100 text-red-800' : 
                              tx.type === 'profit' ? 'bg-blue-100 text-blue-800' :
                              'bg-gray-100 text-gray-800'}`}>
                            {tx.type}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-900">{tx.description}</td>
                        <td className={`px-4 py-3 font-medium ${
                          tx.type === 'deposit' || tx.type === 'profit' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {tx.type === 'deposit' || tx.type === 'profit' ? '+' : '-'}${tx.amount.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-gray-500">{new Date(tx.createdAt).toLocaleDateString()}</td>
                        <td className="px-4 py-3">
                           <span className={`text-xs font-medium ${
                             tx.status === 'completed' ? 'text-green-600' : 
                             tx.status === 'pending' ? 'text-yellow-600' : 'text-red-600'
                           }`}>
                             {tx.status.toUpperCase()}
                           </span>
                        </td>
                      </tr>
                    ))}
                    {transactions.length === 0 && (
                      <tr>
                        <td colSpan={5} className="text-center py-8 text-gray-500">No transactions found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <Modal isOpen={showDepositModal} onClose={() => setShowDepositModal(false)} title="Deposit Funds">
        <form onSubmit={handleDeposit} className="space-y-4">
          <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Select Currency</label>
             <div className="grid grid-cols-3 gap-2">
               {['btc', 'eth', 'usdt'].map(curr => (
                 <button
                   type="button"
                   key={curr}
                   onClick={() => setMethod(curr)}
                   className={`py-2 px-4 border rounded-lg text-sm font-medium uppercase transition ${
                     method === curr ? 'border-green-500 bg-green-50 text-green-700' : 'border-gray-200 hover:bg-gray-50 text-gray-600'
                   }`}
                 >
                   {curr}
                 </button>
               ))}
             </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount (USD)</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">$</span>
              <input 
                type="number" 
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                placeholder="1000.00"
                min="100"
                required
              />
            </div>
          </div>
          {/* Mock QR Code Area */}
          <div className="p-4 bg-gray-50 rounded-lg border border-dashed border-gray-300 text-center">
             <div className="mx-auto w-32 h-32 bg-white p-2 mb-2 shadow-sm">
               <img src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=mock-${method}-address`} alt="Wallet QR" className="w-full h-full" />
             </div>
             <p className="text-xs text-gray-500 font-mono break-all">
               bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh
             </p>
             <p className="text-xs text-gray-400 mt-1">Send only {method.toUpperCase()} to this address</p>
          </div>

          {msg.text && (
            <div className={`p-3 rounded-lg text-sm ${msg.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
              {msg.text}
            </div>
          )}

          <button type="submit" disabled={processing} className="w-full bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 transition">
            {processing ? 'Processing...' : 'Confirm Deposit'}
          </button>
        </form>
      </Modal>

      <Modal isOpen={showWithdrawModal} onClose={() => setShowWithdrawModal(false)} title="Withdraw Funds">
        <form onSubmit={handleWithdraw} className="space-y-4">
          <div className="p-3 bg-blue-50 text-blue-800 rounded-lg text-sm flex justify-between items-center">
            <span>Available Profit:</span>
            <span className="font-bold">${stats.profitBalance.toLocaleString()}</span>
          </div>
          <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Select Method</label>
             <select 
               value={method}
               onChange={(e) => setMethod(e.target.value)}
               className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
             >
               <option value="btc">Bitcoin (BTC)</option>
               <option value="eth">Ethereum (ETH)</option>
               <option value="usdt">Tether (USDT)</option>
               <option value="bank">Bank Transfer</option>
             </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">$</span>
              <input 
                type="number" 
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                placeholder="0.00"
                max={stats.profitBalance}
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Wallet/Account Address</label>
            <input 
              type="text" 
              value={walletAddress}
              onChange={(e) => setWalletAddress(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
              placeholder="Enter destination address"
              required
            />
          </div>

          {msg.text && (
            <div className={`p-3 rounded-lg text-sm ${msg.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
              {msg.text}
            </div>
          )}

          <button type="submit" disabled={processing} className="w-full bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 transition">
             {processing ? 'Processing...' : 'Request Withdrawal'}
          </button>
        </form>
      </Modal>

      <Modal isOpen={showInvestModal} onClose={() => setShowInvestModal(false)} title="Start New Investment">
        <form onSubmit={handleInvest} className="space-y-4">
          <div className="p-3 bg-yellow-50 text-yellow-800 rounded-lg text-sm flex justify-between items-center">
            <span>Available Main Balance:</span>
            <span className="font-bold">${stats.mainBalance.toLocaleString()}</span>
          </div>
          <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Select Plan</label>
             <div className="space-y-2">
               {plans.map(plan => (
                 <div 
                   key={plan.id}
                   onClick={() => setSelectedPlanId(plan.id)}
                   className={`p-3 border rounded-lg cursor-pointer transition ${
                     selectedPlanId === plan.id 
                     ? 'border-green-500 bg-green-50 ring-1 ring-green-500' 
                     : 'border-gray-200 hover:bg-gray-50'
                   }`}
                 >
                   <div className="flex justify-between items-center">
                     <span className="font-bold text-gray-900">{plan.name}</span>
                     <span className="text-green-600 font-bold">{plan.dailyRate}</span>
                   </div>
                   <div className="flex justify-between items-center mt-1">
                    <div className="text-xs text-gray-500">
                      Min: ${plan.minAmount.toLocaleString()}
                      {plan.maxAmount && ` • Max: $${plan.maxAmount.toLocaleString()}`}
                    </div>
                   </div>
                 </div>
               ))}
             </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Investment Amount</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">$</span>
              <input 
                type="number" 
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                placeholder="Enter amount"
                min={plans.find(p => p.id === selectedPlanId)?.minAmount || 0}
                max={plans.find(p => p.id === selectedPlanId)?.maxAmount}
                required
              />
            </div>
            {selectedPlanId && (
              <p className="text-xs text-gray-500 mt-1">
                Range: ${plans.find(p => p.id === selectedPlanId)?.minAmount.toLocaleString()} 
                {plans.find(p => p.id === selectedPlanId)?.maxAmount ? ` - $${plans.find(p => p.id === selectedPlanId)?.maxAmount?.toLocaleString()}` : ' +'}
              </p>
            )}
          </div>

          {msg.text && (
            <div className={`p-3 rounded-lg text-sm ${msg.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
              {msg.text}
            </div>
          )}

          <button type="submit" disabled={processing || !selectedPlanId} className="w-full bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 transition disabled:opacity-50">
             {processing ? 'Processing...' : 'Confirm Investment'}
          </button>
        </form>
      </Modal>
    </div>
  );
};
