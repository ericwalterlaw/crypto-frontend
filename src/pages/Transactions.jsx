import React, { useEffect, useState } from 'react';
import { api } from '../api.js'; // wrapper
import { ArrowUpRight, ArrowDownLeft, RefreshCw, Plus } from 'lucide-react';

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const response = await api.get('/wallet/transactions');
        setTransactions(response.transactions || []);
      } catch (error) {
        console.error('Failed to fetch transactions:', error);
      }
    };
    fetchTransactions();
  }, []);

  const typeConfig = {
    fund: { color: 'text-green-600', icon: Plus, label: 'Funded' },
    send: { color: 'text-red-600', icon: ArrowUpRight, label: 'Sent' },
    sell: { color: 'text-orange-600', icon: ArrowDownLeft, label: 'Sold' },
    swap: { color: 'text-blue-600', icon: RefreshCw, label: 'Swapped' },
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">All Transactions</h1>
        <p className="text-gray-600 mt-1">Wallet activity</p>
      </div>

      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="divide-y divide-gray-100">
          {transactions.length > 0 ? (
            transactions.map((tx) => {
              const config = typeConfig[tx.type] || {};
              const Icon = config.icon || RefreshCw;

              return (
                <div
                  key={tx._id}
                  className="p-6 lg:p-8 hover:bg-gray-50 transition-colors flex items-center justify-between"
                >
                  <div className="flex items-center space-x-4">
                    <div
                      className={`h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center`}
                    >
                      <Icon className={`h-6 w-6 ${config.color}`} />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {config.label || tx.type} {tx.amount} {tx.fromToken}
                      </p>
                      <p className="text-sm text-gray-600">
                        {new Date(tx.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className={`font-semibold ${config.color}`}>
                    {tx.type === 'send' || tx.type === 'sell' ? '-' : '+'}${tx.usdValue}
                  </div>
                </div>
              );
            }).reverse()
          ) : (
            <p className="p-6 text-gray-500 text-center">No transactions found</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Transactions;
