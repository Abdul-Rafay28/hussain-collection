import prisma from '../config/prisma.js';
import { customerService } from './customer.service.js';
import { measurementService } from './mesurement.service.js';
import { orderService } from './order.service.js';
import { paymentDetailsService } from './paymentDetails.service.js';

export const createCustomerOrderService = async ({
    customer,
    order,
    measurement,
    payment

}) => {
    const result = await prisma.$transaction(async (tx) => {
        const saveCustomer = await customerService({
            tx,
            customer

        });

        const saveOrder = await orderService({
            tx,
            order,
            customerId: saveCustomer.id
        });

        const saveMeasurement = await measurementService({
            tx,
            measurement,
            orderId: saveOrder.id
        });

        const savePaymentDetails = await paymentDetailsService({
            tx,
            payment,
            orderId: saveOrder.id
        });

        return {
            customer: saveCustomer,
            order: saveOrder,
            measurement: saveMeasurement,
            payment: savePaymentDetails
        };

    });

    return result;
}


