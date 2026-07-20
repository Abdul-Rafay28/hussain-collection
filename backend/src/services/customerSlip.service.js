    import prisma from '../config/prisma.js';



    export const customerSlipService = async ({ orderId }) => {
        const order = await prisma.order.findUnique({
            where: {
                id: Number(orderId)
            },
            select: {
                id: true,
                quantity: true,
                deliveryDate: true,
                createdAt: true,

                customer: {
                    select: {
                        customerCode: true,
                    }
                },

                payment: {
                    select: {
                        totalAmount: true,
                        advanceAmount: true,
                        remainingAmount: true,
                    }
                }
            }
            
        });

        if (!order) {
            const error = new Error('Order not found!');
            error.statusCode = 404;
            throw error;
        }



        return order;
    }