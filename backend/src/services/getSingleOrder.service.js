import prisma from "../config/prisma.js"


export const getSingleOrderService = async ({ orderId }) => {
    const order = await prisma.order.findUnique({
        where: {
            id: Number(orderId),
        },
        include: {
            measurement: true,
            payment: true,
        },
    });

    if(!order){
        const error = new Error('Order not found!');
        error.statusCode = 404;
        throw error;
    }

    return order;

}