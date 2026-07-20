import prisma from "../config/prisma.js"

export const singleCustomerService = async ({ customerId }) => {

    const customerData = await prisma.customer.findUnique({
        where: {
            id: Number(customerId)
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

            orders: {
                orderBy: {
                    createdAt: 'desc'
                },
                select: {
                    id: true,
                    dressType: true,
                    quantity: true,
                    fabricColor: true,
                    designInstructions: true,
                    status: true,
                    deliveryDate: true,
                    measurement: true,
                    payment: true,


                }
            }
        }
    });

    if(!customerData){
        const error = new Error('Customer not found')
        error.statusCode = 404;
        throw error;
    }

    return customerData;


    

}