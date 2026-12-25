'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

interface SearchSuggestion {
  type: 'product' | 'post';
  title: string;
  subtitle: string;
  image: string;
  url: string;
}

interface SearchBarProps {
  placeholder?: string;
  showSuggestions?: boolean;
}

export default function SearchBar({
  placeholder = 'Busca productos, artículos o temas...',
  showSuggestions = true
}: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // Sugerencias reales: productos y artículos publicados que coinciden.
  // Antes dependían de OpenAI o de un localStorage que nada escribía.
  useEffect(() => {
    if (!showSuggestions || query.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    const fetchSuggestions = async () => {
      setIsSearching(true);
      try {
        const res = await fetch(
          `/api/search/suggest?search=${encodeURIComponent(query.trim())}`
        );
        const data = await res.json();
        setSuggestions(data.suggestions || []);
      } catch (error) {
        console.error('Error cargando sugerencias:', error);
        setSuggestions([]);
      } finally {
        setIsSearching(false);
      }
    };

    const timeoutId = setTimeout(fetchSuggestions, 300);
    return () => clearTimeout(timeoutId);
  }, [query, showSuggestions]);

  const handleSearch = (searchTerm: string) => {
    if (!searchTerm.trim()) return;

    // Parámetro único `search`: es el mismo que usan /products y /search.
    const searchParams = new URLSearchParams({ search: searchTerm.trim() });
    router.push(`/search?${searchParams.toString()}`);
    setShowDropdown(false);
    setQuery('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch(query);
    }
  };

  return (
    <div className="relative w-full max-w-2xl mx-auto">
      <div className="relative">
        {/* Input principal */}
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setShowDropdown(true)}
          onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full px-6 py-4 pl-12 text-lg rounded-full border-2 border-gray-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 outline-none transition-all duration-300 shadow-lg"
        />

        {/* Icono de búsqueda */}
        <div className="absolute left-4 top-1/2 -translate-y-1/2">
          {isSearching ? (
            <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          ) : (
            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.354-4.354M11 19a8 8 0 100-16 8 8 0 000 16z" />
            </svg>
          )}
        </div>

        {/* Botón de búsqueda */}
        <button
          onClick={() => handleSearch(query)}
          className="absolute right-2 top-1/2 -translate-y-1/2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-full font-medium transition-colors"
        >
          Buscar
        </button>
      </div>

      {/* Dropdown de sugerencias */}
      {showDropdown && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 bg-white rounded-lg shadow-xl border border-gray-200 mt-2 z-50">
          <div className="p-2">
            {suggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => router.push(suggestion.url)}
                className="w-full px-4 py-3 text-left hover:bg-gray-50 rounded-lg transition-colors border-b border-gray-100 last:border-b-0"
              >
                <span className="text-sm font-medium text-gray-900">{suggestion.title}</span>
                <span className="text-xs text-gray-400 block">{suggestion.subtitle}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
