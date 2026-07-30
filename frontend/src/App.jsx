import { BrowserRouter, Route, Routes } from 'react-router';
import Dashboard from './pages/Dashboard.jsx';
import Login from './pages/Login.jsx';
import AddCustomerOrder from './pages/AddCustomerOrder.jsx';
import ViewCustomers from './pages/ViewCustomers.jsx';
import ViewSingleCustomer from './pages/viewSingleCustomer.jsx';
import AddExistingOrder from './pages/AddExistingOrder.jsx';
import EditOrder from './pages/EditOrder.jsx';
import KarigarSlip from './pages/KarigarSlip.jsx';
import CustomerSlip from './pages/CustomerSlip.jsx';
import ProtectedRoute from './pages/ProtectedRoute.jsx';
import ViewOrders from './pages/ViewOrders.jsx';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path='/login' element={<Login />} />

        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
          
       
        } />
        <Route path='/addCustomer/orders' element={
          <ProtectedRoute>
            <AddCustomerOrder />
          </ProtectedRoute>
        } />
        <Route path='/Customers' element={
          <ProtectedRoute>
            <ViewCustomers />
          </ProtectedRoute>
        } />
        <Route path='/orders' element={
          <ProtectedRoute>
            <ViewOrders />
          </ProtectedRoute>
        } />
        <Route path='/customer/:customerId' element={
          <ProtectedRoute>
            <ViewSingleCustomer />
          </ProtectedRoute>
        } />
        <Route path='/customers/:customerId' element={
          <ProtectedRoute>
            <ViewSingleCustomer />
          </ProtectedRoute>
        } />
        <Route path='/customers/:customerId/orders/new' element={
          <ProtectedRoute>
            <AddExistingOrder />
          </ProtectedRoute>
        } />
        <Route path='/customers/:customerId/orders/:orderId/edit' element={
          <ProtectedRoute>
            <EditOrder />
          </ProtectedRoute>
        } />
        <Route path='/customers/:customerId/orders/:orderId/measurement-receipt' element={
          <ProtectedRoute>
            <KarigarSlip />
          </ProtectedRoute>
        } />
        <Route path='/orders/:orderId/customer-receipt' element={
          <ProtectedRoute>
            <CustomerSlip />
          </ProtectedRoute>
        } />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
