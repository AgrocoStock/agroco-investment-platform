
import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { User, Product, Business, EscrowOrder } from '../types';
import { ShoppingBag, Search, Store, Plus, ShieldCheck, CheckCircle, Package, RefreshCw, TrendingUp, ScanFace, Home, Zap, Briefcase, Globe, UploadCloud, FileImage, Lock, UserCheck, Truck, AlertTriangle, Send, CreditCard } from 'lucide-react';
import { Modal } from '../components/ui/Modal';

interface MarketplaceProps {
  user: User;
}

// Reusable Biometric Modal
const FaceVerificationModal: React.FC<{ isOpen: boolean; onClose: () => void; onVerify: () => void; title?: string; message?: string }> = ({ isOpen, onClose, onVerify, title, message }) => {
  const [status, setStatus] = useState<'idle' | 'scanning' | 'success'>('idle');

  useEffect(() => {
    if (isOpen) {
      setStatus('idle');
    }
  }, [isOpen]);

  const startScan = async () => {
    setStatus('scanning');
    // Simulate scanning time
    setTimeout(() => {
      setStatus('success');
      setTimeout(() => {
        onVerify();
      }, 1000);
    }, 2500);
  };

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title || "Identity Verification"}>
      <div className="text-center p-4">
        <div className="relative mx-auto w-40 h-40 mb-6 bg-gray-900 rounded-full flex items-center justify-center overflow-hidden border-4 border-gray-200">
          {status === 'scanning' && (
            <div className="absolute inset-0 bg-green-500/20 animate-pulse z-10">
               <div className="h-1 bg-green-400 w-full absolute top-0 animate-[scan_2s_ease-in-out_infinite]"></div>
            </div>
          )}
          {status === 'success' ? (
            <CheckCircle className="text-green-500 w-20 h-20 animate-in zoom-in duration-300" />
          ) : (
            <ScanFace className={`text-gray-400 w-20 h-20 ${status === 'scanning' ? 'opacity-50' : ''}`} />
          )}
        </div>

        <h3 className="text-xl font-bold text-gray-900 mb-2">
          {status === 'success' ? 'Verified' : 'Biometric Scan Required'}
        </h3>
        <p className="text-gray-500 mb-6 text-sm max-w-xs mx-auto">
          {status === 'scanning' 
            ? 'Scanning facial geometry... Please look at the camera.' 
            : status === 'success' 
              ? 'Identity confirmed.'
              : message || 'To proceed, please verify your identity using our advanced face scan technology.'}
        </p>

        {status === 'idle' && (
          <button 
            onClick={startScan}
            className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition shadow-lg flex items-center justify-center"
          >
            <ScanFace size={20} className="mr-2" /> Start Face Scan
          </button>
        )}
        
        {status === 'scanning' && (
          <div className="w-full bg-gray-100 text-gray-500 py-3 rounded-xl font-bold flex items-center justify-center">
            <RefreshCw size={20} className="mr-2 animate-spin" /> Verifying Liveness...
          </div>
        )}
      </div>
      <style>{`
        @keyframes scan {
          0% { top: 0%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
      `}</style>
    </Modal>
  );
};

const EscrowProgress: React.FC<{ status: string }> = ({ status }) => {
  const steps = [
    { id: 'pending_fulfillment', label: 'Locked', icon: Lock },
    { id: 'fulfilled', label: 'Shipped', icon: Truck },
    { id: 'completed', label: 'Released', icon: CheckCircle }
  ];
  
  const isDisputed = status === 'disputed';
  const currentIdx = steps.findIndex(s => s.id === status);
  const isCompleted = status === 'completed';

  if (isDisputed) return (
     <div className="w-full bg-red-50 border border-red-100 rounded-lg p-2 flex items-center text-red-700 text-xs font-bold justify-center">
       <AlertTriangle size={14} className="mr-2" /> Transaction Disputed - Funds Frozen
     </div>
  );

  return (
    <div className="flex items-center justify-between w-full relative">
      {/* Connector Line */}
      <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-100 -z-10 rounded"></div>
      <div 
        className="absolute top-1/2 left-0 h-1 bg-green-500 -z-10 rounded transition-all duration-500"
        style={{ width: isCompleted ? '100%' : status === 'fulfilled' ? '50%' : '0%' }}
      ></div>

      {steps.map((step, idx) => {
        const isActive = status === step.id;
        const isPast = isCompleted || (status === 'fulfilled' && idx === 0);
        const Icon = step.icon;
        
        return (
          <div key={step.id} className="flex flex-col items-center bg-white px-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-colors ${
              isActive || isPast ? 'border-green-500 bg-green-50 text-green-600' : 'border-gray-200 bg-white text-gray-300'
            }`}>
              <Icon size={14} />
            </div>
            <span className={`text-[10px] font-bold mt-1 uppercase ${isActive || isPast ? 'text-green-700' : 'text-gray-300'}`}>
              {step.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export const Marketplace: React.FC<MarketplaceProps> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<'browse' | 'selling' | 'orders'>('browse');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Business State
  const [myBusiness, setMyBusiness] = useState<Business | undefined>(undefined);
  const [showRegModal, setShowRegModal] = useState(false);
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  
  // Registration Form
  const [regForm, setRegForm] = useState({ 
    name: '', 
    description: '', 
    category: 'Supplies',
    ownerIdImage: '',
    businessImage: ''
  });
  
  // State to handle the biometric check for registration
  const [showRegBiometric, setShowRegBiometric] = useState(false);

  const [prodForm, setProdForm] = useState({ name: '', price: '', image: '', description: '', category: 'Equipment' });

  // Orders State
  const [orders, setOrders] = useState<{ buying: EscrowOrder[], selling: EscrowOrder[] }>({ buying: [], selling: [] });
  const [processingOrder, setProcessingOrder] = useState<number | null>(null);
  
  // Fulfillment & Dispute
  const [showFulfillModal, setShowFulfillModal] = useState(false);
  const [orderToFulfill, setOrderToFulfill] = useState<number | null>(null);
  const [fulfillNote, setFulfillNote] = useState('');
  
  const [showDisputeModal, setShowDisputeModal] = useState(false);
  const [orderToDispute, setOrderToDispute] = useState<number | null>(null);
  const [disputeReason, setDisputeReason] = useState('');

  // Verification (Release)
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [orderToVerify, setOrderToVerify] = useState<number | null>(null);
  const [regProcessing, setRegProcessing] = useState(false);

  // Notification
  const [msg, setMsg] = useState({ type: '', text: '' });

  const loadProducts = async () => {
    const data = await api.getProducts(searchQuery);
    setProducts(data);
  };

  const loadUserData = async () => {
    if (!user) return;
    const business = await api.getBusinessByUserId(user.id);
    setMyBusiness(business);
    const userOrders = await api.getUserOrders(user.id);
    setOrders(userOrders);
  };

  useEffect(() => {
    setLoading(true);
    Promise.all([loadProducts(), loadUserData()]).finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id]);

  useEffect(() => {
    loadProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery]);

  const handleMockUpload = (field: 'ownerIdImage' | 'businessImage') => {
    const mockUrls = {
      ownerIdImage: 'mock_id_card_verified.jpg',
      businessImage: 'mock_business_premise.jpg'
    };
    setRegForm(prev => ({ ...prev, [field]: mockUrls[field] }));
  };

  // Step 1: Trigger Biometric for Registration
  const initiateRegistration = (e: React.FormEvent) => {
    e.preventDefault();
    setShowRegBiometric(true);
  };

  // Step 2: Finalize Registration after Biometric
  const finalizeRegistration = async () => {
    setShowRegBiometric(false);
    setRegProcessing(true);
    try {
      const business = await api.registerBusiness(user.id, regForm);
      setMyBusiness(business);
      setShowRegModal(false);
      setMsg({ type: 'success', text: 'Identity Verified & Business Registered Securely!' });
      setTimeout(() => setMsg({ type: '', text: '' }), 4000);
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setRegProcessing(false);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.addProduct(user.id, { ...prodForm, price: parseFloat(prodForm.price) });
      setShowAddProductModal(false);
      setMsg({ type: 'success', text: 'Asset listed securely on the Global Marketplace!' });
      loadProducts();
      setProdForm({ name: '', price: '', image: '', description: '', category: 'Equipment' });
      setTimeout(() => setMsg({ type: '', text: '' }), 3000);
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const handleBuy = async (product: Product) => {
    if (!window.confirm(`Secure Purchase: Buy "${product.name}" for ${product.price} AGC? Funds will be locked in Smart Escrow.`)) return;
    try {
      await api.createEscrowOrder(user.id, product.id);
      setMsg({ type: 'success', text: 'Order Created! Funds locked in Safe Escrow awaiting seller fulfillment.' });
      setActiveTab('orders');
      loadUserData();
      setTimeout(() => setMsg({ type: '', text: '' }), 5000);
    } catch (err: any) {
      alert(err.message);
    }
  };

  // --- Fulfillment ---
  const openFulfillModal = (orderId: number) => {
    setOrderToFulfill(orderId);
    setShowFulfillModal(true);
  };

  const handleFulfill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderToFulfill) return;
    setProcessingOrder(orderToFulfill);
    try {
      await api.fulfillOrder(user.id, orderToFulfill, fulfillNote);
      setMsg({ type: 'success', text: 'Order marked as Fulfilled. Buyer notified to confirm.' });
      setShowFulfillModal(false);
      setFulfillNote('');
      loadUserData();
      setTimeout(() => setMsg({ type: '', text: '' }), 3000);
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setProcessingOrder(null);
      setOrderToFulfill(null);
    }
  };

  // --- Dispute ---
  const openDisputeModal = (orderId: number) => {
    setOrderToDispute(orderId);
    setShowDisputeModal(true);
  };

  const handleDispute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderToDispute) return;
    setProcessingOrder(orderToDispute);
    try {
      await api.disputeOrder(user.id, orderToDispute, disputeReason);
      setMsg({ type: 'success', text: 'Dispute raised. Admin will review within 24 hours.' });
      setShowDisputeModal(false);
      setDisputeReason('');
      loadUserData();
      setTimeout(() => setMsg({ type: '', text: '' }), 3000);
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setProcessingOrder(null);
      setOrderToDispute(null);
    }
  };

  // --- Release ---
  const initiateReceiptConfirmation = (orderId: number) => {
    setOrderToVerify(orderId);
    setShowVerifyModal(true);
  };

  const handleFaceVerificationSuccess = async () => {
    setShowVerifyModal(false);
    if (orderToVerify) {
      setProcessingOrder(orderToVerify);
      try {
        await api.verifyBiometric(user.id); 
        await api.confirmOrderReceipt(user.id, orderToVerify);
        setMsg({ type: 'success', text: 'Identity Verified. Funds released securely to seller.' });
        loadUserData();
        setTimeout(() => setMsg({ type: '', text: '' }), 3000);
      } catch (err: any) {
        setMsg({ type: 'error', text: err.message });
      } finally {
        setProcessingOrder(null);
        setOrderToVerify(null);
      }
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-[60vh]">
      <RefreshCw className="animate-spin text-green-600" size={48} />
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Hero Header */}
      <div className="bg-gradient-to-r from-green-900 to-green-700 rounded-3xl p-8 mb-8 text-white relative overflow-hidden shadow-2xl">
        <div className="relative z-10">
          <div className="flex flex-wrap items-center gap-3 mb-2">
             <span className="flex items-center bg-green-500/20 border border-green-400/30 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-green-100">
               <ShieldCheck size={14} className="mr-1" /> Escrow Secured
             </span>
             <span className="flex items-center bg-blue-500/20 border border-blue-400/30 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-blue-100">
               <Globe size={14} className="mr-1" /> Global Marketplace
             </span>
             <span className="flex items-center bg-purple-500/20 border border-purple-400/30 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-purple-100">
               <ScanFace size={14} className="mr-1" /> Biometric Safe
             </span>
          </div>
          <h1 className="text-4xl font-bold mb-4">Agroco Global Exchange</h1>
          <p className="text-green-100 max-w-xl mb-6 leading-relaxed">
            The world's safest marketplace. All payments are locked in <strong>Smart Escrow</strong> until you verify delivery.
          </p>
          
          <div className="flex space-x-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input 
                type="text" 
                placeholder="Search Properties, Equipment, Services..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl text-gray-900 focus:ring-2 focus:ring-yellow-400 outline-none shadow-lg placeholder-gray-500"
              />
            </div>
          </div>
        </div>
        <div className="absolute -right-10 -bottom-10 opacity-10 text-white">
          <Globe size={300} />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-4 mb-8 border-b border-gray-200 pb-1">
        <button 
          onClick={() => setActiveTab('browse')}
          className={`flex items-center px-6 py-3 rounded-t-lg font-bold text-sm transition ${
            activeTab === 'browse' ? 'bg-white text-green-800 border-b-2 border-green-600 shadow-sm' : 'text-gray-500 hover:text-green-600'
          }`}
        >
          <ShoppingBag size={18} className="mr-2" /> Browse Assets
        </button>
        <button 
          onClick={() => setActiveTab('selling')}
          className={`flex items-center px-6 py-3 rounded-t-lg font-bold text-sm transition ${
            activeTab === 'selling' ? 'bg-white text-green-800 border-b-2 border-green-600 shadow-sm' : 'text-gray-500 hover:text-green-600'
          }`}
        >
          <Store size={18} className="mr-2" /> My Business
        </button>
        <button 
          onClick={() => setActiveTab('orders')}
          className={`flex items-center px-6 py-3 rounded-t-lg font-bold text-sm transition ${
            activeTab === 'orders' ? 'bg-white text-green-800 border-b-2 border-green-600 shadow-sm' : 'text-gray-500 hover:text-green-600'
          }`}
        >
          <Package size={18} className="mr-2" /> Escrow Vault
          {(orders.buying.some(o => o.status !== 'completed') || orders.selling.some(o => o.status === 'pending_fulfillment')) && (
            <span className="ml-2 w-2 h-2 rounded-full bg-red-500"></span>
          )}
        </button>
      </div>

      {msg.text && (
        <div className={`mb-6 p-4 rounded-lg flex items-center shadow-sm ${msg.type === 'success' ? 'bg-green-50 text-green-900 border border-green-200' : 'bg-red-50 text-red-900 border border-red-200'}`}>
          {msg.type === 'success' ? <CheckCircle size={20} className="mr-2 text-green-600" /> : <ShieldCheck size={20} className="mr-2 text-red-600" />}
          <span className="font-medium">{msg.text}</span>
        </div>
      )}

      {/* Browse */}
      {activeTab === 'browse' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map(product => (
            <div key={product.id} className="bg-white rounded-xl shadow-sm hover:shadow-lg transition border border-gray-100 overflow-hidden group flex flex-col">
              <div className="h-48 overflow-hidden relative">
                <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-700" />
                <div className="absolute top-3 right-3 bg-black/70 backdrop-blur px-2 py-1 rounded-md text-xs font-bold text-white shadow-sm flex items-center">
                  {product.category}
                </div>
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 line-clamp-1">{product.name}</h3>
                    <p className="text-xs text-gray-500 flex items-center mt-1 uppercase tracking-wide">
                      <Store size={12} className="mr-1" /> {product.sellerName}
                    </p>
                  </div>
                </div>
                <p className="text-gray-600 text-sm mb-4 line-clamp-2 flex-1">{product.description}</p>
                <div className="flex justify-between items-end mt-auto">
                  <div>
                    <p className="text-xs text-gray-400 uppercase">Price (AGC)</p>
                    <span className="text-xl font-bold text-green-700">{product.price.toLocaleString()} <span className="text-xs font-normal text-gray-500">AGC</span></span>
                  </div>
                  <button 
                    onClick={() => handleBuy(product)}
                    className="bg-gray-900 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-600 transition flex items-center text-sm shadow-md"
                  >
                    <ShieldCheck size={16} className="mr-2" /> Buy Securely
                  </button>
                </div>
              </div>
            </div>
          ))}
          {products.length === 0 && (
            <div className="col-span-full text-center py-16 bg-gray-50 rounded-xl border border-dashed border-gray-300">
              <Globe size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500 text-lg">No assets found in the global marketplace.</p>
            </div>
          )}
        </div>
      )}

      {/* Selling */}
      {activeTab === 'selling' && (
        <div className="max-w-5xl mx-auto">
          {!myBusiness ? (
            <div className="bg-white p-12 rounded-2xl shadow-sm text-center border border-gray-200">
              <div className="w-20 h-20 bg-gradient-to-br from-green-100 to-green-200 text-green-700 rounded-full flex items-center justify-center mx-auto mb-6">
                <Briefcase size={40} />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Global Business Registration</h2>
              <p className="text-gray-600 mb-8 max-w-lg mx-auto">
                Register your entity to sell securely. 
                <strong> Full KYC Identity Verification Required.</strong>
              </p>
              <button 
                onClick={() => setShowRegModal(true)}
                className="bg-green-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-green-700 transition shadow-lg shadow-green-600/20 flex items-center mx-auto"
              >
                <UserCheck size={20} className="mr-2" /> Begin Verification & Register
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="flex items-center gap-4">
                   <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center text-gray-600 border-2 border-green-500 relative">
                      <Store size={32} />
                      <div className="absolute -bottom-1 -right-1 bg-green-500 text-white rounded-full p-1 border-2 border-white">
                        <CheckCircle size={12} />
                      </div>
                   </div>
                   <div>
                      <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                        {myBusiness.name}
                      </h2>
                      <div className="flex flex-wrap items-center text-sm text-gray-500 mt-1 gap-2">
                          <span className="bg-green-100 text-green-800 px-2 py-0.5 rounded text-xs font-bold flex items-center"><ScanFace size={12} className="mr-1" /> Biometric Verified</span>
                          <span className="bg-gray-100 text-gray-800 px-2 py-0.5 rounded text-xs font-bold">{myBusiness.category}</span>
                      </div>
                   </div>
                </div>
                <button 
                  onClick={() => setShowAddProductModal(true)}
                  className="flex items-center bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition shadow-md"
                >
                  <Plus size={18} className="mr-2" /> List New Asset
                </button>
              </div>
              
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-500 font-medium">
                    <tr>
                      <th className="px-6 py-3">Asset Name</th>
                      <th className="px-6 py-3">Category</th>
                      <th className="px-6 py-3">Price (AGC)</th>
                      <th className="px-6 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {products.filter(p => p.businessId === myBusiness.id).map(p => (
                      <tr key={p.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 font-medium text-gray-900 flex items-center">
                          <img src={p.image} alt="" className="w-10 h-10 rounded object-cover mr-3" />
                          {p.name}
                        </td>
                        <td className="px-6 py-4 text-gray-600">{p.category}</td>
                        <td className="px-6 py-4 text-green-700 font-bold">{p.price.toLocaleString()} AGC</td>
                        <td className="px-6 py-4"><span className="text-green-600 bg-green-50 px-2 py-1 rounded-full text-xs font-bold flex w-fit items-center"><Globe size={10} className="mr-1"/> Listed</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Orders */}
      {activeTab === 'orders' && (
        <div className="grid gap-8">
          {/* Buying Orders */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
              <ShoppingBag size={20} className="mr-2" /> My Purchases
            </h3>
            <div className="space-y-4">
              {orders.buying.map(order => (
                <div key={order.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex flex-col lg:flex-row gap-6">
                    <div className="flex-1">
                       <div className="flex justify-between items-start mb-2">
                          <h4 className="font-bold text-gray-900 text-lg">{order.productName}</h4>
                          <span className="text-lg font-bold text-gray-900">{order.amount.toLocaleString()} AGC</span>
                       </div>
                       <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                         <span>Order #{order.id}</span>
                         <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                       </div>
                       
                       {/* Status Bar */}
                       <div className="mb-4">
                          <EscrowProgress status={order.status} />
                       </div>
                       
                       {/* Info Area */}
                       {order.status === 'pending_fulfillment' && (
                         <div className="bg-yellow-50 text-yellow-800 text-sm p-3 rounded-lg border border-yellow-100">
                           <span className="font-bold">Funds Locked:</span> Waiting for seller to fulfill the order.
                         </div>
                       )}
                       {order.status === 'fulfilled' && (
                         <div className="bg-blue-50 text-blue-800 text-sm p-3 rounded-lg border border-blue-100 mb-3">
                            <span className="font-bold">Action Required:</span> Seller has shipped/fulfilled. 
                            <div className="mt-1 text-xs bg-white p-2 rounded border border-blue-200 text-gray-600">
                              Note: {order.fulfillmentDetails}
                            </div>
                         </div>
                       )}
                    </div>
                    
                    {/* Actions */}
                    <div className="flex flex-col justify-center gap-3 min-w-[160px]">
                      {order.status === 'fulfilled' && (
                        <>
                          <button 
                            onClick={() => initiateReceiptConfirmation(order.id)}
                            disabled={processingOrder === order.id}
                            className="bg-green-600 text-white px-4 py-3 rounded-lg font-bold text-sm hover:bg-green-700 transition shadow-md flex items-center justify-center"
                          >
                            {processingOrder === order.id ? 'Processing...' : <><ScanFace size={16} className="mr-2" /> Confirm Receipt</>}
                          </button>
                          <button 
                            onClick={() => openDisputeModal(order.id)}
                            className="bg-white border border-red-200 text-red-600 px-4 py-2 rounded-lg font-bold text-sm hover:bg-red-50 transition flex items-center justify-center"
                          >
                            <AlertTriangle size={16} className="mr-2" /> Dispute
                          </button>
                        </>
                      )}
                      {order.status === 'pending_fulfillment' && (
                         <button 
                            onClick={() => openDisputeModal(order.id)}
                            className="text-gray-400 hover:text-red-500 text-xs font-medium flex items-center justify-end"
                          >
                            Report Issue
                          </button>
                      )}
                      {order.status === 'completed' && (
                        <div className="text-center p-2 bg-green-50 rounded-lg text-green-700 text-xs font-bold">
                          Order Completed
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {orders.buying.length === 0 && <div className="p-8 text-center text-gray-500 bg-white rounded-xl border border-dashed">No purchases yet.</div>}
            </div>
          </div>

          {/* Selling Orders */}
          {myBusiness && (
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                <TrendingUp size={20} className="mr-2" /> My Sales
              </h3>
              <div className="space-y-4">
                {orders.selling.map(order => (
                  <div key={order.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex flex-col md:flex-row justify-between gap-6">
                       <div className="flex-1">
                          <h4 className="font-bold text-gray-900">{order.productName}</h4>
                          <div className="text-sm text-gray-500 mb-3">Buyer: User #{order.buyerId}</div>
                          <EscrowProgress status={order.status} />
                       </div>
                       <div className="flex flex-col items-end gap-3">
                          <div className="text-right">
                            <span className="block text-xs text-gray-500 uppercase">Net Payout</span>
                            <span className="text-xl font-bold text-green-600">+{order.netAmount} AGC</span>
                          </div>
                          
                          {order.status === 'pending_fulfillment' && (
                             <button 
                               onClick={() => openFulfillModal(order.id)}
                               className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold text-sm hover:bg-blue-700 transition shadow-md flex items-center"
                             >
                               <Truck size={16} className="mr-2" /> Fulfill Order
                             </button>
                          )}
                          {order.status === 'fulfilled' && (
                            <div className="px-4 py-2 bg-yellow-50 text-yellow-700 text-xs font-bold rounded-lg border border-yellow-100">
                              Awaiting Buyer Confirmation
                            </div>
                          )}
                          {order.status === 'completed' && (
                            <div className="px-4 py-2 bg-green-50 text-green-700 text-xs font-bold rounded-lg border border-green-100">
                              Funds Released
                            </div>
                          )}
                       </div>
                    </div>
                  </div>
                ))}
                 {orders.selling.length === 0 && <div className="p-8 text-center text-gray-500 bg-white rounded-xl border border-dashed">No sales yet.</div>}
              </div>
            </div>
          )}
        </div>
      )}

      {/* --- MODALS --- */}
      
      {/* Registration Biometric Step */}
      <FaceVerificationModal 
        isOpen={showRegBiometric} 
        onClose={() => setShowRegBiometric(false)} 
        onVerify={finalizeRegistration} 
        title="Identity Verification for Business"
        message="To register a verified business, we must confirm that the owner matches the uploaded ID card."
      />

      {/* Release Biometric Step */}
      <FaceVerificationModal 
        isOpen={showVerifyModal} 
        onClose={() => setShowVerifyModal(false)} 
        onVerify={handleFaceVerificationSuccess} 
        title="Release Funds Authorization"
        message="Verify your identity to securely release the funds from Escrow to the seller."
      />

      {/* Business Registration Modal */}
      <Modal isOpen={showRegModal} onClose={() => setShowRegModal(false)} title="Secure Business Registration">
        <form onSubmit={initiateRegistration} className="space-y-4">
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 flex items-start gap-3 mb-4">
            <Lock className="text-blue-600 mt-0.5 flex-shrink-0" size={20} />
            <div>
              <h4 className="text-sm font-bold text-blue-900">Identity Verification Required</h4>
              <p className="text-xs text-blue-800 mt-1">
                We require strict proof of identity and business premises. After submitting documents, you will be prompted to perform a face scan.
              </p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Business / Entity Name</label>
            <input 
              type="text" required
              value={regForm.name}
              onChange={e => setRegForm({...regForm, name: e.target.value})}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Sector</label>
            <select 
              value={regForm.category}
              onChange={e => setRegForm({...regForm, category: e.target.value})}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none bg-white"
            >
              <option value="Real Estate">Real Estate & Land</option>
              <option value="Utilities">Utilities</option>
              <option value="Agriculture">Agriculture</option>
              <option value="General">General Goods</option>
            </select>
          </div>

          {/* Security Uploads */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Owner ID Card</label>
              <div 
                onClick={() => handleMockUpload('ownerIdImage')}
                className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition hover:bg-gray-50 ${regForm.ownerIdImage ? 'border-green-500 bg-green-50' : 'border-gray-300'}`}
              >
                {regForm.ownerIdImage ? (
                   <div className="text-green-700 flex flex-col items-center">
                      <CheckCircle size={24} className="mb-2" />
                      <span className="text-xs font-bold">ID Uploaded</span>
                   </div>
                ) : (
                   <div className="text-gray-400 flex flex-col items-center">
                      <UserCheck size={24} className="mb-2" />
                      <span className="text-xs">Upload ID</span>
                   </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Premise Photo</label>
              <div 
                onClick={() => handleMockUpload('businessImage')}
                className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition hover:bg-gray-50 ${regForm.businessImage ? 'border-green-500 bg-green-50' : 'border-gray-300'}`}
              >
                {regForm.businessImage ? (
                   <div className="text-green-700 flex flex-col items-center">
                      <CheckCircle size={24} className="mb-2" />
                      <span className="text-xs font-bold">Photo Uploaded</span>
                   </div>
                ) : (
                   <div className="text-gray-400 flex flex-col items-center">
                      <FileImage size={24} className="mb-2" />
                      <span className="text-xs">Upload Photo</span>
                   </div>
                )}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea 
              required rows={3}
              value={regForm.description}
              onChange={e => setRegForm({...regForm, description: e.target.value})}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
            />
          </div>
          
          <button 
            type="submit" 
            disabled={regProcessing || !regForm.ownerIdImage || !regForm.businessImage}
            className="w-full bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 transition disabled:opacity-50 flex items-center justify-center"
          >
            {regProcessing ? 'Processing...' : 'Verify & Register Business'}
          </button>
        </form>
      </Modal>

      {/* Fulfill Modal */}
      <Modal isOpen={showFulfillModal} onClose={() => setShowFulfillModal(false)} title="Fulfill Order">
        <form onSubmit={handleFulfill} className="space-y-4">
           <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-lg text-sm text-yellow-800">
             Please provide valid tracking information or proof of service. This will be visible to the buyer.
           </div>
           <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Tracking / Service Details</label>
             <textarea 
               required rows={3}
               placeholder="e.g. FedEx Tracking #12345 or 'Service completed on 10/24...'"
               value={fulfillNote}
               onChange={e => setFulfillNote(e.target.value)}
               className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
             />
           </div>
           <button type="submit" disabled={processingOrder !== null} className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition">
             {processingOrder ? 'Submitting...' : 'Mark as Fulfilled'}
           </button>
        </form>
      </Modal>

      {/* Dispute Modal */}
      <Modal isOpen={showDisputeModal} onClose={() => setShowDisputeModal(false)} title="Raise Dispute">
        <form onSubmit={handleDispute} className="space-y-4">
           <div className="bg-red-50 border border-red-200 p-3 rounded-lg text-sm text-red-800">
             Disputing an order will freeze the funds in Escrow. An admin will review the case.
           </div>
           <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Reason for Dispute</label>
             <select 
               className="w-full px-4 py-2 mb-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none bg-white"
             >
               <option>Item not received</option>
               <option>Item description mismatch</option>
               <option>Damaged goods</option>
               <option>Other</option>
             </select>
             <textarea 
               required rows={3}
               placeholder="Describe the issue in detail..."
               value={disputeReason}
               onChange={e => setDisputeReason(e.target.value)}
               className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
             />
           </div>
           <button type="submit" disabled={processingOrder !== null} className="w-full bg-red-600 text-white py-3 rounded-lg font-bold hover:bg-red-700 transition">
             {processingOrder ? 'Submitting...' : 'Freeze Funds & Dispute'}
           </button>
        </form>
      </Modal>
      
      {/* Add Product Modal */}
      <Modal isOpen={showAddProductModal} onClose={() => setShowAddProductModal(false)} title="List Asset">
        <form onSubmit={handleAddProduct} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <input 
              type="text" required
              value={prodForm.name}
              onChange={e => setProdForm({...prodForm, name: e.target.value})}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price (AGC)</label>
              <input 
                type="number" required min="1"
                value={prodForm.price}
                onChange={e => setProdForm({...prodForm, price: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
              />
            </div>
             <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select 
                value={prodForm.category}
                onChange={e => setProdForm({...prodForm, category: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none bg-white"
              >
                <option value="Real Estate">Real Estate</option>
                <option value="Utilities">Utilities</option>
                <option value="Equipment">Equipment</option>
                <option value="General">General</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
            <input 
              type="url" required
              placeholder="https://..."
              value={prodForm.image}
              onChange={e => setProdForm({...prodForm, image: e.target.value})}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Details</label>
            <textarea 
              required rows={3}
              value={prodForm.description}
              onChange={e => setProdForm({...prodForm, description: e.target.value})}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
            />
          </div>
          <button type="submit" className="w-full bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 transition">
            List Asset Securely
          </button>
        </form>
      </Modal>
    </div>
  );
};
