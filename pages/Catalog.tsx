
import React, { useState } from 'react';
import { Product, CMSContent } from '../types';
import ProductCard from '../components/ProductCard';

interface CatalogProps {
  products: Product[];
  cms: CMSContent;
}

const Catalog: React.FC<CatalogProps> = ({ products, cms }) => {
  const [filter, setFilter] = useState<'All' | 'Apparel' | 'Home' | 'Accessories'>('All');

  const filteredProducts = filter === 'All'
    ? products
    : products.filter(p => p.category === filter);

  const categories: ('All' | 'Apparel' | 'Home' | 'Accessories')[] = ['All', 'Apparel', 'Home', 'Accessories'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-12">
        <h1 className="text-4xl font-extrabold text-gray-900 mb-4 tracking-tight">Product Catalog</h1>
        <p className="text-lg text-gray-500">Select a premium product to customize with your AI designs.</p>
      </div>

      <div className="flex flex-wrap gap-2 mb-10">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-6 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 ${
              filter === cat
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-indigo-400 hover:text-indigo-600'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {filteredProducts.map((product) => (
          <ProductCard key={product.id} product={product} cms={cms} />
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-20">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <i className="fas fa-search text-gray-400 text-2xl"></i>
          </div>
          <h3 className="text-xl font-bold mb-2">No products found</h3>
          <p className="text-gray-500">Try changing your filter settings.</p>
        </div>
      )}
    </div>
  );
};

export default Catalog;
