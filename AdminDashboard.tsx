
import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { User, Transaction, AdminStats, WaitlistEntry } from '../types';
import { 
  Users, TrendingUp, AlertCircle, DollarSign, 
  CheckCircle, XCircle, Search, Download, Mail, Calendar
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [waitlist, setWaitlist] = useState<WaitlistEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'deposits' | 'withdrawals' | 'presale'>('overview');
  const [processingId, setProcessingId] = useState<number | null>(null);

  const loadData = async () => {
    try {
      const [statsData, usersData, txData, waitlistData] = await Promise.all([
        api.getAdminStats(),
        api.getAllUsers(),
        api.getAllTransactions(),
        api.getWaitlist()
      ]);
      setStats(statsData);
      setUsers(usersData);
      setTransactions(txData);
      setWaitlist(waitlistData);
    } catch (error) {
      console.error("Failed to load admin data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleTransactionAction = async (id: number, action: 'completed' | 'rejected') => {
    setProcessingId(id);
    try {
      await api.updateTransactionStatus(id, action);
      await loadData(); // Refresh data
    } catch (error) {
      console.error("Action failed", error);
      alert("Failed to update transaction");
    } finally {
      setProcessingId(null);
    }
  };

  const pendingWithdrawals = transactions.filter(t => t.type === 'withdrawal' && t.status === 'pending');
  const pendingDeposits = transactions.filter(t => t.type === 'deposit' && t.status === 'pending');
  const recentDeposits = transactions.filter(t => t.type === 'deposit');

  // Mock chart data
  const chartData = [
    { name: 'Mon', deposits: 4000, withdrawals: 2400 },
    { name: 'Tue', deposits: 3000, withdrawals: 1398 },
    { name: 'Wed', deposits: 2000, withdrawals: 9800 },
    { name: 'Thu', deposits: 2780, withdrawals: 3908 },
    { name: 'Fri', deposits: 1890, withdrawals: 4800 },
    { name: 'Sat', deposits: 2390, withdrawals: 3800 },
    { name: 'Sun', deposits: 3490, withdrawals: 4300 },
  ];

  const ActionButtons = ({ tx }: { tx: Transaction }) => (
    <div className="flex space-x-1">
      <button 
        onClick={() => handleTransactionAction(tx.id, 'completed')}
        disabled={processingId === tx.id}
        className="p-1 bg-green-100 text-green-700 rounded hover:bg-green-200 transition disabled:opacity-50"
        title="Approve"
      >
        <CheckCircle size={16} />
      </button>
      <button 
        onClick={() => handleTransactionAction(tx.id, 'rejected')}
        disabled={processingId === tx.id}
        className="p-1 bg-red-100 text-red-700 rounded hover:bg-red-200 transition disabled:opacity-50"
        title="Reject"
      >
        <XCircle size={16} />
      </button>
    </div>
  );

  if (loading || !stats) return (
    <div className="flex items-center justify-center h-[60vh]">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Panel</h1>
          <p className="text-gray-500 mt-1">System Overview & Management</p>
        </div>
        <div className="flex space-x-2">
           <button onClick={loadData} className="p-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition">
             <span className="sr-only">Refresh</span>
             <Search size={20} className="text-gray-600" />
           </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Users</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats.totalUsers}</h3>
            </div>
            <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
              <Users size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Invested</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">${stats.totalInvested.toLocaleString()}</h3>
            </div>
            <div className="p-2 bg-green-50 rounded-lg text-green-600">
              <TrendingUp size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Pending Withdrawals</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats.pendingWithdrawals}</h3>
              <p className="text-xs text-orange-600 mt-1 font-medium">Value: ${stats.pendingWithdrawalsAmount.toLocaleString()}</p>
            </div>
            <div className="p-2 bg-orange-50 rounded-lg text-orange-600">
              <AlertCircle size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Deposits</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">${stats.totalDeposits.toLocaleString()}</h3>
            </div>
            <div className="p-2 bg-purple-50 rounded-lg text-purple-600">
              <DollarSign size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden min-h-[500px]">
        <div className="border-b border-gray-200 px-6 pt-4">
          <nav className="flex space-x-8">
            {['overview', 'withdrawals', 'deposits', 'users', 'presale'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`pb-4 font-medium text-sm border-b-2 transition-colors relative ${
                  activeTab === tab
                    ? 'border-green-600 text-green-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                {(tab === 'withdrawals' && stats.pendingWithdrawals > 0) || (tab === 'deposits' && pendingDeposits.length > 0) ? (
                  <span className="absolute -right-3 top-0 flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                  </span>
                ) : null}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="h-80">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Cash Flow</h3>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Bar dataKey="deposits" fill="#16a34a" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="withdrawals" fill="#dc2626" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="font-bold text-gray-800">Pending Withdrawals</h4>
                    <button onClick={() => setActiveTab('withdrawals')} className="text-sm text-green-600 hover:underline">View All</button>
                  </div>
                  <div className="space-y-3">
                    {pendingWithdrawals.slice(0, 3).map(tx => (
                      <div key={tx.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                         <div className="flex-1">
                           <div className="flex justify-between">
                             <p className="text-sm font-bold text-gray-900">{tx.userName}</p>
                             <p className="text-red-600 font-bold">-${tx.amount}</p>
                           </div>
                           <p className="text-xs text-gray-500 mt-1">{tx.method?.toUpperCase()} • {new Date(tx.createdAt).toLocaleDateString()}</p>
                         </div>
                         <div className="ml-3 pl-3 border-l border-gray-200">
                            <ActionButtons tx={tx} />
                         </div>
                      </div>
                    ))}
                    {pendingWithdrawals.length === 0 && (
                       <p className="text-sm text-gray-500 text-center py-4">No pending withdrawals</p>
                    )}
                  </div>
                </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="font-bold text-gray-800">Recent Deposits</h4>
                    <button onClick={() => setActiveTab('deposits')} className="text-sm text-green-600 hover:underline">View All</button>
                  </div>
                  <div className="space-y-3">
                    {recentDeposits.slice(0, 3).map(tx => (
                      <div key={tx.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                         <div className="flex-1">
                           <div className="flex justify-between">
                              <p className="text-sm font-bold text-gray-900">{tx.userName}</p>
                              <p className="text-green-600 font-bold">+${tx.amount}</p>
                           </div>
                           <p className="text-xs text-gray-500 mt-1">{tx.method?.toUpperCase()} • {new Date(tx.createdAt).toLocaleDateString()}</p>
                         </div>
                         {tx.status === 'pending' && (
                           <div className="ml-3 pl-3 border-l border-gray-200">
                              <ActionButtons tx={tx} />
                           </div>
                         )}
                         {tx.status === 'completed' && (
                           <div className="ml-3 pl-3 border-l border-gray-200 text-green-600">
                             <CheckCircle size={20} />
                           </div>
                         )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'withdrawals' && (
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-4">Pending Withdrawal Requests</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-50 text-gray-500 font-medium">
                    <tr>
                      <th className="px-4 py-3 rounded-l-lg">User</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="px-4 py-3">Method</th>
                      <th className="px-4 py-3">Wallet Address</th>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3 rounded-r-lg text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {pendingWithdrawals.map((tx) => (
                      <tr key={tx.id} className="hover:bg-gray-50 transition">
                        <td className="px-4 py-3 font-medium text-gray-900">{tx.userName}</td>
                        <td className="px-4 py-3 font-bold text-red-600">${tx.amount.toLocaleString()}</td>
                        <td className="px-4 py-3 uppercase">{tx.method}</td>
                        <td className="px-4 py-3 font-mono text-xs text-gray-600 max-w-xs truncate" title={tx.address}>{tx.address}</td>
                        <td className="px-4 py-3 text-gray-500">{new Date(tx.createdAt).toLocaleString()}</td>
                        <td className="px-4 py-3 text-right space-x-2">
                           <button 
                             onClick={() => handleTransactionAction(tx.id, 'completed')}
                             disabled={processingId === tx.id}
                             className="inline-flex items-center px-3 py-1 bg-green-100 text-green-700 rounded-md hover:bg-green-200 transition disabled:opacity-50"
                           >
                             {processingId === tx.id ? '...' : <><CheckCircle size={14} className="mr-1" /> Approve</>}
                           </button>
                           <button 
                             onClick={() => handleTransactionAction(tx.id, 'rejected')}
                             disabled={processingId === tx.id}
                             className="inline-flex items-center px-3 py-1 bg-red-100 text-red-700 rounded-md hover:bg-red-200 transition disabled:opacity-50"
                           >
                             {processingId === tx.id ? '...' : <><XCircle size={14} className="mr-1" /> Reject</>}
                           </button>
                        </td>
                      </tr>
                    ))}
                    {pendingWithdrawals.length === 0 && (
                      <tr><td colSpan={6} className="text-center py-8 text-gray-500">No pending withdrawals found.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'deposits' && (
             <div>
               <h3 className="text-lg font-bold text-gray-900 mb-4">Pending Deposits</h3>
               <div className="overflow-x-auto">
                 <table className="w-full text-sm text-left">
                   <thead className="bg-gray-50 text-gray-500 font-medium">
                     <tr>
                       <th className="px-4 py-3 rounded-l-lg">User</th>
                       <th className="px-4 py-3">Amount</th>
                       <th className="px-4 py-3">Method</th>
                       <th className="px-4 py-3">Date</th>
                       <th className="px-4 py-3 rounded-r-lg text-right">Actions</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-gray-100">
                     {pendingDeposits.map((tx) => (
                       <tr key={tx.id} className="hover:bg-gray-50 transition">
                         <td className="px-4 py-3 font-medium text-gray-900">{tx.userName}</td>
                         <td className="px-4 py-3 font-bold text-green-600">${tx.amount.toLocaleString()}</td>
                         <td className="px-4 py-3 uppercase">{tx.method}</td>
                         <td className="px-4 py-3 text-gray-500">{new Date(tx.createdAt).toLocaleString()}</td>
                         <td className="px-4 py-3 text-right space-x-2">
                            <button 
                              onClick={() => handleTransactionAction(tx.id, 'completed')}
                              disabled={processingId === tx.id}
                              className="inline-flex items-center px-3 py-1 bg-green-100 text-green-700 rounded-md hover:bg-green-200 transition disabled:opacity-50"
                            >
                              {processingId === tx.id ? '...' : <><CheckCircle size={14} className="mr-1" /> Approve</>}
                            </button>
                            <button 
                              onClick={() => handleTransactionAction(tx.id, 'rejected')}
                              disabled={processingId === tx.id}
                              className="inline-flex items-center px-3 py-1 bg-red-100 text-red-700 rounded-md hover:bg-red-200 transition disabled:opacity-50"
                            >
                              {processingId === tx.id ? '...' : <><XCircle size={14} className="mr-1" /> Reject</>}
                            </button>
                         </td>
                       </tr>
                     ))}
                      {pendingDeposits.length === 0 && (
                      <tr><td colSpan={5} className="text-center py-8 text-gray-500">No pending deposits found.</td></tr>
                    )}
                   </tbody>
                 </table>
               </div>
             </div>
          )}

          {activeTab === 'users' && (
            <div>
               <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-bold text-gray-900">Registered Users</h3>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input 
                      type="text" 
                      placeholder="Search users..." 
                      className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 outline-none"
                    />
                  </div>
               </div>
               <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-50 text-gray-500 font-medium">
                    <tr>
                      <th className="px-4 py-3 rounded-l-lg">Name</th>
                      <th className="px-4 py-3">Email</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Main Balance</th>
                      <th className="px-4 py-3">Profit Balance</th>
                      <th className="px-4 py-3 rounded-r-lg">Joined</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-gray-50 transition">
                        <td className="px-4 py-3 font-medium text-gray-900">{u.name}</td>
                        <td className="px-4 py-3 text-gray-600">{u.email}</td>
                        <td className="px-4 py-3">
                           <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${u.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'}`}>
                             {u.role || 'user'}
                           </span>
                        </td>
                        <td className="px-4 py-3">${u.mainBalance.toLocaleString()}</td>
                        <td className="px-4 py-3 text-green-600 font-medium">${u.profitBalance.toLocaleString()}</td>
                        <td className="px-4 py-3 text-gray-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'presale' && (
            <div>
               <div className="flex justify-between items-center mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Waitlist Entries</h3>
                    <p className="text-sm text-gray-500">Users queued for Agroco Coin presale</p>
                  </div>
                  <div className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-bold">
                    Total: {waitlist.length}
                  </div>
               </div>
               <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-50 text-gray-500 font-medium">
                    <tr>
                      <th className="px-4 py-3 rounded-l-lg">Email Address</th>
                      <th className="px-4 py-3 rounded-r-lg">Joined Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {waitlist.map((entry, idx) => (
                      <tr key={idx} className="hover:bg-gray-50 transition">
                        <td className="px-4 py-3 font-medium text-gray-900 flex items-center">
                          <Mail size={16} className="mr-2 text-gray-400" />
                          {entry.email}
                        </td>
                        <td className="px-4 py-3 text-gray-500 flex items-center">
                          <Calendar size={16} className="mr-2 text-gray-400" />
                          {new Date(entry.createdAt).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                    {waitlist.length === 0 && (
                      <tr>
                        <td colSpan={2} className="text-center py-8 text-gray-500">No waitlist entries yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
