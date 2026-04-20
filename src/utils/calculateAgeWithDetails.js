export const calculateAgeWithDetails = (dob) => {
    const dobDate = new Date(dob);
    const today = new Date();

    const diffTime = today - dobDate;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const diffMonths = Math.floor(diffDays / 30.4375); // average month length
    const diffYears = Math.floor(diffMonths / 12);

    if (diffYears >= 1) {
        return { age: diffYears, type: "Years" };
    } else if (diffMonths >= 1) {
        return { age: diffMonths, type: "Months" };
    } else {
        return { age: diffDays, type: "Days" };
    }
};