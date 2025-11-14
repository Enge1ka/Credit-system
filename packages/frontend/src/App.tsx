import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-100">
        <header className="bg-white shadow">
          <nav className="container mx-auto px-6 py-3">
            <div className="flex items-center justify-between">
              <div className="text-xl font-semibold text-gray-700">
                <a href="/">Credit Management</a>
              </div>
            </div>
          </nav>
        </header>
        <main>
          <div className="container mx-auto px-6 py-8">
            <Routes>
              <Route path="/" element={<h1>Dashboard</h1>} />
              <Route path="/clients" element={<h1>Clients</h1>} />
              <Route path="/sales/create" element={<h1>Create Sale</h1>} />
              <Route path="/payments/new" element={<h1>Record Payment</h1>} />
              <Route path="/reports" element={<h1>Reports</h1>} />
              <Route path="/settings" element={<h1>Settings</h1>} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  );
}

export default App;
