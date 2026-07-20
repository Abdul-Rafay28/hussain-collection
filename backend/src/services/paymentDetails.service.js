

export const paymentDetailsService = async ({ tx, payment, orderId }) => {
    const totalAmount = Number(payment.totalAmount);
    const advanceAmount = Number(payment.advanceAmount || 0);
    const remainingAmount = totalAmount - advanceAmount;

    let paymentStatus = "UNPAID";

    if (advanceAmount > 0 && remainingAmount > 0) {
        paymentStatus = "PARTIAL_PAID"

    }

    if (advanceAmount >= totalAmount) {
        paymentStatus = "PAID"
    }

    const savePaymentStatus = await tx.payment.create({
        data: {
            orderId: orderId,
            totalAmount: totalAmount,
            advanceAmount: advanceAmount,
            remainingAmount: remainingAmount,
            paymentStatus: paymentStatus,

        }

    })


    return savePaymentStatus;

}