export const calculateDobFromAge = (age) => {
    const currentDate = new Date();
    const yearOfBirth = currentDate.getFullYear() - age;
    
    // Ensure the date is always January 1st, in UTC format
    const dob = new Date(Date.UTC(yearOfBirth, 0, 1)); 
    
    return dob.toISOString().split("T")[0]; // Convert to YYYY-MM-DD
};