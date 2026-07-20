import prisma from "../config/prisma.js"
import { measurementService } from "./mesurement.service.js";
import { orderService } from "./order.service.js";
import { paymentDetailsService } from "./paymentDetails.service.js";

export const existingCustomerService = async ({ customerCode, order, measurement, payment }) => {
    const result = await prisma.$transaction(async (tx) => {

        const existingCustomer = await tx.customer.findUnique({
            where: {
                customerCode: customerCode.trim()
            }
        });

        if (!existingCustomer) {
            const error = new Error('Customer not found!');
            error.statusCode = 404;
            throw error;
        } 
        const saveOrder = await orderService({
            tx,
            order,
            customerId: existingCustomer.id
        })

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
            customer: existingCustomer,
            order: saveOrder,
            measurement: saveMeasurement,
            payment: savePaymentDetails

        };

    });

    return result;
}