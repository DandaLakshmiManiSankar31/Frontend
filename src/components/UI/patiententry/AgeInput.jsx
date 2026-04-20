import React from "react";
import Label from "../../styled/Label";

const AgeInput = ({ age, handleAgeChange }) => {

    return (
        <div >
            <Label title={"Age*"} />
            <div
                className="flex items-center h-12 px-2 border border-[#D9D9D9] rounded focus-within:border-[#15C2D5] focus-within:shadow-[0_0_1px_#15C2D5] hover:border-[#15C2D5] hover:shadow-[0_0_1px_#15C2D5]"
            >
                <input
                    type="number"
                    name="age"
                    placeholder="Enter Age"
                    className="flex-1 bg-transparent outline-none border-r text-sm"
                    value={age.age}
                    onChange={handleAgeChange}
                />
                <select
                    name="type"
                    value={age.type}
                    onChange={handleAgeChange}
                    className="ml-2 bg-transparent outline-none border-none text-sm cursor-pointer"
                >
                    <option value="year">Years</option>
                    <option value="month">Months</option>
                    <option value="day">Days</option>
                </select>
            </div>
        </div>
    );
};

export default AgeInput;
