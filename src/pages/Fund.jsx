import React, { useState } from 'react';
import { Plus, CreditCard, Building, Smartphone, Copy } from 'lucide-react';
import toast from 'react-hot-toast';

const Fund = () => {
  const [fundingMethod, setFundingMethod] = useState('card');
  const [selectedToken, setSelectedToken] = useState('BTC');
    const [cardDetails, setCardDetails] = useState({
    name: "",
    number: "",
    expiry: "",
    cvv: "",
  });
  const [amount, setAmount] = useState('');

  const fundingMethods = [
    { id: 'card', name: 'Credit/Debit Card', icon: CreditCard, fee: '3.5%', time: 'Instant', available: true },
    { id: 'apple', name: 'Apple Pay', icon: Smartphone, fee: '3.5%', time: 'Instant', available: false },
  ];

  const tokens = [
    { symbol: 'BTC', name: 'Bitcoin', icon: '₿' },
    { symbol: 'ETH', name: 'Ethereum', icon: 'Ξ' },
    { symbol: 'BNB', name: 'BNB', icon: 'BNB' },
    { symbol: 'USDT', name: 'Tether', icon: 'USDT' },
  ];

  const selectedMethodData = fundingMethods.find(method => method.id === fundingMethod);

  const calculateTotal = () => {
    if (!amount) return '0.00';
    const baseAmount = parseFloat(amount);
    const fee = baseAmount * (parseFloat(selectedMethodData?.fee.replace('%', '') || '0') / 100);
    return (baseAmount + fee).toFixed(2);
  };

  const handleFund = () => {
    if (!amount) {
      toast.error('Please enter an amount');
      return;
    }
    
    if (parseFloat(amount) <= 0) {
      toast.error('Amount must be greater than 0');
      return;
    }

    toast.success('Funding initiated successfully!');
  };

  const depositAddress = "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh";

  const copyAddress = () => {
    navigator.clipboard.writeText(depositAddress);
    toast.success('Address copied to clipboard!');
  };

  return (
    <div className="max-w-md mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Add Funds</h1>
        <p className="text-gray-600 mt-1">Buy cryptocurrency or deposit funds</p>
      </div>

      {/* Funding Methods */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Select Funding Method</h2>
        
        <div className="space-y-3">
          {fundingMethods.map((method) => {
            const Icon = method.icon;
            return (
              <button
                key={method.id}
                onClick={() => method.available && setFundingMethod(method.id)}
                disabled={!method.available}
                className={`w-full p-4 rounded-lg border-2 transition-colors ${
                  fundingMethod === method.id
                    ? 'border-green-500 bg-green-50'
                    : method.available
                    ? 'border-gray-200 hover:border-gray-300'
                    : 'border-gray-200 opacity-50 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Icon className="h-6 w-6 text-gray-600" />
                    <div className="text-left">
                      <p className="font-medium text-gray-900">{method.name}</p>
                      <p className="text-sm text-gray-600">Fee: {method.fee} • {method.time}</p>
                    </div>
                  </div>
                  {!method.available && (
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">Coming Soon</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {fundingMethod === 'card' || fundingMethod === 'bank' ? (
        /* Buy Crypto Form */
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Buy Cryptocurrency</h2>
          
          {/* Token Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">Select Cryptocurrency</label>
            <div className="grid grid-cols-2 gap-3">
              {tokens.map((token) => (
                <button
                  key={token.symbol}
                  onClick={() => setSelectedToken(token.symbol)}
                  className={`p-3 rounded-lg border-2 transition-colors ${
                    selectedToken === token.symbol
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold text-sm">
                      {token.icon}
                    </div>
                    <div className="text-left">
                      <p className="font-medium text-gray-900">{token.symbol}</p>
                      <p className="text-xs text-gray-600">{token.name}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Amount */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Amount (USD)</label>
            <div className="relative">
              <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                <span className="text-gray-600">$</span>
              </div>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full pl-8 pr-4 py-3 text-lg border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {['50', '100', '250', '500'].map((preset) => (
                <button
                  key={preset}
                  onClick={() => setAmount(preset)}
                  className="py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  ${preset}
                </button>
              ))}
            </div>
          </div>

                {fundingMethod === "card" && (
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 mb-6">
          <h2 className="text-lg font-semibold mb-4">Card Details</h2>
          <form className="space-y-4" onSubmit={handleFund}>
            <input
              type="text"
              placeholder="Cardholder Name"
              value={cardDetails.name}
              onChange={(e) =>
                setCardDetails({ ...cardDetails, name: e.target.value })
              }
              className="w-full px-4 py-3 border rounded-lg"
            />
            <input
              type="text"
              placeholder="1234 5678 9012 3456"
              value={cardDetails.number}
              onChange={(e) =>
                setCardDetails({
                  ...cardDetails,
                  number: e.target.value.replace(/\D/g, "").replace(/(.{4})/g, "$1 ").trim(),
                })
              }
              maxLength={19}
              className="w-full px-4 py-3 border rounded-lg"
            />
            <div className="grid grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="MM/YY"
                value={cardDetails.expiry}
                onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })}
                maxLength={5}
                className="w-full px-4 py-3 border rounded-lg"
              />
              <input
                type="password"
                placeholder="CVV"
                value={cardDetails.cvv}
                onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })}
                maxLength={4}
                className="w-full px-4 py-3 border rounded-lg"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700"
            >
              Fund with Card
            </button>
          </form>
        </div>
      )}

          {/* Transaction Summary */}
          <div className="mb-6 space-y-3 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-medium text-gray-900">Transaction Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Purchase Amount</span>
                <span className="text-gray-900">${amount || '0.00'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Processing Fee ({selectedMethodData?.fee})</span>
                <span className="text-gray-900">
                  ${amount ? (parseFloat(amount) * parseFloat(selectedMethodData?.fee.replace('%', '') || '0') / 100).toFixed(2) : '0.00'}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-gray-200">
                <span className="text-gray-900 font-medium">Total Cost</span>
                <span className="text-gray-900 font-bold">${calculateTotal()}</span>
              </div>
            </div>
          </div>

          {/* Purchase Button */}
          <button
            onClick={handleFund}
            disabled={!amount}
            className="w-full bg-green-600 text-white py-3 px-4 rounded-xl font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
          >
            <Plus className="h-5 w-5" />
            <span>Buy {selectedToken}</span>
          </button>
        </div>
      ) : (
        /* Deposit Address */
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Deposit Address</h2>
          
          <div className="text-center space-y-4">
            <div className="h-32 w-32 mx-auto bg-gray-100 rounded-lg flex items-center justify-center">
              <span className="text-gray-400">QR Code</span>
            </div>
            
            <div>
              <p className="text-sm text-gray-600 mb-2">Bitcoin Address</p>
              <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                <span className="flex-1 text-sm font-mono text-gray-900 break-all">{depositAddress}</span>
                <button
                  onClick={copyAddress}
                  className="p-2 text-gray-600 hover:text-gray-800 transition-colors"
                >
                  <Copy className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="text-left space-y-2 p-4 bg-amber-50 rounded-lg">
              <h3 className="font-medium text-amber-800">Important Notes:</h3>
              <ul className="text-sm text-amber-700 space-y-1">
                <li>• Only send Bitcoin (BTC) to this address</li>
                <li>• Minimum deposit: 0.0001 BTC</li>
                <li>• Funds will appear after 1 confirmation</li>
                <li>• This address changes after each use</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Fund;


