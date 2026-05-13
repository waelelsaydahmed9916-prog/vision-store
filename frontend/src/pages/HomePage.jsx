import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Heart, Star, Search } from 'lucide-react';
import { useStore } from '../store/store';

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const { addToCart } = useStore();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/products');
      const data = await response.json();
      setProducts(data.products || []);
    } catch (err) {
      console.error('Error fetching products:', err);
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <header className="bg-slate-800/80 backdrop-blur-md border-b border-purple-500/20 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
              👁️ Vision Store
            </Link>
            <div className="flex-1 mx-8">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-purple-400" />
                <input
                  type="text"
                  placeholder="ابحث عن المنتجات..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-700 border border-purple-500/30 rounded-lg focus:outline-none focus:border-purple-500 text-white placeholder-gray-400"
                />
              </div>
            </div>
            <div className="flex gap-4">
              <Link to="/cart" className="relative p-2 hover:bg-purple-500/20 rounded-lg transition">
                <ShoppingCart className="w-6 h-6 text-purple-400" />
              </Link>
              <Link to="/login" className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg hover:shadow-lg hover:shadow-purple-500/50 transition">
                تسجيل دخول
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-12">
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-12 text-white text-center">
          <h1 className="text-4xl font-bold mb-4">مرحباً بك في Vision Store</h1>
          <p className="text-xl opacity-90">أفضل تجربة تسوق إلكترونية مع منتجات عالية الجودة</p>
        </div>
      </section>

      {/* Category Filter */}
      <section className="container mx-auto px-4 py-8">
        <div className="flex gap-4 overflow-x-auto pb-4">
          {['جميع الفئات', 'الإلكترونيات', 'الملابس', 'الكتب', 'الأثاث'].map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat === 'جميع الفئات' ? 'all' : cat)}
              className={`px-6 py-2 rounded-full whitespace-nowrap transition ${
                selectedCategory === (cat === 'جميع الفئات' ? 'all' : cat)
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                  : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Products Grid */}
      <section className="container mx-auto px-4 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredProducts.map(product => (
            <div key={product._id} className="bg-slate-800/50 backdrop-blur border border-purple-500/20 rounded-lg overflow-hidden hover:border-purple-500/50 transition group">
              {/* Product Image */}
              <Link to={`/product/${product._id}`} className="relative h-48 bg-slate-700 overflow-hidden">
                <img
                  src={product.image || 'https://via.placeholder.com/200'}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
                />
                <div className="absolute top-2 right-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                  خصم {Math.random() * 40 + 10 | 0}%
                </div>
              </Link>

              {/* Product Info */}
              <div className="p-4">
                <Link to={`/product/${product._id}`} className="text-white font-semibold hover:text-purple-400 transition">
                  {product.name}
                </Link>

                {/* Rating */}
                <div className="flex items-center gap-2 my-2">
                  <div className="flex gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${i < (product.rating || 4) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-600'}`}
                      />
                    ))}
                  </div>
                  <span className="text-gray-400 text-sm">({product.reviews || 0})</span>
                </div>

                {/* Price */}
                <div className="flex items-center justify-between mb-4">
                  <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
                    ${product.price}
                  </span>
                  <span className="text-gray-400 line-through text-sm">
                    ${(product.price * 1.25).toFixed(2)}
                  </span>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => addToCart(product)}
                    className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white py-2 rounded-lg hover:shadow-lg hover:shadow-purple-500/50 transition flex items-center justify-center gap-2"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    أضف للسلة
                  </button>
                  <button className="p-2 bg-slate-700 text-pink-400 rounded-lg hover:bg-slate-600 transition">
                    <Heart className="w-5 h-5" />
                  </button>
                </div>

                {/* Stock Status */}
                <div className="mt-3 text-sm">
                  {product.stock > 10 ? (
                    <span className="text-green-400">متوفر بوفرة</span>
                  ) : product.stock > 0 ? (
                    <span className="text-yellow-400">باقي {product.stock} فقط</span>
                  ) : (
                    <span className="text-red-400">غير متوفر</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-400 text-lg">لا توجد منتجات متوفرة حالياً</p>
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="bg-slate-800 border-t border-purple-500/20 py-8">
        <div className="container mx-auto px-4 grid md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-white font-bold mb-4">عن المتجر</h3>
            <p className="text-gray-400 text-sm">Vision Store - متجرك الإلكتروني الموثوق للتسوق عبر الإنترنت</p>
          </div>
          <div>
            <h3 className="text-white font-bold mb-4">الفئات</h3>
            <ul className="text-gray-400 text-sm space-y-2">
              <li><a href="#" className="hover:text-purple-400">الإلكترونيات</a></li>
              <li><a href="#" className="hover:text-purple-400">الملابس</a></li>
              <li><a href="#" className="hover:text-purple-400">الكتب</a></li>
            </ul>
          </div>
          <div>
            <h3 className="text-white font-bold mb-4">الدعم</h3>
            <ul className="text-gray-400 text-sm space-y-2">
              <li><a href="#" className="hover:text-purple-400">الأسئلة الشائعة</a></li>
              <li><a href="#" className="hover:text-purple-400">الاتصال بنا</a></li>
              <li><a href="#" className="hover:text-purple-400">الشروط والأحكام</a></li>
            </ul>
          </div>
          <div>
            <h3 className="text-white font-bold mb-4">تواصل معنا</h3>
            <ul className="text-gray-400 text-sm space-y-2">
              <li>📧 support@visionstore.com</li>
              <li>📱 +1 (555) 123-4567</li>
              <li>📍 مصر، القاهرة</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-purple-500/20 mt-8 pt-8 text-center text-gray-400">
          <p>&copy; 2026 Vision Store. جميع الحقوق محفوظة.</p>
        </div>
      </footer>
    </div>
  );
}
