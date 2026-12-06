import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { HugeiconsIcon } from '@hugeicons/react';
import { CallIcon, AiChat02Icon, PackageIcon, File01Icon } from '@hugeicons/core-free-icons';
import api from '../api/axios';
import ProductDetailModal from './ProductDetailModal';

const ProspectCardCompact = ({ data, onDetailsClick }) => {
  const customer = data?.customer || {};
  const { isAdmin } = useAuth();
  const salesName = data?.user?.name || data?.sales_name || data?.sales || data?.user_name;
  const kpiHistory = data?.kpi_progress_history || [];
  const stats = data?.stats || { percent: 0 };
  const [showProductModal, setShowProductModal] = useState(false);
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [isHandoverOpen, setIsHandoverOpen] = useState(false);
  const [handoverSalesOptions, setHandoverSalesOptions] = useState([]);
  const [selectedSalesId, setSelectedSalesId] = useState('');
  const [isHandoverLoading, setIsHandoverLoading] = useState(false);

  // Format points dengan 1 desimal
  const formatPoints = (points) => {
    return points ? parseFloat(points).toFixed(1) : '0.0';
  };

  // Hitung total earned points dari semua KPI history
  const totalEarnedPoints = kpiHistory.reduce((sum, kpi) => {
    const earnedPoints = (kpi.percent / 100) * (kpi.kpi_weight || 0);
    return sum + earnedPoints;
  }, 0);

  // Hitung max possible points dari KPI yang sudah dilalui
  const maxPossiblePoints = kpiHistory.reduce((sum, kpi) => {
    return sum + (kpi.kpi_weight || 0);
  }, 0);

  // Get current KPI (last stage)
  // const currentKPI = kpiHistory.find(k => k.is_current);

  // Fetch products when modal opens
  const handleProductClick = async () => {
    const customerId = customer?.id || data?.customer_id;
    if (!customerId) return;

    setLoadingProducts(true);
    setShowProductModal(true);

    try {
      const response = await api.get(`/customers/${customerId}/products`);
      setProducts(response.data.products || []);
    } catch (err) {
      console.error('Failed to fetch products:', err);
      setProducts([]);
    } finally {
      setLoadingProducts(false);
    }
  };

  // Handle WhatsApp call
  const handleWhatsApp = () => {
    const phoneNumber = customer?.phone_number;

    if (!phoneNumber) {
      alert('Nomor telepon tidak tersedia');
      return;
    }

    let formattedNumber = phoneNumber.replace(/\D/g, '');
    if (formattedNumber.startsWith('0')) {
      formattedNumber = '62' + formattedNumber.substring(1);
    }

    window.open(`https://wa.me/${formattedNumber}`, '_blank');
  };

  // Load list of sales for handover (admin only)
  const ensureHandoverSalesLoaded = async () => {
    if (!isAdmin) return;
    if (handoverSalesOptions.length > 0) return;

    try {
      const customerId = customer?.id || data?.customer_id;
      if (!customerId) return;

      const res = await api.get(`/customers/${customerId}/eligible-sales`);
      const list = res.data?.data || res.data || [];
      const normalized = Array.isArray(list) ? list : [];
      setHandoverSalesOptions(normalized);
    } catch (err) {
      console.error('Failed to load sales for handover (compact):', err);
      alert('Gagal memuat daftar sales untuk Hand Over.');
    }
  };

  const handleToggleHandover = async () => {
    if (!isAdmin) return;
    const nextOpen = !isHandoverOpen;
    setIsHandoverOpen(nextOpen);
    if (nextOpen) {
      await ensureHandoverSalesLoaded();
    }
  };

  const handleConfirmHandover = async () => {
    if (!selectedSalesId) {
      alert('Silakan pilih sales tujuan terlebih dahulu.');
      return;
    }

    const customerId = customer?.id || data?.customer_id;
    if (!customerId) {
      alert('Data customer tidak valid.');
      return;
    }

    if (parseInt(selectedSalesId, 10) === parseInt(customer?.user_id, 10)) {
      alert('Prospek ini sudah dimiliki oleh sales tersebut.');
      return;
    }

    if (!window.confirm('Yakin ingin melakukan Hand Over prospek ini ke sales terpilih?')) {
      return;
    }

    try {
      setIsHandoverLoading(true);
      await api.post(`/customers/${customerId}/handover`, {
        new_user_id: selectedSalesId,
      });
      alert('Prospek berhasil di-hand over ke sales baru.');
      setIsHandoverOpen(false);
      setSelectedSalesId('');
      window.location.reload();
    } catch (err) {
      console.error('Failed to hand over prospect (compact):', err);
      const msg = err?.response?.data?.message || 'Gagal melakukan Hand Over prospek.';
      alert(msg);
    } finally {
      setIsHandoverLoading(false);
    }
  };

  // Helper to style category badge
  const getCategoryStyles = (category) => {
    const cat = category?.toLowerCase();
    switch (cat) {
      case 'pendidikan':
        return 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border-blue-100 dark:border-blue-800';
      case 'pemerintahan':
        return 'bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 border-purple-100 dark:border-purple-800';
      case 'swasta':
        return 'bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 border-orange-100 dark:border-orange-800';
      default:
        return 'bg-slate-50 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-100 dark:border-slate-600';
    }
  };


  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-3 shadow-sm hover:shadow-md transition flex flex-col gap-2">
      {/* HEADER: PIC + Score + Product Icon */}
      <div className="flex justify-between items-start gap-2">
        <div className="min-w-0 flex-1">
          <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
            {customer?.pic || 'Unnamed PIC'}
          </h4>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
            {customer?.institution || 'No institution'}
            {isAdmin && salesName && (
              <>
                {' '}| <span className="font-semibold text-emerald-600 dark:text-emerald-400">Sales: {salesName}</span>
              </>
            )}
          </p>
        </div>
        <div className="flex flex-col items-end gap-1">
          {/* Score / Progress Badge - klik untuk buka TaskChecklist */}
          <div
            className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-700 mb-0.5 cursor-pointer hover:bg-amber-100 dark:hover:bg-amber-900/40 hover:border-amber-300 dark:hover:border-amber-600 transition-colors"
            onClick={() => onDetailsClick?.(data)}
          >
            <span className="text-[11px] font-bold text-amber-700 dark:text-amber-400">
              {formatPoints(totalEarnedPoints)}
            </span>
            <span className="text-[11px] text-amber-600 dark:text-amber-500">/{formatPoints(maxPossiblePoints)}</span>
          </div>
          {/* Product Icon Button */}
          <button
            onClick={handleProductClick}
            className="p-1.5 rounded hover:bg-emerald-50 dark:hover:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800 transition-colors"
            title="Lihat Produk"
          >
            <HugeiconsIcon icon={PackageIcon} size={14} />
          </button>
        </div>
      </div>

      {/* CATEGORY BADGE */}
      <div className="flex gap-1.5">
        <span className={`px-1.5 py-0.5 text-[11px] font-semibold rounded border ${getCategoryStyles(customer?.category)}`}>
          {customer?.category || 'General'}
        </span>
        {(customer?.display_name || customer?.sub_category) && (
          <span className="px-1.5 py-0.5 text-[11px] font-semibold rounded border bg-slate-50 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-100 dark:border-slate-600 truncate">
            {customer.display_name || customer.sub_category}
          </span>
        )}
      </div>




      {/* ACTION BUTTONS */}
      <div className="flex items-center gap-1 pt-1 border-t border-slate-200 dark:border-slate-700 justify-between relative">
        <div className="flex items-center gap-1">
          <button
            onClick={handleWhatsApp}
            className="p-1.5 rounded hover:bg-indigo-50 dark:hover:bg-indigo-900/20 text-slate-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors shrink-0"
            title="WhatsApp"
          >
            <HugeiconsIcon icon={CallIcon} size={11} />
          </button>

          {isAdmin && (
            <div className="relative">
              <button
                onClick={handleToggleHandover}
                className="p-1.5 rounded hover:bg-amber-50 dark:hover:bg-amber-900/20 text-slate-400 dark:text-slate-500 hover:text-amber-600 dark:hover:text-amber-400 transition-colors shrink-0"
                title="Hand Over"
              >
                <HugeiconsIcon icon={File01Icon} size={11} />
              </button>

              {isHandoverOpen && (
                <div className="absolute left-0 bottom-7 z-40 w-52 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md shadow-lg p-2">
                  <div className="mb-1">
                    <span className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                      Hand Over ke Sales
                    </span>
                  </div>
                  <select
                    className="w-full mb-2 px-2 py-1 text-xs rounded border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-700 dark:text-slate-200"
                    value={selectedSalesId}
                    onChange={(e) => setSelectedSalesId(e.target.value)}
                  >
                    <option value="">Pilih sales tujuan</option>
                    {handoverSalesOptions.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                  <div className="flex justify-end gap-1">
                    <button
                      type="button"
                      className="px-2 py-0.5 text-[11px] rounded border border-slate-200 dark:border-slate-600 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700"
                      onClick={() => {
                        setIsHandoverOpen(false);
                        setSelectedSalesId('');
                      }}
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      className="px-2 py-0.5 text-[11px] rounded bg-amber-500 text-white hover:bg-amber-600 disabled:opacity-60 disabled:cursor-not-allowed"
                      onClick={handleConfirmHandover}
                      disabled={isHandoverLoading}
                    >
                      {isHandoverLoading ? 'Memproses...' : 'Hand Over'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Product Detail Modal */}
      <ProductDetailModal
        isOpen={showProductModal}
        onClose={() => setShowProductModal(false)}
        products={loadingProducts ? null : products}
      />
    </div>
  );
};

export default ProspectCardCompact;
