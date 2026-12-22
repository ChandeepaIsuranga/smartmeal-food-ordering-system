import React, { useState, useEffect } from 'react';
import { Truck, User, MapPin, Phone, CheckCircle, Clock, Search, AlertCircle } from 'lucide-react';
import api from '../../services/api';
import Sidebar from '../../components/common/Sidebar';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import { useNotification } from '../../context/NotificationContext';

const DeliveryManagementPage = () => {
  const [deliveries, setDeliveries] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const { showToast } = useNotification();

  // Assign Driver Modal
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedDelivery, setSelectedDelivery] = useState(null);
  const [selectedDriverId, setSelectedDriverId] = useState('');
  const [assigning, setAssigning] = useState(false);

  const fetchDeliveryData = async () => {
    try {
      setLoading(true);
      const [delRes, usersRes] = await Promise.all([
        api.get('/deliveries'),
        api.get('/auth/users'),
      ]);

      if (delRes.data.success) setDeliveries(delRes.data.deliveries);
      if (usersRes.data.success) {
        setDrivers(usersRes.data.users.filter((u) => u.role === 'delivery'));
      }
    } catch (err) {
      console.error('Failed to load delivery management:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeliveryData();
  }, []);

  const handleOpenAssignModal = (del) => {
    setSelectedDelivery(del);
    setSelectedDriverId(del.assignedDriver || drivers[0]?._id || '');
    setAssignModalOpen(true);
  };

  const handleAssignDriver = async (e) => {
    e.preventDefault();
    if (!selectedDelivery || !selectedDriverId) return;

    try {
      setAssigning(true);
      const res = await api.post(`/deliveries/${selectedDelivery._id}/assign`, {
        driverId: selectedDriverId,
      });

      if (res.data.success) {
        showToast(res.data.message || 'Driver assigned successfully!', 'success');
        setAssignModalOpen(false);
        fetchDeliveryData();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to assign driver.', 'error');
    } finally {
      setAssigning(false);
    }
  };

  const filteredDeliveries = deliveries.filter((d) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      d.orderNumber.toLowerCase().includes(q) ||
      d.customerName.toLowerCase().includes(q) ||
      d.driverName?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-80px)] bg-slate-50">
      <Sidebar />

      <main className="flex-1 p-6 sm:p-8 space-y-6 overflow-y-auto">
        <div className="border-b border-slate-200 pb-5">
          <span className="text-xs font-extrabold text-brand-600 uppercase tracking-widest">
            Logistics & Fleet Operations (FR-07)
          </span>
          <h1 className="text-3xl font-black text-slate-900 mt-1">
            Delivery Dispatch & Driver Assignment
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Assign orders to dedicated delivery drivers, monitor real-time road milestones, and track customer handoffs.
          </p>
        </div>

        {/* Filter bar */}
        <div className="flex items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Order ID or Driver..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <p className="text-xs font-bold text-slate-500">
            Active Drivers: <strong className="text-slate-800">{drivers.length}</strong>
          </p>
        </div>

        {/* Deliveries Table */}
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider border-b border-slate-100">
                  <th className="py-3 px-6">Order ID</th>
                  <th className="py-3 px-6">Customer & Phone</th>
                  <th className="py-3 px-6">Delivery Address</th>
                  <th className="py-3 px-6">Assigned Driver</th>
                  <th className="py-3 px-6">Dispatch Status</th>
                  <th className="py-3 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                {loading ? (
                  <tr>
                    <td colSpan="6" className="py-12 text-center text-slate-400">
                      Loading dispatch logistics...
                    </td>
                  </tr>
                ) : filteredDeliveries.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-12 text-center text-slate-400">
                      No delivery orders found.
                    </td>
                  </tr>
                ) : (
                  filteredDeliveries.map((del) => (
                    <tr key={del._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-6 font-mono font-bold text-slate-900">
                        {del.orderNumber}
                      </td>
                      <td className="py-3.5 px-6">
                        <p className="font-bold text-slate-800">{del.customerName}</p>
                        <p className="text-[11px] text-slate-400">{del.customerPhone}</p>
                      </td>
                      <td className="py-3.5 px-6 max-w-xs truncate">
                        <p className="truncate text-slate-700">
                          {del.deliveryAddress?.street}, {del.deliveryAddress?.city}
                        </p>
                        {del.deliveryAddress?.instructions && (
                          <p className="text-[10px] text-amber-600 truncate">
                            Note: {del.deliveryAddress.instructions}
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 px-6">
                        {del.assignedDriver ? (
                          <div>
                            <p className="font-bold text-indigo-700">{del.driverName}</p>
                            <p className="text-[11px] text-slate-400">{del.driverPhone}</p>
                          </div>
                        ) : (
                          <span className="text-amber-600 font-bold bg-amber-50 px-2 py-0.5 rounded text-[11px]">
                            Unassigned
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-6">
                        <Badge status={del.status} />
                      </td>
                      <td className="py-3.5 px-6 text-right">
                        <button
                          onClick={() => handleOpenAssignModal(del)}
                          className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-[11px] transition-colors"
                        >
                          {del.assignedDriver ? 'Reassign' : 'Assign Driver'}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Assign Driver Modal */}
      <Modal
        isOpen={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
        title={`Assign Driver: Order ${selectedDelivery?.orderNumber}`}
      >
        <form onSubmit={handleAssignDriver} className="space-y-4">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs">
            <p><strong>Customer:</strong> {selectedDelivery?.customerName}</p>
            <p><strong>Drop-off Address:</strong> {selectedDelivery?.deliveryAddress?.street}, {selectedDelivery?.deliveryAddress?.city}</p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Select Delivery Personnel
            </label>
            <select
              required
              value={selectedDriverId}
              onChange={(e) => setSelectedDriverId(e.target.value)}
              className="w-full text-xs rounded-xl border border-slate-200 p-2.5 font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="">Select a driver</option>
              {drivers.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name} ({d.phone})
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAssignModalOpen(false)}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={assigning}
              className="flex-1 py-2.5 rounded-xl bg-brand-500 text-white text-xs font-bold hover:bg-brand-600 transition-colors shadow-md"
            >
              {assigning ? 'Assigning...' : 'Confirm Assignment'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default DeliveryManagementPage;
