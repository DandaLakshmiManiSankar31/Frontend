import React from "react";
import Wallet from "../../../assets/icons/wallet.svg";

const StatCardForWallet = (data) => {
  // console.log(JSON.stringify(data), "datadatadatadatadata");
  return (
    <div className="flex-grow flex justify-center items-center gap-4 shadow-md border-[1px] py-4 rounded-lg">
      <img src={Wallet} alt="Wallet Icon" />
      <div className="flex flex-col">
        <span className="gray-text">Due Amount: </span>
        <span className="text-red-600 text-2xl font-semibold">
          {
            // JSON.stringify(
            data.data && data.data.total_amt
              ? `₹ ${data.data.total_amt}`
              : "N/A"
            // )
          }
        </span>

        {/* <p>
          <span className="gray-text">Due Date: </span>
          <span>8-10-2024</span>
        </p> */}
      </div>
    </div>
  );
};

export default StatCardForWallet;
