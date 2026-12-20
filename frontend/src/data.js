export const categories = [
  { name: 'Electronics', icon: '▣', color: 'bg-blue-50 text-blue-700' },
  { name: 'Fashion', icon: '◇', color: 'bg-pink-50 text-pink-700' },
  { name: 'Home & Furniture', icon: '⌂', color: 'bg-amber-50 text-amber-700' },
  { name: 'Vehicles', icon: '↗', color: 'bg-slate-100 text-slate-700' },
  { name: 'Property', icon: '⌂', color: 'bg-emerald-50 text-emerald-700' },
  { name: 'Agriculture', icon: '❋', color: 'bg-lime-50 text-lime-700' },
  { name: 'Beauty', icon: '✳', color: 'bg-purple-50 text-purple-700' },
  { name: 'Sports', icon: '◎', color: 'bg-orange-50 text-orange-700' },
  { name: 'Books', icon: '▤', color: 'bg-indigo-50 text-indigo-700' },
  { name: 'Services', icon: '✦', color: 'bg-teal-50 text-teal-700' },
]

export const demoListings = [
  { id: 1, title: 'Samsung Galaxy A55 5G · 128GB', category: 'Electronics', price: 42999, oldPrice: 49999, location: 'Nairobi, Kenya', seller: 'Phone Place KE', rating: 4.8, badge: 'Top seller', image: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?auto=format&fit=crop&w=800&q=85', listing_type: 'product' },
  { id: 2, title: 'Nike Air Max Everyday Sneakers', category: 'Fashion', price: 6499, oldPrice: 8500, location: 'Nairobi, Kenya', seller: 'Soko Styles', rating: 4.7, badge: 'Popular', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=85', listing_type: 'product' },
  { id: 3, title: 'Modern 5-seater sofa set', category: 'Home & Furniture', price: 48900, oldPrice: 56000, location: 'Mombasa, Kenya', seller: 'Nyumbani Furnishers', rating: 4.6, badge: 'Delivery available', image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=85', listing_type: 'product' },
  { id: 4, title: 'Toyota Fielder · 2018 · Automatic', category: 'Vehicles', price: 1450000, location: 'Kiambu, Kenya', seller: 'Maua Motors', rating: 4.9, badge: 'Verified seller', image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=800&q=85', listing_type: 'classified' },
  { id: 5, title: '2 bedroom apartment near Kilimani', category: 'Property', price: 65000, location: 'Kilimani, Nairobi', seller: 'Imara Properties', rating: 4.8, badge: 'For rent · monthly', image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=85', listing_type: 'classified' },
  { id: 6, title: 'Fresh avocados · 90kg crate', category: 'Agriculture', price: 4200, location: 'Murang’a, Kenya', seller: 'Green Acres Farm', rating: 4.7, badge: 'Farm direct', image: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=800&q=85', listing_type: 'classified' },
  { id: 7, title: 'Glow essentials skincare bundle', category: 'Beauty', price: 2850, oldPrice: 3500, location: 'Nairobi, Kenya', seller: 'Nia Beauty', rating: 4.6, badge: 'Bestseller', image: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=800&q=85', listing_type: 'product' },
  { id: 8, title: 'Professional home cleaning', category: 'Services', price: 2500, location: 'Nairobi, Kenya', seller: 'Safisha Pro', rating: 4.9, badge: 'Book a service', image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=800&q=85', listing_type: 'service' },
  { id: 9, title: 'Adjustable dumbbell set · 20kg', category: 'Sports', price: 7800, oldPrice: 9200, location: 'Nakuru, Kenya', seller: 'Active Kenya', rating: 4.5, badge: 'Delivery available', image: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=800&q=85', listing_type: 'product' },
  { id: 10, title: 'KCSE revision study bundle', category: 'Books', price: 1800, location: 'Kisumu, Kenya', seller: 'Elimu Books', rating: 4.8, badge: 'School essentials', image: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=800&q=85', listing_type: 'product' },
  { id: 11, title: 'John Deere 5050D tractor · 2019', category: 'Agriculture', price: 2850000, location: 'Nakuru, Kenya', seller: 'AgriMach East Africa', rating: 4.7, badge: 'Verified seller', image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=85', listing_type: 'classified' },
  { id: 12, title: '3 bedroom family home on ¼ acre', category: 'Property', price: 12500000, location: 'Ruiru, Kiambu', seller: 'Haven Homes Kenya', rating: 4.9, badge: 'For sale', image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=85', listing_type: 'classified' },
]

export const formatKES = (amount) => `KSh ${new Intl.NumberFormat('en-KE', { maximumFractionDigits: 0 }).format(amount)}`
