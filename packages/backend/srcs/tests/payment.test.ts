import { Decimal } from 'decimal.js';
// This is a conceptual test. We would need to mock prisma.
// For now, this serves as a placeholder for the logic.

describe('Payment Allocation Logic', () => {
  it('should allocate payment to fee, then interest, then principal', () => {
    // Mock data
    const schedule = {
      lateFeeApplied: new Decimal(50),
      paidLateFee: new Decimal(0),
      accruedInterest: new Decimal(100),
      paidInterest: new Decimal(0),
      principalDue: new Decimal(1000),
      paidPrincipal: new Decimal(0),
    };

    let paymentAmount = new Decimal(200);

    // 1. Settle late fees
    const unpaidLate = schedule.lateFeeApplied.minus(schedule.paidLateFee);
    const toFees = Decimal.min(paymentAmount, unpaidLate);
    schedule.paidLateFee = schedule.paidLateFee.plus(toFees);
    paymentAmount = paymentAmount.minus(toFees);

    // 2. Settle interest
    const unpaidInterest = schedule.accruedInterest.minus(schedule.paidInterest);
    const toInterest = Decimal.min(paymentAmount, unpaidInterest);
    schedule.paidInterest = schedule.paidInterest.plus(toInterest);
    paymentAmount = paymentAmount.minus(toInterest);

    // 3. Settle principal
    const unpaidPrincipal = schedule.principalDue.minus(schedule.paidPrincipal);
    const toPrincipal = Decimal.min(paymentAmount, unpaidPrincipal);
    schedule.paidPrincipal = schedule.paidPrincipal.plus(toPrincipal);
    paymentAmount = paymentAmount.minus(toPrincipal);

    // Assertions
    expect(schedule.paidLateFee.equals(50)).toBe(true);
    expect(schedule.paidInterest.equals(100)).toBe(true);
    expect(schedule.paidPrincipal.equals(50)).toBe(true);
    expect(paymentAmount.isZero()).toBe(true);
  });
});
