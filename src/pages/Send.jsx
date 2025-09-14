import React, { useState, useEffect } from 'react';
import { Send as SendIcon, Scan, BookOpen, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { api } from '../api'; // your fetch wrapper

const COINGECKO_URL =
  'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,binancecoin,cardano&vs_currencies=usd';

const Send = () => {
  const navigate = useNavigate();
  const [tokens, setTokens] = useState([]);
  const [prices, setPrices] = useState({});
  const [selectedToken, setSelectedToken] = useState('BTC');
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [memo, setMemo] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    const fetchBalances = async () => {
      try {
        const res = await api.get('/wallet/tokens'); // adjust route
        setTokens(res || []);
      } catch (err) {
        console.error('Error loading balances:', err);
      }
    };
    fetchBalances();
  }, []);

  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const res = await fetch(COINGECKO_URL);
        const data = await res.json();
        setPrices({
          BTC: data.bitcoin.usd,
          ETH: data.ethereum.usd,
          BNB: data.binancecoin.usd,
          ADA: data.cardano.usd,
        });
      } catch (err) {
        console.error('Error fetching prices:', err);
      }
    };
    fetchPrices();
    const interval = setInterval(fetchPrices, 60000);
    return () => clearInterval(interval);
  }, []);

  const selectedTokenData = tokens.find((t) => t.symbol === selectedToken);
  const price = prices[selectedToken] || 0;
  const usdValue = (parseFloat(amount || 0) * price).toFixed(2);
  const networkFee = 2.5; // placeholder fee
  const totalUsd = (parseFloat(usdValue) + networkFee).toFixed(2);

  const handleMaxAmount = () => {
    if (selectedTokenData) {
      setAmount(selectedTokenData.balance);
    }
  };

const handleSend = async () => {
  if (!recipient || !amount) {
    toast.error('Please fill in all required fields');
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
    setIsProcessing(true); // set state to show processing

    // simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // call backend
    await api.post('/wallet/send', {
      toAddress: recipient,
      tokenSymbol: selectedToken,
      amount,
      memo,
    });

    toast.success('Transaction in process');
    // Optionally update frontend balance immediately
    setTokens(tokens.map(t =>
      t.symbol === selectedToken
        ? { ...t, balance: (parseFloat(t.balance) - parseFloat(amount)).toString() }
        : t
    ));

    // redirect to dashboard
    window.location.href = '/';
  } catch (err) {
    console.error('Send error:', err);
    toast.error(err.response?.data?.message || 'Transaction failed');
  } finally {
    setIsProcessing(false);
  }
};

  return (
    <div className="max-w-md mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Send</h1>
        <p className="text-gray-600 mt-1">Transfer your cryptocurrencies</p>
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
        {/* Token Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-3">Select Token</label>
          <div className="grid grid-cols-2 gap-3">
            {tokens.map((token) => (
              <button
                key={token.symbol}
                onClick={() => setSelectedToken(token.symbol)}
                className={`p-3 rounded-lg border-2 transition-colors ${
                  selectedToken === token.symbol
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold text-sm">
                    {token.icon}
                  </div>
                  <div className="text-left">
                    <p className="font-medium text-gray-900">{token.symbol}</p>
                    <p className="text-xs text-gray-600">{token.balance}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Recipient Address */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Recipient Address
          </label>
          <div className="relative">
            <input
              type="text"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder="Enter wallet address or ENS name"
              className="w-full px-4 py-3 pr-20 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex space-x-1">
              <button className="p-1.5 text-gray-400 hover:text-gray-600 rounded">
                <Scan className="h-4 w-4" />
              </button>
              <button className="p-1.5 text-gray-400 hover:text-gray-600 rounded">
                <BookOpen className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Amount */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <label className="block text-sm font-medium text-gray-700">
              Amount
            </label>
            <button
              onClick={handleMaxAmount}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium"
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
              className="w-full px-4 py-3 text-lg border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
              <span className="text-gray-600 font-medium">{selectedToken}</span>
            </div>
          </div>
          <div className="mt-2 flex justify-between text-sm">
            <span className="text-gray-600">
              Balance: {selectedTokenData?.balance} {selectedToken}
            </span>
            <span className="text-gray-600">~${usdValue}</span>
          </div>
        </div>

        {/* Memo */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Memo (Optional)
          </label>
          <textarea
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            placeholder="Add a note for this transaction"
            rows={3}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          />
        </div>

        {/* Transaction Details */}
        <div className="mb-6 space-y-3 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-medium text-gray-900">Transaction Details</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Network Fee</span>
              <span className="text-gray-900">~${networkFee}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Total Amount</span>
              <span className="text-gray-900 font-medium">
                {amount || '0'} {selectedToken} (~${totalUsd})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Estimated Time</span>
              <span className="text-gray-900">~10 minutes</span>
            </div>
          </div>
        </div>

        {/* Send Button */}
      <button
        onClick={handleSend}
        disabled={!recipient || !amount || isProcessing}
        className="w-full bg-blue-600 text-white py-3 px-4 rounded-xl font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
      >
        {isProcessing ? 'Processing...' : <SendIcon className="h-5 w-5" />}
        <span>{isProcessing ? 'Processing...' : `Send ${selectedToken}`}</span>
      </button>

        {/* Warning */}
        <div className="mt-4 flex items-start space-x-2 p-3 bg-amber-50 rounded-lg">
          <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5" />
          <p className="text-sm text-amber-800">
            Double-check the recipient address. Cryptocurrency transactions cannot be reversed.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Send;
