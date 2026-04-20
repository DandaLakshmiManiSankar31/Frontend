import React from "react";

const Label = ({ title, htmlFor }) => {
  if (title.includes("*")) {
    const parts = title.split("*");

    return (
      <>
        <label
          htmlFor={htmlFor}
          className="text-[#4E4E4E] text-sm ps-2 whitespace-nowrap"
        >
          {parts[0]}
          <span className="text-red-500">*</span>
          {parts[1]}
        </label>{" "}
        <br />
      </>
    );
  }

  return (
    <>
      <label
        htmlFor={htmlFor}
        className="text-[#4E4E4E] text-sm ps-2 whitespace-nowrap"
      >
        {title}
      </label>{" "}
      <br />
    </>
  );
};

export default Label;
