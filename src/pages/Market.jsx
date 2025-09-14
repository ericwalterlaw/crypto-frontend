import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Search } from 'lucide-react';

const Market = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch real market data from CoinGecko
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(
          'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=25&page=1&sparkline=false&price_change_percentage=24h'
        );
        const data = await res.json();
        setTokens(data);
      } catch (err) {
        console.error('Error fetching market data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredTokens = tokens.filter(
    (token) =>
      token.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      token.symbol.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center lg:text-left">
        <h1 className="text-3xl font-bold text-gray-900">Market</h1>
        <p className="text-gray-600 mt-1">Track cryptocurrency prices and market data</p>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
        <div className="relative">
          <Search className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search cryptocurrencies..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Loading state */}
      {loading ? (
        <p className="text-center text-gray-500">Loading market data...</p>
      ) : (
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-xl font-semibold text-gray-900">Top Cryptocurrencies</h2>
          </div>

          {/* Table Header - Desktop */}
          <div className="hidden lg:grid grid-cols-12 gap-4 p-6 bg-gray-50 border-b border-gray-100 text-sm font-medium text-gray-600">
            <div className="col-span-4">Name</div>
            <div className="col-span-2 text-right">Price</div>
            <div className="col-span-2 text-right">24h Change</div>
            <div className="col-span-2 text-right">Volume</div>
            <div className="col-span-2 text-right">Market Cap</div>
          </div>

          {/* Token list */}
          <div className="divide-y divide-gray-100">
            {filteredTokens.map((token, index) => (
              <div key={token.id} className="p-6 hover:bg-gray-50 transition-colors">
                {/* Mobile layout */}
                <div className="lg:hidden space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <span className="text-gray-400 text-sm w-6">#{index + 1}</span>
                      <img src={token.image} alt={token.symbol} className="h-10 w-10 rounded-full" />
                      <div>
                        <h3 className="font-semibold text-gray-900">{token.name}</h3>
                        <p className="text-gray-600 text-sm">{token.symbol.toUpperCase()}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">${token.current_price.toLocaleString()}</p>
                      <div
                        className={`flex items-center justify-end ${
                          token.price_change_percentage_24h >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}
                      >
                        {token.price_change_percentage_24h >= 0 ? (
                          <TrendingUp className="h-4 w-4 mr-1" />
                        ) : (
                          <TrendingDown className="h-4 w-4 mr-1" />
                        )}
                        <span className="font-medium">
                          {token.price_change_percentage_24h?.toFixed(2)}%
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Volume</p>
                      <p className="font-medium text-gray-900">${token.total_volume.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Market Cap</p>
                      <p className="font-medium text-gray-900">${token.market_cap.toLocaleString()}</p>
                    </div>
                  </div>
                </div>

                {/* Desktop layout */}
                <div className="hidden lg:grid grid-cols-12 gap-4 items-center">
                  <div className="col-span-4 flex items-center space-x-3">
                    <span className="text-gray-400 text-sm w-6">#{index + 1}</span>
                    <img src={token.image} alt={token.symbol} className="h-10 w-10 rounded-full" />
                    <div>
                      <h3 className="font-semibold text-gray-900">{token.name}</h3>
                      <p className="text-gray-600 text-sm">{token.symbol.toUpperCase()}</p>
                    </div>
                  </div>
                  <div className="col-span-2 text-right">
                    <p className="font-semibold text-gray-900">${token.current_price.toLocaleString()}</p>
                  </div>
                  <div className="col-span-2 text-right">
                    <div
                      className={`flex items-center justify-end ${
                        token.price_change_percentage_24h >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      {token.price_change_percentage_24h >= 0 ? (
                        <TrendingUp className="h-4 w-4 mr-1" />
                      ) : (
                        <TrendingDown className="h-4 w-4 mr-1" />
                      )}
                      <span className="font-medium">
                        {token.price_change_percentage_24h?.toFixed(2)}%
                      </span>
                    </div>
                  </div>
                  <div className="col-span-2 text-right">
                    <p className="font-medium text-gray-900">${token.total_volume.toLocaleString()}</p>
                  </div>
                  <div className="col-span-2 text-right">
                    <p className="font-medium text-gray-900">${token.market_cap.toLocaleString()}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Market;
