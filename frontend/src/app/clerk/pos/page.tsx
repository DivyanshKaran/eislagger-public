"use client";

import React, { useState } from "react";
import {
  ShoppingCart,
  Plus,
  Minus,
  X,
  Star,
  Flame,
  CreditCard,
  Trash2,
  ArrowRight,
  Sparkles,
} from "lucide-react";

const categories = [
  { id: "all", name: "All", icon: "🍦" },
  { id: "fruity", name: "Fruity", icon: "🍓" },
  { id: "chocolate", name: "Chocolate", icon: "🍫" },
  { id: "vanilla", name: "Vanilla", icon: "🌿" },
  { id: "nutty", name: "Nutty", icon: "🥜" },
  { id: "coffee", name: "Coffee", icon: "☕" },
];

interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
  category: string;
  icon: string;
  rating: number;
  trending: boolean;
  description: string;
}

interface CartItem extends Product {
  quantity: number;
}

const products: Product[] = [
  {
    id: 1,
    name: "Mango Tango",
    price: 150,
    stock: 12,
    category: "fruity",
    icon: "🥭",
    rating: 4.8,
    trending: true,
    description: "Tropical paradise",
  },
  {
    id: 2,
    name: "Strawberry Bliss",
    price: 140,
    stock: 8,
    category: "fruity",
    icon: "🍓",
    rating: 4.7,
    trending: false,
    description: "Fresh & sweet",
  },
  {
    id: 3,
    name: "Dark Chocolate",
    price: 180,
    stock: 5,
    category: "chocolate",
    icon: "🍫",
    rating: 4.9,
    trending: true,
    description: "Rich & intense",
  },
  {
    id: 4,
    name: "Vanilla Bean",
    price: 130,
    stock: 15,
    category: "vanilla",
    icon: "🌿",
    rating: 4.6,
    trending: false,
    description: "Classic favorite",
  },
  {
    id: 5,
    name: "Hazelnut Dream",
    price: 170,
    stock: 3,
    category: "nutty",
    icon: "🥜",
    rating: 4.5,
    trending: true,
    description: "Nutty delight",
  },
  {
    id: 6,
    name: "Espresso Shot",
    price: 160,
    stock: 10,
    category: "coffee",
    icon: "☕",
    rating: 4.4,
    trending: false,
    description: "Bold & smooth",
  },
  {
    id: 7,
    name: "Berry Mix",
    price: 165,
    stock: 18,
    category: "fruity",
    icon: "🫐",
    rating: 4.6,
    trending: true,
    description: "Mixed berries",
  },
  {
    id: 8,
    name: "Caramel Swirl",
    price: 155,
    stock: 6,
    category: "chocolate",
    icon: "🍮",
    rating: 4.7,
    trending: false,
    description: "Sweet & salty",
  },
];

export default function ClerkPOSPage() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory =
      selectedCategory === "all" || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (id: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (id: number) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart = () => setCart([]);

  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const tax = subtotal * 0.18;
  const total = subtotal + tax;
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-purple-50 dark:bg-slate-900">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-12 w-96 h-96 bg-purple-300/30 dark:bg-purple-600/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 -right-12 w-96 h-96 bg-purple-300/30 dark:bg-purple-600/10 rounded-full blur-3xl"></div>
      </div>

      {/* Header */}
      <div className="relative bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border-b border-purple-200 dark:border-purple-900 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-transparent bg-gradient-to-r from-pink-600 via-purple-600 to-violet-600 bg-clip-text">
                Point of Sale
              </h1>
              <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                Browse and add products to your cart
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="bg-purple-50 dark:bg-slate-800 rounded-xl px-5 py-3 border border-purple-200 dark:border-purple-900">
                <div className="text-xs text-gray-600 dark:text-gray-400 mb-0.5">
                  Available
                </div>
                <div className="text-2xl font-bold text-purple-600 dark:text-purple-500">
                  {products.length}
                </div>
              </div>
            </div>
          </div>

          {/* Search */}
          <div className="relative mb-4">
            <Sparkles className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-purple-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search for products..."
              className="w-full pl-12 pr-4 py-3 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white placeholder-gray-400 border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 dark:focus:ring-purple-900 transition-all"
            />
          </div>

          {/* Categories */}
          <div className="flex gap-3 overflow-x-auto pb-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium whitespace-nowrap transition-all ${
                  selectedCategory === cat.id
                    ? "bg-purple-600 text-white shadow-lg shadow-purple-500/30"
                    : "bg-gray-50 dark:bg-slate-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-slate-700 hover:border-purple-300 dark:hover:border-purple-700"
                }`}
              >
                <span className="text-xl">{cat.icon}</span>
                <span>{cat.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="relative max-w-7xl mx-auto px-6 py-8">
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <div key={product.id} className="relative group">
                {/* Glow effect */}
                <div className="absolute -inset-0.5 bg-gradient-to-r from-pink-400 via-purple-500 to-violet-500 rounded-2xl blur opacity-0 group-hover:opacity-20 transition duration-300"></div>

                <div className="relative bg-white dark:bg-slate-900 rounded-2xl border border-purple-200 dark:border-purple-900 shadow-lg overflow-hidden transition-all duration-300 hover:-translate-y-1">
                  {/* Product Image */}
                  <div className="relative h-48 bg-purple-50 dark:bg-slate-800 flex items-center justify-center">
                    <div className="text-7xl group-hover:scale-110 transition-transform duration-300">
                      {product.icon}
                    </div>

                    {/* Badges */}
                    {product.trending && (
                      <div className="absolute top-3 right-3 bg-orange-500 text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1 shadow-lg">
                        <Flame className="w-3 h-3" />
                        Hot
                      </div>
                    )}

                    <div
                      className={`absolute bottom-3 left-3 px-3 py-1.5 rounded-full text-xs font-bold shadow-md ${
                        product.stock === 0
                          ? "bg-red-500 text-white"
                          : product.stock < 5
                            ? "bg-orange-500 text-white"
                            : "bg-emerald-500 text-white"
                      }`}
                    >
                      {product.stock === 0
                        ? "Out of Stock"
                        : `${product.stock} left`}
                    </div>
                  </div>

                  {/* Product Info */}
                  <div className="p-5">
                    <div className="mb-3">
                      <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-1">
                        {product.name}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {product.description}
                      </p>
                    </div>

                    {/* Rating */}
                    <div className="flex items-center gap-1 mb-4">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                        {product.rating}
                      </span>
                    </div>

                    {/* Price & Add Button */}
                    <div className="flex items-center justify-between">
                      <div className="text-2xl font-bold text-purple-600 dark:text-purple-500">
                        ₹{product.price}
                      </div>
                      <button
                        onClick={() => addToCart(product)}
                        disabled={product.stock === 0}
                        className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white px-4 py-2.5 rounded-xl font-medium shadow-lg shadow-purple-500/25 hover:shadow-xl hover:shadow-purple-500/40 transition-all duration-300 disabled:cursor-not-allowed flex items-center gap-2"
                      >
                        <Plus className="w-4 h-4" />
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="text-8xl mb-6">🔍</div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              No products found
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              Try adjusting your search or filters
            </p>
          </div>
        )}
      </div>

      {/* Floating Cart Button */}
      {itemCount > 0 && (
        <button
          onClick={() => setIsCartOpen(true)}
          className="fixed bottom-8 right-8 bg-purple-600 hover:bg-purple-700 text-white p-5 rounded-full shadow-2xl hover:shadow-purple-500/50 transition-all z-40"
        >
          <div className="relative">
            <ShoppingCart className="w-7 h-7" />
            <div className="absolute -top-2 -right-2 w-6 h-6 bg-yellow-400 text-pink-900 rounded-full flex items-center justify-center text-xs font-bold">
              {itemCount}
            </div>
          </div>
        </button>
      )}

      {/* Cart Modal */}
      {isCartOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="relative group max-w-2xl w-full max-h-[90vh] flex flex-col">
            {/* Glow effect */}
            <div className="absolute -inset-0.5 bg-gradient-to-r from-pink-400 via-purple-500 to-violet-500 rounded-2xl blur opacity-30"></div>

            <div className="relative bg-white dark:bg-slate-900 rounded-2xl border border-purple-200 dark:border-purple-900 shadow-2xl flex flex-col max-h-[90vh]">
              {/* Modal Header */}
              <div className="flex items-center justify-between p-6 border-b border-purple-200 dark:border-purple-900">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-purple-600 rounded-xl flex items-center justify-center">
                    <ShoppingCart className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                      Your Cart
                    </h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {itemCount} {itemCount === 1 ? "item" : "items"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {cart.length > 0 && (
                    <button
                      onClick={clearCart}
                      className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors text-gray-600 dark:text-gray-400"
                      title="Clear cart"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  )}
                  <button
                    onClick={() => setIsCartOpen(false)}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors text-gray-600 dark:text-gray-400"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>

              {/* Cart Items */}
              <div className="flex-1 overflow-y-auto p-6">
                <div className="space-y-4">
                  {cart.map((item) => (
                    <div
                      key={item.id}
                      className="bg-purple-50 dark:bg-slate-800 rounded-xl p-4 border border-purple-200 dark:border-purple-900"
                    >
                      <div className="flex gap-4 mb-4">
                        <div className="w-20 h-20 bg-white dark:bg-slate-700 rounded-xl flex items-center justify-center text-4xl flex-shrink-0">
                          {item.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-lg text-gray-900 dark:text-white mb-1">
                            {item.name}
                          </h4>
                          <p className="text-sm text-gray-600 dark:text-gray-300">
                            ₹{item.price} each
                          </p>
                        </div>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 bg-white dark:bg-slate-700 rounded-lg p-1">
                          <button
                            onClick={() => updateQuantity(item.id, -1)}
                            className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-slate-600 rounded-lg transition-colors"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-12 text-center font-bold text-lg text-gray-900 dark:text-white">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, 1)}
                            className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-slate-600 rounded-lg transition-colors"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="text-2xl font-bold text-purple-600 dark:text-purple-500">
                          ₹{item.price * item.quantity}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Cart Footer */}
              <div className="p-6 border-t border-purple-200 dark:border-purple-900 bg-purple-50 dark:bg-slate-800">
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-gray-700 dark:text-gray-300">
                    <span>Subtotal</span>
                    <span className="font-semibold">₹{subtotal}</span>
                  </div>
                  <div className="flex justify-between text-gray-700 dark:text-gray-300">
                    <span>Tax (18%)</span>
                    <span className="font-semibold">₹{tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-2xl font-bold pt-3 border-t-2 border-purple-300 dark:border-purple-800">
                    <span className="text-gray-900 dark:text-white">Total</span>
                    <span className="text-purple-600 dark:text-purple-500">
                      ₹{total.toFixed(2)}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    const cartData = encodeURIComponent(JSON.stringify(cart));
                    window.location.href = `/clerk/checkout?cart=${cartData}`;
                  }}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-3 text-lg"
                >
                  <CreditCard className="w-6 h-6" />
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
