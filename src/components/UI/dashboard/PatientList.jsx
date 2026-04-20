import React from "react";

const formatDate = (timestamp) => {
  // Parse the timestamp string into a Date object
  const date = new Date(timestamp);

  // Define months array for formatting
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  // Format date
  const formattedDate = `${
    months[date?.getMonth()]
  } ${date?.getDate()}, ${date?.getFullYear()}`;

  // Format time in 12-hour format
  let hours = date?.getHours();
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  hours = hours ? hours : 12; // 12-hour clock, so 0 becomes 12
  const minutes = date?.getMinutes();
  const formattedTime = `${hours}:${
    minutes < 10 ? "0" + minutes : minutes
  } ${ampm}`;

  return { date: formattedDate, time: formattedTime };
};

const getInitials = (name) => {
  // Split the name by spaces
  const nameParts = name?.split(" ");

  // Skip the first part (salutation) if it exists
  const startIndex =
    nameParts[0] === "Miss" ||
    nameParts[0] === "Mr." ||
    nameParts[0] === "Mrs." ||
    nameParts[0] === "Ms."
      ? 1
      : 0;

  // Extract the first letter of each word
  const initials = nameParts
    ?.slice(startIndex) // Skip the salutation if present
    ?.map((part) => part?.charAt(0)) // Get the first letter of each part
    ?.join(""); // Join the letters together

  return initials;
};

const PatientList = ({ patientData }) => {
  const { date, time } = formatDate(patientData?.created_at);
  const initials = getInitials(patientData?.patient_name);

  return (
    <div className="flex gap-6">
      <div className="named-logo">{initials}</div>
      <div>
        <p>{patientData?.patient_name}</p>
        <div className="gray-text">
          <span>{date} • </span>
          <span>{time} • </span>
          {/* <span> Tests</span> */}
        </div>
      </div>
    </div>
  );
};

export default PatientList;
