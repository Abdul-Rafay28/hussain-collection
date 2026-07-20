import prisma from "../config/prisma.js"

export const workSlipService = async ({ orderId }) => {
    const order = await prisma.order.findUnique({
        where: {
            id: Number(orderId),
        },
        select: {
            id: true,
            designInstructions: true,
            createdAt: true,
            deliveryDate: true,

            customer: {
                select: {
                    customerCode: true,
                    firstName: true,
                    lastName: true,
                }
            },

            measurement: {
                select: {
                    length: true,
                    shoulder: true,
                    chest: true,
                    waist: true,
                    hip: true,
                    sleeve: true,
                    collar: true,
                    armhole: true,
                    cuff: true,
                    thighs: true,
                    fly: true,
                    trouserLength: true,
                    bottomPancha: true,
                    shalwarLength: true,
                    kameezLength: true,
                    extraMeasurementNotes: true,
                }
            }

        }
    });

    if(!order){
        const error = new Error('Ordre not found!');
        error.statusCode = 404;
        throw error;
    }

    return order;

}