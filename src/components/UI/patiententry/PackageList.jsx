import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { GET_PACKAGE_LIST } from "../../../config";
import { axiosInstance } from "@config/axiosconfig";
import { toast } from "react-toastify";
import { Tooltip } from "antd";

const Packages = styled.p`
  border-radius: 4px;
  background: #e8faff;
  padding: 8px 16px;
  white-space: nowrap;
  cursor: pointer;
`;

const PackageList = ({ selectedPackage, setSelecetedPackage }) => {
  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
  const [packages, setPackages] = useState([]);

  const getPackages = async () => {
    try {
      const { data } = await axiosInstance.get(GET_PACKAGE_LIST, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });
      setPackages(data.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (authToken) {
      getPackages();
    }
  }, [authToken]);

  return (
    <div className="flex gap-4 flex-wrap">
      {packages.map((pack) => {
        return (
          pack.is_active && (
            <Packages
              key={pack.package_uid}
              onClick={() => {
                setSelecetedPackage((prevData) => {
                  if (
                    prevData.some(
                      (item) => item.package_uid === pack.package_uid
                    )
                  ) {
                    toast.error("Package is already selected");
                    return prevData;
                  }

                  return [
                    ...prevData,
                    {
                      key: pack.package_name,
                      package_name: pack.package_name,
                      package_price: pack.package_price,
                      package_uid: pack.package_uid,
                      package_content: pack.package_content,
                      concession_applicable: pack.concession_applicable,
                    },
                  ];
                });
              }}
            >
              {pack.package_name}
            </Packages>
          )
        );
      })}
    </div>
  );
};

export default PackageList;
