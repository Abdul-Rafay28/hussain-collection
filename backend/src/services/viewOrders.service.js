import prisma from '../config/prisma.js';

export const viewOrdersService = async () => {
    const orders = await prisma.order.findMany({
        orderBy: [
            { createdAt: 'desc' },
            { id: 'desc' },
        ],
        select: {
            id: true,
            dressType: true,
            quantity: true,
            fabricColor: true,
            designInstructions: true,
            status: true,
            deliveryDate: true,
            createdAt: true,
            updatedAt: true,
            measurement: true,
            payment: true,
            customer: {
                select: {
                    id: true,
                    customerCode: true,
                },
            },
        },
    });

    const groupedOrders = new Map();

    orders.forEach(({ customer, ...order }) => {
        if (!groupedOrders.has(customer.id)) {
            groupedOrders.set(customer.id, {
                customerId: customer.id,
                customerCode: customer.customerCode,
                orders: [],
            });
        }

        groupedOrders.get(customer.id).orders.push(order);
    });

    return {
        totalOrders: orders.length,
        orderGroups: Array.from(groupedOrders.values()),
    };
};
