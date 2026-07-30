import express from 'express';
import { authCheck, login, logout } from '../controllers/authController.js';
import verifyToken from '../middleware/authMiddleware.js';
import { customerOrderCreate, existingCustomerOrderCreate } from '../controllers/customerOrderController.js';
import { singleCustomerController, viewCustomerController } from '../controllers/viewCustomerController.js';
import { updateOrderController } from '../controllers/updateOrderController.js';
import { getSingleOrderController } from '../controllers/singleOrderController.js';
import { updateCustomerController } from '../controllers/updateCustomerController.js';
import { workSlipController } from '../controllers/workSlipController.js';
import { customerSlipController } from '../controllers/customerSlipController.js';
import { deleteCustomerController, deleteOrderController } from '../controllers/deleteOrderController.js';
import { dashboardController } from '../controllers/dashboardController.js';
import { viewOrdersController } from '../controllers/viewOrdersController.js';

const routes = express.Router();

routes.post('/loginUser', login);

routes.post('/createCustomerOrder', verifyToken, customerOrderCreate);

routes.post('/existingCustomer-order', verifyToken, existingCustomerOrderCreate);

routes.get('/customers', verifyToken, viewCustomerController);

routes.get('/dashboard/summary', verifyToken, dashboardController);

routes.get('/orders', verifyToken, viewOrdersController);

routes.get('/customer/:customerId', verifyToken, singleCustomerController);

routes.put('/orderUpdate/:orderId', verifyToken, updateOrderController);

routes.get("/singleOrder/:orderId", verifyToken, getSingleOrderController);

routes.put('/updateCustomer/:customerId', verifyToken, updateCustomerController);

routes.get('/order/workerSlip/:orderId', verifyToken, workSlipController);

routes.get('/order/customerslip/:orderId', verifyToken, customerSlipController);

routes.delete('/order/deleteOrder/:orderId', verifyToken, deleteOrderController);

routes.post('/logoutUser', logout);

routes.get('/check-auth', verifyToken, authCheck);

routes.delete('/customer/delete/:customerId', verifyToken, deleteCustomerController)

export default routes;
