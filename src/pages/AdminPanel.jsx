import { useEffect, useState } from "react";
import { api } from "../api"; // your fetch wrapper
import { Plus, Trash2, Users, Coins, Receipt } from "lucide-react";

export default function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [expandedUser, setExpandedUser] = useState(null);
  const [newToken, setNewToken] = useState({ name: "", symbol: "", balance: "0", icon: "" });
  const [newTx, setNewTx] = useState({ type: "fund", fromToken: "", toToken: "", amount: "", toAmount: "" });

  // Fetch all users
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const data = await api.get("/admin/users");
        setUsers(data);
      } catch (err) {
        console.error("Error fetching users:", err);
      }
    };
    fetchUsers();
  }, []);

  // Toggle expand user
  const toggleUser = (id) => setExpandedUser(expandedUser === id ? null : id);

  // Add token
  const handleAddToken = async (userId) => {
    try {
      const res = await api.post(`/admin/users/${userId}/tokens`, newToken);
      setUsers(users.map(u => (u._id === userId ? { ...u, wallet: res.wallet } : u)));
      setNewToken({ name: "", symbol: "", balance: "0", icon: "" });
    } catch (err) {
      console.error("Add token error:", err);
    }
  };

  // Update token balance
  const handleUpdateBalance = async (userId, tokenId, balance) => {
    try {
      const res = await api.patch(`/admin/users/${userId}/tokens/${tokenId}`, { balance });
      setUsers(users.map(u => (u._id === userId ? { ...u, wallet: res.wallet } : u)));
    } catch (err) {
      console.error("Update balance error:", err);
    }
  };

  // Remove token
  const handleRemoveToken = async (userId, tokenId) => {
    try {
      const res = await api.delete(`/admin/users/${userId}/tokens/${tokenId}`);
      setUsers(users.map(u => (u._id === userId ? { ...u, wallet: res.wallet } : u)));
    } catch (err) {
      console.error("Remove token error:", err);
    }
  };

  // Add transaction (automatically updates balances in backend)
  const handleAddTx = async (userId) => {
    try {
      const res = await api.post(`/admin/users/${userId}/transactions`, newTx);
      setUsers(users.map(u => (u._id === userId ? { ...u, wallet: res.wallet, transactions: res.transactions } : u)));
      setNewTx({ type: "fund", fromToken: "", toToken: "", amount: "", toAmount: "" });
    } catch (err) {
      console.error("Add transaction error:", err);
    }
  };

  // Remove transaction (updates balances too)
  const handleRemoveTx = async (userId, txId) => {
    try {
      const res = await api.delete(`/admin/users/${userId}/transactions/${txId}`);
      setUsers(users.map(u => (u._id === userId ? { ...u, wallet: res.wallet, transactions: res.transactions } : u)));
    } catch (err) {
      console.error("Remove transaction error:", err);
    }
  };

  return (
<div className="max-w-7xl mx-auto space-y-8">
          <div className="text-center lg:text-left">
    <h1 className="text-3xl font-bold text-gray-900">Admin Panel</h1>
    <p className="text-gray-600 mt-1">Manage users, tokens, and transactions</p>
  </div>

      {users.map(user => (
        <div key={user._id} className="bg-white shadow rounded-lg p-4 mb-4">
          <div className="flex justify-between items-center cursor-pointer" onClick={() => toggleUser(user._id)}>
            <h2 className="text-lg font-semibold">{user.name} <span className="text-sm text-gray-500">({user.email})</span></h2>
            <button className="text-blue-600">{expandedUser === user._id ? "Hide" : "Manage"}</button>
          </div>

          {expandedUser === user._id && (
            <div className="mt-4 space-y-6">

              {/* Tokens */}
              <div>
                <h3 className="font-semibold flex items-center gap-2"><Coins /> Tokens</h3>
                <ul className="mt-2 space-y-1">
                  {user.wallet?.tokens?.map(t => (
                    <li key={t._id} className="flex justify-between items-center bg-gray-50 p-2 rounded">
                      <span>{t.icon} {t.name} ({t.symbol})</span>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          className="border rounded p-1 w-24"
                          defaultValue={t.balance}
                          onBlur={(e) => handleUpdateBalance(user._id, t._id, e.target.value)}
                        />
                        <span className="text-gray-500 font-medium">{t.value || `$${parseFloat(t.balance).toFixed(2)}`}</span>
                        <button onClick={() => handleRemoveToken(user._id, t._id)} className="text-red-500">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="mt-2 flex gap-2">
                  <input type="text" placeholder="Name" className="border rounded p-1" value={newToken.name} onChange={e => setNewToken({ ...newToken, name: e.target.value })} />
                  <input type="text" placeholder="Symbol" className="border rounded p-1" value={newToken.symbol} onChange={e => setNewToken({ ...newToken, symbol: e.target.value })} />
                  <input type="text" placeholder="Icon" className="border rounded p-1" value={newToken.icon} onChange={e => setNewToken({ ...newToken, icon: e.target.value })} />
                  <button onClick={() => handleAddToken(user._id)} className="bg-green-500 text-white px-3 rounded flex items-center gap-1"><Plus size={16} /> Add</button>
                </div>
              </div>

              {/* Transactions */}
              <div>
                <h3 className="font-semibold flex items-center gap-2"><Receipt /> Transactions</h3>
                <ul className="mt-2 space-y-1">
                  {user.transactions?.map(tx => (
                    <li key={tx._id} className="flex justify-between bg-gray-50 p-2 rounded">
                      <span>{tx.type.toUpperCase()} {tx.amount} {tx.fromToken} {tx.toToken && `→ ${tx.toAmount} ${tx.toToken}`}</span>
                      <button onClick={() => handleRemoveTx(user._id, tx._id)} className="text-red-500"><Trash2 size={16} /></button>
                    </li>
                  ))}
                </ul>
                <div className="mt-2 flex gap-2 flex-wrap">
                  <select className="border rounded p-1" value={newTx.type} onChange={e => setNewTx({ ...newTx, type: e.target.value })}>
                    <option value="fund">Fund</option>
                    <option value="send">Send</option>
                    <option value="swap">Swap</option>
                    <option value="sell">Sell</option>
                  </select>
                  <input type="text" placeholder="From Token" className="border rounded p-1" value={newTx.fromToken} onChange={e => setNewTx({ ...newTx, fromToken: e.target.value })} />
                  <input type="number" placeholder="Amount" className="border rounded p-1" value={newTx.amount} onChange={e => setNewTx({ ...newTx, amount: e.target.value })} />
                  <input type="text" placeholder="To Token (if swap)" className="border rounded p-1" value={newTx.toToken} onChange={e => setNewTx({ ...newTx, toToken: e.target.value })} />
                  <input type="number" placeholder="To Amount (if swap)" className="border rounded p-1" value={newTx.toAmount} onChange={e => setNewTx({ ...newTx, toAmount: e.target.value })} />
                  <button onClick={() => handleAddTx(user._id)} className="bg-blue-500 text-white px-3 rounded flex items-center gap-1"><Plus size={16} /> Add</button>
                </div>
              </div>

            </div>
          )}
        </div>
      ))}
    </div>
  );
}
