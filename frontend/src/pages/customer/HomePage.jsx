import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Flame,
  Clock,
  ShieldCheck,
  Award,
  Sparkles,
  ShoppingBag,
  Star,
  ChevronRight,
  Utensils
} from 'lucide-react';
import api from '../../services/api';
import MenuCard from '../../components/customer/MenuCard';

const HomePage = () => {
  const [categories, setCategories] = useState([]);
  const [popularItems, setPopularItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, itemRes] = await Promise.all([
          api.get('/menu/categories'),
          api.get('/menu/items?availableOnly=true'),
        ]);
        if (catRes.data.success) setCategories(catRes.data.categories);
        if (itemRes.data.success) {
          setPopularItems(itemRes.data.items.filter((i) => i.isPopular).slice(0, 4));
        }
      } catch (err) {
        console.error('Error fetching homepage data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="space-y-16 xl:space-y-24 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden min-h-[75vh] lg:min-h-[82vh] flex flex-col justify-center py-10 lg:py-16 xl:py-20 2xl:py-24">
        {/* Decorative background glows */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1800px] h-[500px] bg-gradient-to-r from-brand-500/10 via-amber-500/10 to-transparent blur-3xl -z-10 rounded-full" />

        <div className="w-full max-w-[1720px] 3xl:max-w-[2100px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-16 2xl:gap-20 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7 2xl:col-span-7 space-y-6 xl:space-y-8 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-50 border border-brand-200/80 text-brand-700 text-xs sm:text-sm font-bold shadow-xs">
                <Sparkles className="w-4 h-4 fill-current text-brand-500" />
                <span>SmartMeal Online Ordering • LankaBite Restaurant Group</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl 2xl:text-8xl font-black text-slate-900 tracking-tight leading-[1.12]">
                Authentic Ceylon Flavors, <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-500 via-amber-500 to-brand-600">
                  Delivered Hot & Fresh.
                </span>
              </h1>

              <p className="text-base sm:text-lg xl:text-xl 2xl:text-2xl text-slate-600 max-w-2xl xl:max-w-3xl leading-relaxed mx-auto lg:mx-0">
                Craving traditional Dutch Burgher Lamprais, sizzling cheese kottu, or wood-fired
                specialties? Order in seconds with real-time kitchen tracking and prompt delivery across Colombo.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <Link
                  to="/menu"
                  className="w-full sm:w-auto px-8 py-4 xl:px-10 xl:py-5 rounded-2xl bg-brand-500 hover:bg-brand-600 text-white font-extrabold text-base xl:text-lg shadow-xl shadow-brand-500/30 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-3"
                >
                  <ShoppingBag className="w-5 h-5 xl:w-6 xl:h-6" />
                  <span>Explore Full Menu</span>
                  <ArrowRight className="w-4 h-4 xl:w-5 xl:h-5" />
                </Link>

                <Link
                  to="/orders"
                  className="w-full sm:w-auto px-6 py-4 xl:px-8 xl:py-5 rounded-2xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 font-bold text-sm xl:text-base shadow-xs transition-colors flex items-center justify-center gap-2"
                >
                  <span>Track Live Order</span>
                </Link>
              </div>

              {/* Value Badges */}
              <div className="pt-6 xl:pt-8 grid grid-cols-3 gap-6 xl:gap-10 border-t border-slate-200/80 max-w-lg xl:max-w-2xl mx-auto lg:mx-0 text-left">
                <div>
                  <p className="text-2xl sm:text-3xl xl:text-4xl font-black text-slate-900">25 min</p>
                  <p className="text-xs sm:text-sm text-slate-500 font-medium">Average Delivery</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl xl:text-4xl font-black text-slate-900">4.9 / 5</p>
                  <p className="text-xs sm:text-sm text-slate-500 font-medium">Customer Reviews</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl xl:text-4xl font-black text-slate-900">100%</p>
                  <p className="text-xs sm:text-sm text-slate-500 font-medium">Fresh Ingredients</p>
                </div>
              </div>
            </div>

            {/* Right Hero Graphic */}
            <div className="lg:col-span-5 2xl:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none xl:max-w-2xl 2xl:max-w-3xl">
                <div className="relative rounded-3xl xl:rounded-[2.5rem] overflow-hidden shadow-2xl border-4 xl:border-8 border-white bg-slate-900 aspect-[4/3.8] xl:aspect-[4/3.6] 2xl:aspect-square group">
                  <img
                    src="/images/menu/lamprais.jpg"
                    alt="Authentic Sri Lankan Lamprais"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />

                  <div className="absolute bottom-6 left-6 right-6 xl:bottom-8 xl:left-8 xl:right-8 text-white">
                    <span className="text-[11px] xl:text-xs font-extrabold bg-amber-500 text-slate-900 px-3 py-1 rounded-md uppercase tracking-wider">
                      Chef Recommendation
                    </span>
                    <h3 className="text-xl sm:text-2xl xl:text-3xl font-black mt-2">LankaBite Signature Lamprais</h3>
                    <p className="text-xs sm:text-sm text-slate-200 mt-1 line-clamp-2 max-w-xl">
                      Slow-steamed in natural plantain leaves with aromatic samba rice, frikkadels, and rich chicken curry.
                    </p>
                    <p className="text-lg xl:text-2xl font-black text-amber-400 mt-2">LKR 1,850.00</p>
                  </div>
                </div>

                {/* Floating badge */}
                <div className="absolute -top-4 -right-4 xl:-top-6 xl:-right-6 bg-white/95 backdrop-blur-md p-4 xl:p-5 rounded-2xl xl:rounded-3xl shadow-xl border border-slate-100 flex items-center gap-3">
                  <div className="w-10 h-10 xl:w-12 xl:h-12 rounded-xl xl:rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
                    <Award className="w-5 h-5 xl:w-6 xl:h-6" />
                  </div>
                  <div>
                    <p className="text-xs xl:text-sm font-bold text-slate-800">Best Street Kottu 2026</p>
                    <p className="text-[10px] xl:text-xs text-slate-500">Colombo Culinary Awards</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Showcase */}
      <section className="w-full max-w-[1720px] 3xl:max-w-[2100px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 xl:mb-10">
          <div>
            <span className="text-xs xl:text-sm font-extrabold text-brand-600 uppercase tracking-widest">
              Browse By Category
            </span>
            <h2 className="text-3xl xl:text-4xl 2xl:text-5xl font-black text-slate-900 mt-1">Our Culinary Specialties</h2>
          </div>
          <Link
            to="/menu"
            className="text-xs xl:text-sm font-bold text-slate-600 hover:text-brand-600 flex items-center gap-1 mt-2 md:mt-0 transition-colors"
          >
            <span>View All Categories</span>
            <ChevronRight className="w-4 h-4 xl:w-5 xl:h-5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-5 gap-4 xl:gap-6 2xl:gap-8">
          {categories.map((cat) => (
            <Link
              key={cat._id}
              to={`/menu?category=${cat._id}`}
              className="group p-5 xl:p-8 rounded-3xl bg-white border border-slate-150 shadow-xs hover:shadow-xl hover:border-brand-300 transition-all text-center flex flex-col items-center justify-between"
            >
              <div className="w-14 h-14 xl:w-18 xl:h-18 rounded-2xl bg-brand-50 group-hover:bg-brand-500 text-brand-600 group-hover:text-white flex items-center justify-center transition-colors mb-3 shadow-inner">
                <Utensils className="w-6 h-6 xl:w-8 xl:h-8" />
              </div>
              <div>
                <h4 className="font-extrabold text-slate-800 text-sm xl:text-base group-hover:text-brand-600 transition-colors">
                  {cat.name}
                </h4>
                <p className="text-[11px] xl:text-xs text-slate-400 mt-1 line-clamp-1">{cat.description}</p>
              </div>
              <span className="mt-4 text-[11px] xl:text-xs font-bold text-brand-600 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                Explore <ChevronRight className="w-3 h-3" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Dishes (Chef's Specials) */}
      <section className="w-full max-w-[1720px] 3xl:max-w-[2100px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 xl:mb-10">
          <div>
            <span className="text-xs xl:text-sm font-extrabold text-brand-600 uppercase tracking-widest flex items-center gap-1.5">
              <Flame className="w-4 h-4 fill-current text-brand-500" />
              Signature Delicacies
            </span>
            <h2 className="text-3xl xl:text-4xl 2xl:text-5xl font-black text-slate-900 mt-1">LankaBite Crowd Favorites</h2>
          </div>
          <Link
            to="/menu"
            className="text-xs xl:text-sm font-bold text-slate-600 hover:text-brand-600 flex items-center gap-1 mt-2 md:mt-0 transition-colors"
          >
            <span>See entire menu</span>
            <ChevronRight className="w-4 h-4 xl:w-5 xl:h-5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-4 gap-6 xl:gap-8">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-80 xl:h-96 rounded-3xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-4 gap-6 xl:gap-8 2xl:gap-10">
            {popularItems.map((item) => (
              <MenuCard key={item._id} item={item} />
            ))}
          </div>
        )}
      </section>

      {/* SE Academic Context Banner */}
      <section className="w-full max-w-[1720px] 3xl:max-w-[2100px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">
        <div className="rounded-3xl xl:rounded-[2.5rem] bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 text-white p-8 sm:p-12 xl:p-16 shadow-2xl relative overflow-hidden">
          <div className="relative z-10 max-w-4xl space-y-4 xl:space-y-6">
            <span className="text-xs xl:text-sm font-bold text-amber-400 uppercase tracking-widest">
              SLIIT SE2030 Software Engineering Individual Project
            </span>
            <h3 className="text-2xl sm:text-3xl xl:text-4xl 2xl:text-5xl font-black tracking-tight text-white">
              Customer Order Placement & Real-Time Tracking Engine
            </h3>
            <p className="text-slate-300 text-sm xl:text-base 2xl:text-lg leading-relaxed">
              Developed as a single-student academic project by <strong>Sendanayaka D.C.I (IT21112164)</strong>.
              Demonstrates 3-tier client-server architecture, atomic order persistence in MongoDB, role-based access control,
              and full CRUD operational lifecycle from customer checkout to kitchen fulfillment.
            </p>
            <div className="pt-2 flex flex-wrap gap-4 xl:gap-6 text-xs xl:text-sm font-semibold text-slate-400">
              <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-emerald-400" /> JWT Role Guards</span>
              <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-amber-400" /> Real-time Tracking Stepper</span>
              <span className="flex items-center gap-1.5"><Award className="w-4 h-4 text-brand-400" /> Full Mongoose Schemas</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
