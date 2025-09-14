import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowDownLeft, RefreshCw, Plus, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../api.js'; // wrapper

const Dashboard = () => {
  const { user } = useAuth();
  const [showBalance, setShowBalance] = useState(true);
  const [tokens, setTokens] = useState([]);
  const [totalValue, setTotalValue] = useState('$0.00');
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
  const fetchWallet = async () => {
    try {
      const response = await api.get('/wallet/balance');
      const tokens = response.tokens || [];

      // Fetch live USD prices for all tokens
      const ids = tokens.map(t => t.name.toLowerCase()).join(',');
      const priceResp = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd`);
      const prices = await priceResp.json();

      // Calculate USD value for each token
      const tokensWithValue = tokens.map(t => {
  // Treat stablecoins as $1
  const stablecoins = ['usdt', 'usdc', 'busd'];
  let price = 0;

  if (stablecoins.includes(t.symbol.toLowerCase())) {
    price = 1; // USD value for stablecoins
  } else {
    price = prices[t.name.toLowerCase()]?.usd || 0;
  }

  return { ...t, value: `$${(parseFloat(t.balance) * price).toFixed(2)}` };
      });

      // Calculate total
      const total = tokensWithValue.reduce((sum, t) => sum + parseFloat(t.value.replace('$','')), 0);

      setTokens(tokensWithValue);
      setTotalValue(`$${total.toFixed(2)}`);
    } catch (err) {
      console.error('Failed to fetch wallet or prices', err);
    }
  };

    const fetchTransactions = async () => {
      try {
        const response = await api.get('/wallet/transactions');
        setTransactions(response.transactions || []);
      } catch (error) {
        console.error('Failed to fetch transactions:', error);
      }
    };

    fetchWallet();
    fetchTransactions();
  }, []);

  const quickActions = [
    { name: 'Swap', href: '/swap', icon: RefreshCw, color: 'bg-blue-500 hover:bg-blue-600' },
    { name: 'Send', href: '/send', icon: ArrowUpRight, color: 'bg-red-500 hover:bg-red-600' },
    { name: 'Fund', href: '/fund', icon: Plus, color: 'bg-green-500 hover:bg-green-600' },
    { name: 'Sell', href: '/sell', icon: ArrowDownLeft, color: 'bg-orange-500 hover:bg-orange-600' },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center lg:text-left">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-gray-600 mt-1">Manage your crypto portfolio</p>
      </div>

      {/* Portfolio Overview */}
      <div className="bg-white rounded-2xl shadow-lg p-6 lg:p-8 border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Portfolio Value</h2>
          <button
            onClick={() => setShowBalance(!showBalance)}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            {showBalance ? (
              <Eye className="h-5 w-5 text-gray-600" />
            ) : (
              <EyeOff className="h-5 w-5 text-gray-600" />
            )}
          </button>
        </div>

        <div className="text-center lg:text-left">
          <p className="text-4xl font-bold text-gray-900 mb-2">
            {showBalance ? totalValue : '****'}
          </p>
          <p className="text-green-600 font-medium">+$0.00 (+0.00%) today</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl shadow-lg p-6 lg:p-8 border border-gray-100">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.name}
                to={action.href}
                className={`${action.color} text-white rounded-xl p-4 flex flex-col items-center space-y-2 transition-colors hover:scale-105 transform`}
              >
                <Icon className="h-6 w-6" />
                <span className="font-medium">{action.name}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Token List */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="p-6 lg:p-8 border-b border-gray-100">
          <h2 className="text-xl font-semibold text-gray-900">Your Tokens</h2>
        </div>
        <div className="divide-y divide-gray-100">
          {tokens.map((token) => (
            <div
              key={token.id}
              className="p-6 lg:p-8 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold text-lg">
                    {token.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{token.name}</h3>
                    <p className="text-gray-600 text-sm">{token.symbol}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">
                    {showBalance ? token.balance : '****'} {token.symbol}
                  </p>
                  <p className="text-gray-600 text-sm">
                    {showBalance ? token.value : '****'}
                  </p>
                  <p
                    className={`text-sm font-medium ${
                      token.change24h >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    {token.change24h >= 0 ? '+' : ''}
                    {token.change24h}%
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="p-6 lg:p-8 border-b border-gray-100 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-900">Recent Transactions</h2>
          <Link to="/transactions" className="text-blue-600 hover:underline text-sm font-medium">
            View all
          </Link>
        </div>
        <div className="divide-y divide-gray-100">
          {transactions.length > 0 ? (
            transactions.slice(0, 5).map((tx) => (
              <div
                key={tx._id}
                className="p-6 lg:p-8 hover:bg-gray-50 transition-colors flex items-center justify-between"
              >
                <div>
                  <p className="font-medium text-gray-900">
                    {tx.type.charAt(0).toUpperCase() + tx.type.slice(1)} {tx.amount} {tx.fromToken}
                  </p>
                  <p className="text-sm text-gray-600">{new Date(tx.timestamp).toLocaleString()}</p>
                </div>
                <div
                  className={`font-semibold ${
                    tx.type === 'send' || tx.type === 'sell'
                      ? 'text-red-600'
                      : 'text-green-600'
                  }`}
                >
                  {tx.type === 'send' || tx.type === 'sell' ? '-' : '+'}${tx.usdValue}
                </div>
              </div>
            )).reverse()
          ) : (
            <p className="p-6 text-gray-500 text-center">No transactions found</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
