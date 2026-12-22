import React, { useState } from 'react';
import { Plus, Flame, Clock, Check } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useNotification } from '../../context/NotificationContext';
import Modal from '../common/Modal';

const MenuCard = ({ item }) => {
  const { addToCart } = useCart();
  const { showToast } = useNotification();
  const [modalOpen, setModalOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [specialInstructions, setSpecialInstructions] = useState('');

  const handleQuickAdd = (e) => {
    e.stopPropagation();
    if (!item.isAvailable) return;
    addToCart(item, 1, '');
    showToast(`Added ${item.name} to cart!`, 'success');
  };

  const handleCustomAdd = () => {
    if (!item.isAvailable) return;
    addToCart(item, quantity, specialInstructions);
    showToast(`Added ${quantity}x ${item.name} to cart!`, 'success');
    setModalOpen(false);
    setQuantity(1);
    setSpecialInstructions('');
  };

  const getSpicinessBadge = (level) => {
    if (!level || level === 'None') return null;
    const colors = {
      Mild: 'text-amber-600 bg-amber-50 border-amber-200',
      Medium: 'text-orange-600 bg-orange-50 border-orange-200',
      Spicy: 'text-red-600 bg-red-50 border-red-200',
      'Extra Spicy': 'text-rose-700 bg-rose-50 border-rose-200 font-bold',
    };
    return (
      <span
        className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
          colors[level] || 'text-slate-600 bg-slate-50'
        }`}
      >
        <Flame className="w-3 h-3 fill-current" />
        {level}
      </span>
    );
  };

  return (
    <>
      <div
        onClick={() => setModalOpen(true)}
        className={`group bg-white rounded-3xl border border-slate-150 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between cursor-pointer ${
          !item.isAvailable ? 'opacity-70 grayscale-[30%]' : ''
        }`}
      >
        <div>
          {/* Food Image with Tag Overlays */}
          <div className="relative h-48 sm:h-52 xl:h-56 2xl:h-60 overflow-hidden bg-slate-100">
            <img
              src={item.imageUrl}
              alt={item.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />

            {/* Top Badges */}
            <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
              {item.isPopular && (
                <span className="bg-amber-500 text-white font-extrabold text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full shadow-sm">
                  Chef's Special
                </span>
              )}
              {getSpicinessBadge(item.spicinessLevel)}
            </div>

            {/* Availability Indicator */}
            {!item.isAvailable && (
              <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center">
                <span className="bg-rose-600 text-white font-bold text-xs px-3 py-1.5 rounded-xl uppercase tracking-wider shadow-lg">
                  Out of Stock
                </span>
              </div>
            )}

            {/* Prep Time Tag */}
            <div className="absolute bottom-3 left-3 flex items-center gap-1 text-white/90 text-xs font-medium">
              <Clock className="w-3.5 h-3.5" />
              <span>{item.preparationTimeMinutes || 20} mins</span>
            </div>
          </div>

          {/* Content */}
          <div className="p-5">
            <div className="flex items-start justify-between gap-2">
              <h4 className="font-bold text-slate-900 text-base group-hover:text-brand-600 transition-colors line-clamp-1">
                {item.name}
              </h4>
            </div>

            <p className="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed">
              {item.description}
            </p>

            <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-400">
              <span className="bg-slate-100 px-2 py-0.5 rounded-md font-medium text-slate-600">
                {item.portionSize || 'Regular'}
              </span>
            </div>
          </div>
        </div>

        {/* Footer with Price and Quick Add */}
        <div className="p-5 pt-0 flex items-center justify-between border-t border-slate-100/80 mt-2">
          <div>
            <span className="text-[10px] font-semibold text-slate-400 uppercase">Price</span>
            <p className="text-lg font-extrabold text-slate-900">
              LKR {item.price.toLocaleString()}
            </p>
          </div>

          <button
            disabled={!item.isAvailable}
            onClick={handleQuickAdd}
            className={`p-2.5 rounded-2xl flex items-center justify-center transition-all ${
              item.isAvailable
                ? 'bg-brand-500 text-white hover:bg-brand-600 shadow-md shadow-brand-500/20 hover:scale-105 active:scale-95'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
            title={item.isAvailable ? 'Quick Add to Cart' : 'Item Unavailable'}
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Item Customization Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={item.name}
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="h-44 rounded-2xl overflow-hidden relative">
            <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
            <div className="absolute bottom-2 left-2 flex gap-1.5">
              {getSpicinessBadge(item.spicinessLevel)}
              <span className="bg-slate-900/80 text-white text-[11px] px-2 py-0.5 rounded-md">
                {item.portionSize}
              </span>
            </div>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>

          {item.ingredients && item.ingredients.length > 0 && (
            <div>
              <p className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Key Ingredients
              </p>
              <div className="flex flex-wrap gap-1.5">
                {item.ingredients.map((ing, idx) => (
                  <span
                    key={idx}
                    className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg font-medium"
                  >
                    {ing}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Special Kitchen Instructions
            </label>
            <textarea
              rows={2}
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              placeholder="e.g. Less spicy, pack extra sambol, no onions..."
              className="w-full text-xs rounded-xl border border-slate-200 p-3 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          {/* Quantity Selector */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <div>
              <span className="text-xs text-slate-400 block">Total</span>
              <span className="text-xl font-extrabold text-slate-900">
                LKR {(item.price * quantity).toLocaleString()}
              </span>
            </div>

            <div className="flex items-center gap-3 bg-slate-100 rounded-2xl p-1">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-8 h-8 rounded-xl bg-white text-slate-700 font-bold flex items-center justify-center hover:bg-slate-200 shadow-xs"
              >
                -
              </button>
              <span className="font-extrabold text-slate-900 text-sm px-1">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="w-8 h-8 rounded-xl bg-white text-slate-700 font-bold flex items-center justify-center hover:bg-slate-200 shadow-xs"
              >
                +
              </button>
            </div>
          </div>

          <button
            disabled={!item.isAvailable}
            onClick={handleCustomAdd}
            className="w-full py-3.5 rounded-2xl bg-brand-500 text-white font-bold text-sm hover:bg-brand-600 shadow-lg shadow-brand-500/25 transition-all flex items-center justify-center gap-2"
          >
            <Check className="w-4 h-4" />
            Add to Order • LKR {(item.price * quantity).toLocaleString()}
          </button>
        </div>
      </Modal>
    </>
  );
};

export default MenuCard;
