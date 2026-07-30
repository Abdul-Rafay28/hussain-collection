import prisma from '../config/prisma.js';

const ORDER_STATUSES = [
    'PENDING',
    'IN_PROGRESS',
    'READY',
    'DELIVERED',
    'CANCELLED',
];

export const dashboardService = async () => {
    const currentYear = new Date().getFullYear();
    const yearStart = new Date(Date.UTC(currentYear, 0, 1));
    const nextYearStart = new Date(Date.UTC(currentYear + 1, 0, 1));

    const [
        totalCustomers,
        totalOrders,
        pendingOrders,
        deliveredOrders,
        statusGroups,
        yearlyOrders,
        latestOrders,
    ] = await Promise.all([
        prisma.customer.count(),
        prisma.order.count(),
        prisma.order.count({ where: { status: 'PENDING' } }),
        prisma.order.count({ where: { status: 'DELIVERED' } }),
        prisma.order.groupBy({
            by: ['status'],
            _count: { _all: true },
        }),
        prisma.order.findMany({
            where: {
                createdAt: {
                    gte: yearStart,
                    lt: nextYearStart,
                },
            },
            select: { createdAt: true },
        }),
        prisma.order.findMany({
            take: 6,
            orderBy: { createdAt: 'desc' },
            select: {
                id: true,
                dressType: true,
                status: true,
                deliveryDate: true,
                createdAt: true,
                customer: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        customerCode: true,
                    },
                },
            },
        }),
    ]);

    const monthlyOrders = Array.from({ length: 12 }, (_, month) => ({
        month: month + 1,
        count: 0,
    }));

    yearlyOrders.forEach(({ createdAt }) => {
        monthlyOrders[createdAt.getUTCMonth()].count += 1;
    });

    const statusCount = new Map(
        statusGroups.map((group) => [group.status, group._count._all]),
    );

    return {
        year: currentYear,
        totals: {
            customers: totalCustomers,
            orders: totalOrders,
            pending: pendingOrders,
            delivered: deliveredOrders,
        },
        monthlyOrders,
        orderStatus: ORDER_STATUSES.map((status) => ({
            status,
            count: statusCount.get(status) || 0,
        })),
        latestOrders,
    };
};
