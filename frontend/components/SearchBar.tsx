'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function SearchBar() {
  const [searchQuery, setSearchQuery] = useState('')
  const router = useRouter()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/properties?search=${encodeURIComponent(searchQuery)}`)
    }
  }

  return (
    <form onSubmit={handleSearch} className="w-full">
      <div className="relative flex items-center bg-white rounded-lg shadow-lg border-2 border-gray-200 focus-within:border-primary transition-colors">
        <input
          type="text"
          id="property-search"
          name="property-search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Buscar por dirección, barrio, ciudad o código postal"
          className="flex-1 px-6 py-4 text-gray-900 placeholder-gray-500 bg-transparent border-none outline-none text-lg"
        />
        <button
          type="submit"
          className="bg-primary text-black px-8 py-4 rounded-r-lg hover:bg-primary/90 transition-colors font-medium flex items-center space-x-2"
          aria-label="Buscar propiedades"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <span className="hidden sm:inline">Buscar</span>
        </button>
      </div>
    </form>
  )
}

