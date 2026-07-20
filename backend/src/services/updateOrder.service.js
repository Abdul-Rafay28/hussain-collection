import prisma from "../config/prisma.js";

export const updateOrderService = async ({ orderId, order, measurement, payment }) => {
    const existingOrder = await prisma.order.findUnique({
        where: {
            id: Number(orderId),
        },
    });

    if (!existingOrder) {
        const error = new Error("Order not found!");
        error.statusCode = 404;
        throw error;
    }

    const totalAmount = Number(payment.totalAmount);
    const advanceAmount = Number(payment.advanceAmount || 0);
    const remainingAmount = totalAmount - advanceAmount;

    if (advanceAmount > totalAmount) {
        const error = new Error("Advance amount cannot be greater than total amount");
        error.statusCode = 400;
        throw error;
    }

    let paymentStatus = "UNPAID";

    if (advanceAmount > 0 && remainingAmount > 0) {
        paymentStatus = "PARTIAL_PAID";
    }

    if (advanceAmount >= totalAmount) {
        paymentStatus = "PAID";
    }

    const result = await prisma.$transaction(async (tx) => {
        await tx.order.update({
            where: {
                id: Number(orderId),
            },
            data: {
                dressType: order.dressType,
                quantity: Number(order.quantity),
                fabricColor: order.fabricColor,
                designInstructions: order.designInstructions,
                status: order.status,
                deliveryDate: order.deliveryDate ? new Date(order.deliveryDate) : null,
            },
        });

        await tx.measurement.update({
            where: {
                orderId: Number(orderId),
            },
            data: {
                length: measurement.length,
                shoulder: measurement.shoulder,
                chest: measurement.chest,
                waist: measurement.waist,
                hip: measurement.hip,
                sleeve: measurement.sleeve,
                collar: measurement.collar,
                armhole: measurement.armhole,
                cuff: measurement.cuff,
                trouserLength: measurement.trouserLength,
                bottomPancha: measurement.bottomPancha,
                shalwarLength: measurement.shalwarLength,
                kameezLength: measurement.kameezLength,
                thighs: measurement.thighs,
                fly: measurement.fly,
                extraMeasurementNotes: measurement.extraMeasurementNotes,
            },
        });

        await tx.payment.update({
            where: {
                orderId: Number(orderId),
            },
            data: {
                totalAmount,
                advanceAmount,
                remainingAmount,
                paymentStatus,
            },
        });

        const updatedOrder = await tx.order.findUnique({
            where: {
                id: Number(orderId),
            },
            include: {
                customer: true,
                measurement: true,
                payment: true,
            },
        });

        return updatedOrder;
    });

    return result;
};