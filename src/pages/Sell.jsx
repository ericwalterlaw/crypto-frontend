import React, { useState, useEffect } from 'react';
import { TrendingDown, Info } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../api';

// Map your symbols to CoinGecko IDs
const TOKEN_MAP = {
  BTC: 'bitcoin',
  ETH: 'ethereum',
  USDT: 'tether',
  ADA: 'cardano',
};

const Sell = () => {
  const [tokens, setTokens] = useState([]);
  const [selectedToken, setSelectedToken] = useState(null);
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('bank');
  const [loading, setLoading] = useState(true);
  const [prices, setPrices] = useState({});

  const paymentMethods = [
    { id: 'bank', name: 'Bank Transfer', fee: '0.5%', time: '1-3 business days' },
    { id: 'paypal', name: 'PayPal', fee: '3.5%', time: '1-3 business days' },
    { id: 'card', name: 'Debit Card', fee: '2.9%', time: '1-3 business days' },
  ];

  // Fetch tokens from backend
  useEffect(() => {
    const fetchTokens = async () => {
      try {
        const res = await api.get('/wallet/tokens');
        console.log(res)
        const data = res || [];
        setTokens(data);
        if (data.length > 0) {
          setSelectedToken(data[0].symbol);
        }
      } catch (error) {
        console.error('Error fetching tokens:', error);
        toast.error('Failed to load tokens');
      } finally {
        setLoading(false);
      }
    };
    fetchTokens();
  }, []);

  // Fetch real-time USD prices from CoinGecko
  useEffect(() => {
    if (tokens.length === 0) return;

   const fetchPrices = async () => {
  try {
    const data = await api.get("/prices"); // ✅ backend handles CoinGecko + caching
    setPrices(data.prices); // backend returns { prices, lastUpdated }
  } catch (err) {
    console.error("Error fetching prices:", err);
  }
};

    fetchPrices();
    const interval = setInterval(fetchPrices, 30000); // refresh every 30s
    return () => clearInterval(interval);
  }, [tokens]);

  const selectedTokenData = tokens.find((token) => token.symbol === selectedToken);
  const selectedPaymentData = paymentMethods.find((method) => method.id === paymentMethod);

  // Calculate USD value of entered amount in real time
  const calculateUsdValue = () => {
    if (!amount || !selectedTokenData) return 0;
    const coingeckoId = TOKEN_MAP[selectedTokenData.symbol];
    const price = prices[coingeckoId]?.usd || 0;
    return (parseFloat(amount) * price).toFixed(2);
  };

  const calculateFee = () => {
    const usdValue = parseFloat(calculateUsdValue());
    return (
      usdValue *
      (parseFloat(selectedPaymentData?.fee.replace('%', '') || '0') / 100)
    ).toFixed(2);
  };

  const calculateNetAmount = () => {
    const usdValue = parseFloat(calculateUsdValue());
    const fee = parseFloat(calculateFee());
    return (usdValue - fee).toFixed(2);
  };

  const handleSell = async () => {
    if (!amount) {
      toast.error('Please enter an amount to sell');
      return;
    }

    if (parseFloat(amount) <= 0) {
      toast.error('Amount must be greater than 0');
      return;
    }

    if (parseFloat(amount) > parseFloat(selectedTokenData?.balance || '0')) {
      toast.error('Insufficient balance');
      return;
    }

    try {
      await api.post('/wallet/sell', {
        tokenSymbol: selectedToken,
        amount: parseFloat(amount),
        paymentMethod,
      });

      toast.success('Sell order placed successfully!');
      setAmount('');
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Failed to place sell order');
    }
  };

  const handleMaxAmount = () => {
    if (selectedTokenData) {
      setAmount(parseFloat(selectedTokenData.balance).toString());
    }
  };

  if (loading) {
    return <p className="text-center text-gray-500">Loading tokens...</p>;
  }

  return (
    <div className="max-w-md mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Sell</h1>
        <p className="text-gray-600 mt-1">Convert crypto to cash</p>
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
        {/* Token Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Select Token to Sell
          </label>
          <div className="space-y-2">
            {tokens.map((token) => {
              const coingeckoId = TOKEN_MAP[token.symbol];
              const price = prices[coingeckoId]?.usd || 0;
              const balanceUsd = (parseFloat(token.balance) * price).toFixed(2);

              return (
                <button
                  key={token.symbol}
                  onClick={() => setSelectedToken(token.symbol)}
                  className={`w-full p-3 rounded-lg border-2 transition-colors ${
                    selectedToken === token.symbol
                      ? 'border-red-500 bg-red-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold">
                        {token.icon}
                      </div>
                      <div className="text-left">
                        <p className="font-semibold text-gray-900">{token.name}</p>
                        <p className="text-sm text-gray-600">
                          {token.symbol} — ${price.toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">{token.balance}</p>
                      <p className="text-sm text-gray-600">≈ ${balanceUsd}</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Amount to Sell */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <label className="block text-sm font-medium text-gray-700">Amount to Sell</label>
            <button
              onClick={handleMaxAmount}
              className="text-sm text-red-600 hover:text-red-700 font-medium"
            >
              MAX
            </button>
          </div>
          <div className="relative">
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.0"
              className="w-full px-4 py-3 text-lg border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
            <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
              <span className="text-gray-600 font-medium">{selectedToken}</span>
            </div>
          </div>
          <div className="mt-2 flex justify-between text-sm">
            <span className="text-gray-600">
              Balance: {selectedTokenData?.balance} {selectedToken}
            </span>
            <span className="text-gray-600">
              ~$
              {(
                parseFloat(selectedTokenData?.balance || 0) *
                (prices[TOKEN_MAP[selectedTokenData?.symbol]]?.usd || 0)
              ).toFixed(2)}
            </span>
          </div>
        </div>

        {/* Payment Method */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Payment Method
          </label>
          <div className="space-y-2">
            {paymentMethods.map((method) => (
              <button
                key={method.id}
                onClick={() => setPaymentMethod(method.id)}
                className={`w-full p-3 rounded-lg border-2 transition-colors ${
                  paymentMethod === method.id
                    ? 'border-green-500 bg-green-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="text-left">
                    <p className="font-medium text-gray-900">{method.name}</p>
                    <p className="text-sm text-gray-600">Fee: {method.fee}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">{method.time}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Transaction Summary */}
        <div className="mb-6 space-y-3 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-medium text-gray-900">Transaction Summary</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Selling</span>
              <span className="text-gray-900">
                {amount || '0'} {selectedToken}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Market Price</span>
              <span className="text-gray-900">
                $
                {prices[TOKEN_MAP[selectedTokenData?.symbol]]?.usd?.toLocaleString() ||
                  '0.00'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">
                Processing Fee ({selectedPaymentData?.fee})
              </span>
              <span className="text-gray-900">-${calculateFee()}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-gray-200">
              <span className="text-gray-900 font-medium">You'll Receive</span>
              <span className="text-gray-900 font-bold">${calculateNetAmount()}</span>
            </div>
          </div>
        </div>

        {/* Sell Button */}
        <button
          onClick={handleSell}
          disabled={
            !amount ||
            parseFloat(amount) <= 0 ||
            parseFloat(amount) > parseFloat(selectedTokenData?.balance || '0')
          }
          className="w-full bg-red-600 text-white py-3 px-4 rounded-xl font-medium hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
        >
          <TrendingDown className="h-5 w-5" />
          <span>Sell {selectedToken}</span>
        </button>

        {/* Info */}
        <div className="mt-4 flex items-start space-x-2 p-3 bg-blue-50 rounded-lg">
          <Info className="h-4 w-4 text-blue-600 mt-0.5" />
          <p className="text-sm text-blue-800">
            Sell orders are processed at market rates. Final amount may vary based
            on market conditions.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Sell;
