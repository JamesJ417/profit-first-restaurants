"use client";

import { useState, useEffect } from "react";

// Types
type Account = {
  id: string;
  name: string;
  icon: string;
  color: string;
  percentage: number;
  description: string;
  balance: number;
};

type WeeklyAllocation = {
  id: string;
  weekStart: string;
  totalDeposit: number;
  allocations: Record<string, number>;
  createdAt: string;
};

// Default Profit First accounts for restaurants
const defaultAccounts: Account[] = [
  { id: "opex", name: "Operating Expenses", icon: "🏠", color: "from-blue-500 to-blue-600", percentage: 45, description: "Rent, utilities, insurance, software", balance: 0 },
  { id: "food-vendor", name: "Food Vendor", icon: "🥩", color: "from-orange-500 to-orange-600", percentage: 25, description: "Weekly food & supply orders", balance: 0 },
  { id: "payroll", name: "Payroll", icon: "💵", color: "from-purple-500 to-purple-600", percentage: 15, description: "Team wages & bonuses", balance: 0 },
  { id: "profit", name: "Profit", icon: "📈", color: "from-green-500 to-green-600", percentage: 5, description: "Your actual profit - take it OUT", balance: 0 },
  { id: "tax-liability", name: "Tax Liability", icon: "🏛️", color: "from-red-500 to-red-600", percentage: 5, description: "Income tax set aside", balance: 0 },
  { id: "sales-tax", name: "Sales Tax", icon: "🧾", color: "from-amber-500 to-amber-600", percentage: 3, description: "Sales tax collected", balance: 0 },
  { id: "property-tax", name: "Property Tax", icon: "🏢", color: "from-cyan-500 to-cyan-600", percentage: 1, description: "Quarterly property tax", balance: 0 },
  { id: "equipment", name: "Equipment & Repair", icon: "🔧", color: "from-gray-500 to-gray-600", percentage: 1, description: "Equipment repairs & replacement", balance: 0 },
];

const totalPercentage = defaultAccounts.reduce((sum, a) => sum + a.percentage, 0);

export default function ProfitFirstApp() {
  const [accounts, setAccounts] = useState<Account[]>(defaultAccounts);
  const [weeklyDeposit, setWeeklyDeposit] = useState("");
  const [history, setHistory] = useState<WeeklyAllocation[]>([]);
  const [currentView, setCurrentView] = useState<"allocate" | "dashboard" | "learn">("allocate");
  const [email, setEmail] = useState("");
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [weekStart, setWeekStart] = useState(new Date().toISOString().slice(0, 10));

  // Load from localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem("profit-first-history");
    const savedEmail = localStorage.getItem("profit-first-email");
    if (savedHistory) setHistory(JSON.parse(savedHistory));
    if (savedEmail) setEmail(savedEmail);
  }, []);

  useEffect(() => {
    localStorage.setItem("profit-first-history", JSON.stringify(history));
  }, [history]);

  const depositAmount = parseFloat(weeklyDeposit) || 0;

  const allocations = accounts.map((account) => ({
    ...account,
    amount: Math.round(depositAmount * (account.percentage / 100) * 100) / 100,
  }));

  const saveAllocation = () => {
    const allocation: WeeklyAllocation = {
      id: Date.now().toString(),
      weekStart,
      totalDeposit: depositAmount,
      allocations: Object.fromEntries(accounts.map((a) => [a.id, Math.round(depositAmount * (a.percentage / 100) * 100) / 100])),
      createdAt: new Date().toISOString(),
    };
    setHistory([allocation, ...history]);
    setWeeklyDeposit("");
    
    if (!email) {
      setShowEmailModal(true);
    }
  };

  const totalAllocated = allocations.reduce((sum, a) => sum + a.amount, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Animated background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-green-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
      </div>

      <div className="relative max-w-4xl mx-auto p-6">
        {/* Header */}
        <header className="text-center mb-8">
          <div className="text-6xl mb-4">🍽️</div>
          <h1 className="text-4xl font-bold gradient-text mb-2">Profit First for Restaurants</h1>
          <p className="text-slate-400">Stop living on the float. Build a profitable restaurant.</p>
        </header>

        {/* Navigation */}
        <div className="flex justify-center gap-2 mb-8">
          {[
            { id: "allocate", label: "📊 Allocate", icon: "📊" },
            { id: "dashboard", label: "📈 Dashboard", icon: "📈" },
            { id: "learn", label: "📚 Learn", icon: "📚" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setCurrentView(tab.id as any)}
              className={`px-6 py-3 rounded-xl font-medium transition-all ${
                currentView === tab.id
                  ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white"
                  : "bg-slate-800/50 text-slate-400 hover:bg-slate-700/50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Allocate View */}
        {currentView === "allocate" && (
          <div className="space-y-6">
            {/* Deposit Input */}
            <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border border-slate-700/50">
              <label className="block text-sm text-slate-400 mb-2">This Week's Deposit (from last week)</label>
              <div className="flex gap-4 items-center">
                <span className="text-3xl text-slate-400">$</span>
                <input
                  type="number"
                  value={weeklyDeposit}
                  onChange={(e) => setWeeklyDeposit(e.target.value)}
                  placeholder="0.00"
                  className="flex-1 bg-slate-900/50 border border-slate-700 rounded-xl px-6 py-4 text-4xl font-bold text-white placeholder-slate-600 focus:outline-none focus:border-green-500"
                />
              </div>
              <p className="text-slate-500 text-sm mt-3">Enter your total deposit from last week's sales</p>
            </div>

            {/* Allocation Buckets */}
            {weeklyDeposit && (
              <div className="space-y-3">
                <h3 className="text-lg font-semibold text-white mb-4">Where your money goes:</h3>
                {allocations.map((account) => (
                  <div
                    key={account.id}
                    className="bg-slate-800/50 backdrop-blur-xl rounded-xl p-4 border border-slate-700/50 flex items-center gap-4"
                  >
                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${account.color} flex items-center justify-center text-2xl`}>
                      {account.icon}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-semibold text-white">{account.name}</span>
                        <span className="text-xl font-bold text-white">${account.amount.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400 text-sm">{account.percentage}% • {account.description}</span>
                        <div className="w-24 bg-slate-700 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full bg-gradient-to-r ${account.color}`}
                            style={{ width: `${account.percentage}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Summary */}
            {weeklyDeposit && (
              <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-2xl p-6 border border-green-500/30">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-lg text-white">Total Allocated</span>
                  <span className="text-3xl font-bold text-green-400">${totalAllocated.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-400 mb-6">
                  <span>Weekly Deposit</span>
                  <span>${depositAmount.toLocaleString()}</span>
                </div>
                <button
                  onClick={saveAllocation}
                  className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white py-4 rounded-xl font-bold text-lg transition-all shadow-lg shadow-green-500/30"
                >
                  ✓ Save This Week's Allocation
                </button>
              </div>
            )}

            {/* Recent History */}
            {history.length > 0 && (
              <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border border-slate-700/50">
                <h3 className="text-lg font-semibold text-white mb-4">Recent Allocations</h3>
                <div className="space-y-2">
                  {history.slice(0, 5).map((h) => (
                    <div key={h.id} className="flex justify-between items-center p-3 bg-slate-900/50 rounded-lg">
                      <span className="text-slate-400">{new Date(h.weekStart).toLocaleDateString()}</span>
                      <span className="text-green-400 font-semibold">${h.totalDeposit.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Dashboard View */}
        {currentView === "dashboard" && (
          <div className="space-y-6">
            <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border border-slate-700/50">
              <h2 className="text-2xl font-bold text-white mb-6">Your Profit First Journey</h2>
              
              {history.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">📊</div>
                  <p className="text-slate-400 text-lg">No allocations yet</p>
                  <p className="text-slate-500">Enter your first weekly deposit to get started</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Total Stats */}
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-slate-900/50 rounded-xl p-4 text-center">
                      <div className="text-2xl font-bold text-white">{history.length}</div>
                      <div className="text-slate-400 text-sm">Weeks Tracked</div>
                    </div>
                    <div className="bg-slate-900/50 rounded-xl p-4 text-center">
                      <div className="text-2xl font-bold text-green-400">
                        ${history.reduce((sum, h) => sum + h.totalDeposit, 0).toLocaleString()}
                      </div>
                      <div className="text-slate-400 text-sm">Total Deposits</div>
                    </div>
                    <div className="bg-slate-900/50 rounded-xl p-4 text-center">
                      <div className="text-2xl font-bold text-blue-400">
                        ${Math.round(history.reduce((sum, h) => sum + (h.allocations["profit"] || 0), 0)).toLocaleString()}
                      </div>
                      <div className="text-slate-400 text-sm">Total Profit</div>
                    </div>
                  </div>

                  {/* Allocation Breakdown */}
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-4">Average Allocation</h3>
                    <div className="space-y-2">
                      {accounts.map((account) => {
                        const avgAmount = history.length > 0 
                          ? history.reduce((sum, h) => sum + (h.allocations[account.id] || 0), 0) / history.length 
                          : 0;
                        return (
                          <div key={account.id} className="flex items-center gap-3">
                            <span className="text-xl">{account.icon}</span>
                            <span className="text-white flex-1">{account.name}</span>
                            <span className="text-green-400 font-semibold">${Math.round(avgAmount).toLocaleString()}/week</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Learn View */}
        {currentView === "learn" && (
          <div className="space-y-6">
            {/* What is Profit First */}
            <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border border-slate-700/50">
              <h2 className="text-2xl font-bold text-white mb-4">What is Profit First?</h2>
              <p className="text-slate-300 leading-relaxed">
                Traditional accounting says: <span className="text-red-400">Sales - Expenses = Profit</span>
              </p>
              <p className="text-slate-300 leading-relaxed mt-2">
                Profit First says: <span className="text-green-400">Sales - Profit = Expenses</span>
              </p>
              <p className="text-slate-400 mt-4">
                Instead of hoping there's profit left at the end, you take your profit FIRST, then run your business on what's left.
              </p>
            </div>

            {/* The Problem */}
            <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border border-slate-700/50">
              <h2 className="text-2xl font-bold text-white mb-4">🐛 The Restaurant Float Problem</h2>
              <p className="text-slate-300 leading-relaxed mb-4">
                Most restaurants use this week's sales to pay last week's bills. It's called "living on the float" and it's dangerous.
              </p>
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
                <p className="text-red-300">
                  ❌ When sales are slow, you can't make payroll. 
                  ❌ You always feel behind. 
                  ❌ Profit is never guaranteed.
                </p>
              </div>
            </div>

            {/* The Solution */}
            <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border border-slate-700/50">
              <h2 className="text-2xl font-bold text-white mb-4">✅ The Solution: Weekly Allocation</h2>
              <p className="text-slate-300 leading-relaxed mb-4">
                Every Monday, when your credit card deposits hit, allocate your money BEFORE you pay bills.
              </p>
              <div className="space-y-3">
                {accounts.map((account) => (
                  <div key={account.id} className="flex items-center gap-3 p-3 bg-slate-900/50 rounded-lg">
                    <span className="text-xl">{account.icon}</span>
                    <span className="text-white flex-1">{account.name}</span>
                    <span className="text-green-400 font-semibold">{account.percentage}%</span>
                  </div>
                ))}
              </div>
              <p className="text-slate-400 mt-4">
                Total: {totalPercentage}% — This ensures every dollar has a job before you spend a cent.
              </p>
            </div>

            {/* CTA */}
            <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-2xl p-6 border border-green-500/30 text-center">
              <h3 className="text-xl font-bold text-white mb-2">Ready to Stop Living on the Float?</h3>
              <p className="text-slate-400 mb-4">Start allocating your deposits every Monday. Build profit consistently.</p>
              <button
                onClick={() => setCurrentView("allocate")}
                className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white px-8 py-3 rounded-xl font-bold"
              >
                Start Now →
              </button>
            </div>
          </div>
        )}

        {/* Email Modal */}
        {showEmailModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-slate-800 rounded-2xl p-6 max-w-md w-full border border-slate-700">
              <h3 className="text-xl font-bold text-white mb-4">Save Your Progress! 📧</h3>
              <p className="text-slate-400 mb-4">
                Enter your email to track your Profit First journey and get weekly reminders.
              </p>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white mb-4"
              />
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    if (email) {
                      localStorage.setItem("profit-first-email", email);
                    }
                    setShowEmailModal(false);
                  }}
                  className="flex-1 bg-green-500 hover:bg-green-600 text-white py-3 rounded-xl font-semibold"
                >
                  Save
                </button>
                <button
                  onClick={() => setShowEmailModal(false)}
                  className="px-6 py-3 rounded-xl text-slate-400 hover:text-white"
                >
                  Skip
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}