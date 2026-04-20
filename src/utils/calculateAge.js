export const calculateAge = (dob) => {
    const selectedDate = new Date(dob);
    const currentDate = new Date();
    let calculatedAge = currentDate.getFullYear() - selectedDate.getFullYear();
    const monthDiff = currentDate.getMonth() - selectedDate.getMonth();
    const dayDiff = currentDate.getDate() - selectedDate.getDate();

    if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
      calculatedAge--;
    }

    return calculatedAge;
  };