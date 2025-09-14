import React, { useState, useEffect } from 'react';
import { ArrowUpDown, Settings, Info } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../api';

const Swap = () => {
  const [fromToken, setFromToken] = useState('BTC');
  const [toToken, setToToken] = useState('ETH');
  const [fromAmount, setFromAmount] = useState('');
  const [toAmount, setToAmount] = useState('');
  const [slippage, setSlippage] = useState('0.5');
  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(false);
  const [exchangeRate, setExchangeRate] = useState(null);

  // ✅ Fetch available tokens (user balances)
useEffect(() => {
  const fetchTokens = async () => {
    try {
      const data = await api.get('/wallet/tokens');

      // if backend returns an array
      if (Array.isArray(data)) {
        setTokens(data);
      } else if (data.tokens && Array.isArray(data.tokens)) {
        // if backend wraps it in { tokens: [...] }
        setTokens(data.tokens);
      } else {
        setTokens([]);
      }
    } catch (error) {
      console.error('Failed to fetch tokens:', error);
      toast.error('Could not load tokens');
      setTokens([]);
    }
  };
  fetchTokens();
}, []);

  // ✅ Fetch live rate & update toAmount whenever tokens or amount changes
  useEffect(() => {
    const fetchQuote = async () => {
      if (!fromToken || !toToken || !fromAmount) {
        setExchangeRate(null);
        setToAmount('');
        return;
      }
      try {
        const data = await api.get(`/swap/quote?from=${fromToken}&to=${toToken}&amount=${fromAmount}`);
        setExchangeRate(data.rate || null);
        setToAmount(data.toAmount || '');
      } catch (error) {
        console.error('Failed to fetch quote:', error);
        toast.error('Could not fetch swap quote');
        setExchangeRate(null);
        setToAmount('');
      }
    };
    fetchQuote();
  }, [fromToken, toToken, fromAmount]);

  const handleSwapTokens = () => {
    setFromToken(toToken);
    setToToken(fromToken);
    setFromAmount(toAmount);
    setToAmount(fromAmount);
  };

  const handleFromAmountChange = (value) => {
    setFromAmount(value);
  };

  const handleSwap = async () => {
    if (!fromAmount || !toAmount) {
      toast.error('Please enter amounts to swap');
      return;
    }

    setLoading(true);
    try {
      const data = await api.post('/swap/execute', {
        fromToken,
        toToken,
        fromAmount,
        toAmount,
        slippage,
      });
      toast.success(`Swap successful! Tx: ${data.txId || 'N/A'}`);
      setFromAmount('');
      setToAmount('');
      // Refresh balances
      const updated = await api.get('/wallet/tokens');
      setTokens(updated.tokens || []);
    } catch (error) {
      console.error('Swap failed:', error);
      toast.error(error.message || 'Swap failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Swap</h1>
        <p className="text-gray-600 mt-1">Exchange your cryptocurrencies</p>
      </div>

      {/* Swap Card */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
        {/* Settings */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Swap Tokens</h2>
          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <Settings className="h-5 w-5 text-gray-600" />
          </button>
        </div>

        {/* From Token */}
        <div className="space-y-4">
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm text-gray-600">From</label>
              <span className="text-sm text-gray-600">
                Balance: {tokens.find((t) => t.symbol === fromToken)?.balance || 0} {fromToken}
              </span>
            </div>
            <div className="flex items-center space-x-3">
              <select
                value={fromToken}
                onChange={(e) => setFromToken(e.target.value)}
                className="bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {tokens.map((token) => (
                  <option key={token.symbol} value={token.symbol}>
                    {token.symbol}
                  </option>
                ))}
              </select>
              <input
                type="number"
                value={fromAmount}
                onChange={(e) => handleFromAmountChange(e.target.value)}
                placeholder="0.0"
                className="flex-1 bg-transparent text-right text-xl font-semibold text-gray-900 focus:outline-none"
              />
            </div>
          </div>

          {/* Swap Button */}
          <div className="flex justify-center">
            <button
              onClick={handleSwapTokens}
              className="p-2 bg-blue-50 hover:bg-blue-100 rounded-full transition-colors"
            >
              <ArrowUpDown className="h-5 w-5 text-blue-600" />
            </button>
          </div>

          {/* To Token */}
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm text-gray-600">To</label>
              <span className="text-sm text-gray-600">
                Balance: {tokens.find((t) => t.symbol === toToken)?.balance || 0} {toToken}
              </span>
            </div>
            <div className="flex items-center space-x-3">
              <select
                value={toToken}
                onChange={(e) => setToToken(e.target.value)}
                className="bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {tokens.map((token) => (
                  <option key={token.symbol} value={token.symbol}>
                    {token.symbol}
                  </option>
                ))}
              </select>
              <input
                type="number"
                value={toAmount}
                readOnly
                placeholder="0.0"
                className="flex-1 bg-transparent text-right text-xl font-semibold text-gray-900 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Swap Details */}
        <div className="mt-6 space-y-3">
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-600">Exchange Rate</span>
            <span className="text-gray-900">
              {exchangeRate ? `1 ${fromToken} = ${exchangeRate} ${toToken}` : '--'}
            </span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-600">Slippage Tolerance</span>
            <span className="text-gray-900">{slippage}%</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-600">Network Fee</span>
            <span className="text-gray-900">~$2.45</span>
          </div>
        </div>

        {/* Swap Button */}
        <button
          onClick={handleSwap}
          disabled={loading || !fromAmount || !toAmount}
          className="w-full mt-6 bg-blue-600 text-white py-3 px-4 rounded-xl font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Swapping...' : !fromAmount || !toAmount ? 'Enter Amount' : 'Swap Tokens'}
        </button>

        {/* Info */}
        <div className="mt-4 flex items-start space-x-2 p-3 bg-blue-50 rounded-lg">
          <Info className="h-4 w-4 text-blue-600 mt-0.5" />
          <p className="text-sm text-blue-800">
            Swaps are executed at the current market rate. Prices may change during transaction
            processing.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Swap;
