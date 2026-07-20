import prisma from "../config/prisma.js";

export const viewCustomerService = async ({page, limit, search})=>{
    const currentPage = page > 0 ? page : 1;
    const pageLimit = limit > 0 ? limit : 20;
    const skip = (currentPage - 1) * pageLimit;

    const whereCondition = search ? {
        phone: {
            contains: search,
        },
    }
    : {};

    const [customers, totalCustomers] = await Promise.all([
        prisma.customer.findMany({
            where: whereCondition,
            skip: skip,
            take: pageLimit,
            orderBy: {
                createdAt: "desc",
            },

            select: {
                id: true,
                customerCode: true,
                firstName: true,
                lastName: true,
                phone: true,
                address: true,
                city: true,
                createdAt: true,
                _count: {
                    select: {
                        orders: true,
                    },
                },
            },
        }),
        prisma.customer.count({
            where: whereCondition,
        }),
    ]);

    return {
        customers,
        pagination: {
            totalCustomers,
            currentPage,
            pageLimit,
            totalPages: Math.ceil(totalCustomers / pageLimit),
        },
    };
};


