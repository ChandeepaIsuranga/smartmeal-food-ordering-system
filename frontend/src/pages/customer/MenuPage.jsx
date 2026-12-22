import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, Utensils, AlertCircle } from 'lucide-react';
import api from '../../services/api';
import MenuCard from '../../components/customer/MenuCard';

const MenuPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all');
  const [selectedSpice, setSelectedSpice] = useState('all');

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        setLoading(true);
        const [catRes, itemsRes] = await Promise.all([
          api.get('/menu/categories'),
          api.get('/menu/items'),
        ]);

        if (catRes.data.success) {
          setCategories(catRes.data.categories);
        }
        if (itemsRes.data.success) {
          setItems(itemsRes.data.items);
        }
      } catch (err) {
        console.error('Failed to load menu items:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchMenu();
  }, []);

  // Sync category filter reactively with URL search params
  useEffect(() => {
    const cat = searchParams.get('category');
    if (cat) {
      setSelectedCategory(cat);
    } else {
      setSelectedCategory('all');
    }
  }, [searchParams]);

  // Update query params when category changes
  const handleCategorySelect = (catId) => {
    setSelectedCategory(catId);
    if (catId === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', catId);
    }
    setSearchParams(searchParams);
  };

  // Filter items
  const filteredItems = items.filter((item) => {
    // Category match
    if (selectedCategory !== 'all') {
      const itemCatId = (item.category?._id || item.category)?.toString();
      if (itemCatId !== selectedCategory) return false;
    }

    // Spice level match
    if (selectedSpice !== 'all' && item.spicinessLevel !== selectedSpice) {
      return false;
    }

    // Search query match
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const nameMatch = item.name.toLowerCase().includes(q);
      const descMatch = item.description?.toLowerCase().includes(q);
      const ingMatch = item.ingredients?.some((i) => i.toLowerCase().includes(q));
      if (!nameMatch && !descMatch && !ingMatch) return false;
    }

    return true;
  });

  return (
    <div className="w-full max-w-[1720px] 3xl:max-w-[2100px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 py-8 space-y-8 pb-28">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <span className="text-xs font-extrabold text-brand-600 uppercase tracking-widest">
            Digital Food Catalog
          </span>
          <h1 className="text-3xl font-black text-slate-900 mt-1">LankaBite Menu Collection</h1>
          <p className="text-xs text-slate-500 mt-1">
            Choose from authentic Sri Lankan rice specialties, chopped kottu, flame burgers, and traditional sweets.
          </p>
        </div>

        {/* Live Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search food by name or ingredient..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 bg-white text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 shadow-xs"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-600"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Category Pills Filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => handleCategorySelect('all')}
          className={`px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 ${
            selectedCategory === 'all'
              ? 'bg-brand-500 text-white shadow-md shadow-brand-500/20'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Utensils className="w-3.5 h-3.5" />
          <span>All Items ({items.length})</span>
        </button>

        {categories.map((cat) => {
          const count = items.filter(
            (i) => (i.category?._id || i.category)?.toString() === cat._id.toString()
          ).length;
          const isSelected = selectedCategory === cat._id;

          return (
            <button
              key={cat._id}
              onClick={() => handleCategorySelect(cat._id)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 ${
                isSelected
                  ? 'bg-brand-500 text-white shadow-md shadow-brand-500/20'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span>{cat.name}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  isSelected ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-500'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Additional Filter Bar (Spiciness) */}
      <div className="flex items-center justify-between text-xs text-slate-500 bg-slate-100/70 p-3 rounded-2xl">
        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <span className="font-semibold text-slate-700">Filter Spice Level:</span>
          <select
            value={selectedSpice}
            onChange={(e) => setSelectedSpice(e.target.value)}
            className="bg-white border border-slate-200 rounded-xl px-2 py-1 text-xs font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-brand-500"
          >
            <option value="all">Any Spice Level</option>
            <option value="None">None</option>
            <option value="Mild">Mild</option>
            <option value="Medium">Medium</option>
            <option value="Spicy">Spicy</option>
            <option value="Extra Spicy">Extra Spicy</option>
          </select>
        </div>

        <p className="font-medium text-slate-600">
          Showing <strong>{filteredItems.length}</strong> delicious dishes
        </p>
      </div>

      {/* Food Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6 xl:gap-8">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
            <div key={n} className="h-80 xl:h-96 rounded-3xl bg-slate-100 animate-pulse" />
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8 max-w-md mx-auto">
          <div className="w-16 h-16 rounded-full bg-amber-50 text-amber-500 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h3 className="text-base font-extrabold text-slate-800">No food items found</h3>
          <p className="text-xs text-slate-500 mt-1">
            No dishes match your active search "{searchQuery}". Try selecting another category or clearing your filters.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
              setSelectedSpice('all');
            }}
            className="mt-4 px-4 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 transition-colors"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6 xl:gap-8">
          {filteredItems.map((item) => (
            <MenuCard key={item._id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
};

export default MenuPage;
