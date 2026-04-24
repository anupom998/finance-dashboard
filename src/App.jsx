import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import DashboardPage from './Components/Dashboard';
import TransactionsPage from './Components/Transactions';
import InsightsPage from './Components/Insights';
import Layout from './Components/Layout';




function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout><Navigate to="/dashboard" replace /></Layout>} />
        <Route path="/dashboard" element={<Layout><DashboardPage /></Layout>} />
        <Route path="/transactions" element={<Layout><TransactionsPage /></Layout>} />
        <Route path="/insights" element={<Layout><InsightsPage /></Layout>} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
