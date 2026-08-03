import prisma from '../config/prisma.js';

export const viewOrdersService = async ({ page = 1, limit = 20 } = {}) => {
    const parsedPage = Number(page);
    const parsedLimit = Number(limit);
    const currentPage = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
    const pageLimit = Number.isInteger(parsedLimit) && parsedLimit > 0
        ? Math.min(parsedLimit, 100)
        : 20;
    const totalOrders = await prisma.order.count();

    const orders = await prisma.order.findMany({
        skip: (currentPage - 1) * pageLimit,
        take: pageLimit,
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
                    firstName: true,
                    lastName: true,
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
                firstName: customer.firstName,
                lastName: customer.lastName,
                orders: [],
            });
        }

        groupedOrders.get(customer.id).orders.push(order);
    });

    return {
        totalOrders,
        orderGroups: Array.from(groupedOrders.values()),
        pagination: {
            totalOrders,
            currentPage,
            pageLimit,
            totalPages: Math.max(1, Math.ceil(totalOrders / pageLimit)),
        },
    };
};
