import React, { useState, useEffect } from "react";
import { UpOutlined, RightOutlined } from "@ant-design/icons";

const PermissionsManager = ({
  handlePermission,
  selectedPermissions,
  setSelectedPermissions,
}) => {
  const [allPermissions, setAllPermissions] = useState([]);
  const [expandedItems, setExpandedItems] = useState({});

  const permissionGroups = [
    {
      title: "Lab Management",
      code: "05",
      items: [
        { key: "Doctor Directory", val: "doctor_directory" },
        { key: "Lab User Management", val: "lab_user_management" },
        { key: "Lab Signatories", val: "lab_signatories" },
        { key: "Test & Parameter List", val: "test-and-parameter-list" },
        { key: "Packages", val: "packages" },
      ],
    },
    {
      title: "Patients",
      code: "04",
      items: [
        { key: "Registered Patients", val: "view-registered-patient-details" },
        {
          key: "Edit Bookings",
          val: "edit-booking",
          subItems: [
            { key: "Edit Patient Details", val: "edit-patient-details" },
            { key: "Modify Tests", val: "modify-tests" },
            { key: "Cancel Booking", val: "cancel-booking" }
          ]
        },
        { key: "Publish Report", val: "published-report" },
        { key: "Modify Report Timing", val: "modify-report-timing" },
        { key: "Add Patient", val: "add-patient" },
        {
          key: "Billing & Transactions",
          val: "transactions",
          subItems: [
            { key: "Transactions History", val: "transactions-history" },
            { key: "Outstanding Payment", val: "outstanding-payment" },
          ],
        },
      ],
    },
    {
      title: "Business Report",
      code: "02",
      items: [
        { key: "B2C Business Report", val: "b2c-business-report" },
        { key: "B2B Business Report", val: "b2b-business-report" },
      ],
    },
    {
      title: "Phlebotomist",
      code: "03",
      items: [
        { key: "Sample Tracker", val: "sample-tracker" },
        { key: "Phlebotomist Directory", val: "phlebotomist-directory" },
        { key: "Phlebotomy Task Log", val: "phlebotomy-task-log" },
      ],
    },
    {
      title: "Accession Department",
      code: "01",
      items: [
        { key: "Accession Department", val: "accession-department" },
        // { key: "Incomplete Sample", val: "incomplete-sample" },
        // { key: "Rejected Sample", val: "rejected-sample" },
      ],
    },
    {
      title: "Report Entry",
      code: "01",
      items: [{ key: "Report Entry", val: "report" }],
    },
    {
      title: "B2B Labs",
      code: "02",
      items: [
        { key: "Center Labs", val: "center-labs" },
        { key: "Associate Labs", val: "associated-labs" },
      ],
    },
    {
      title: "Bar Code Management",
      code: "01",
      items: [{ key: "Generate Bar Code", val: "generate-bar-code" }],
    },
  ];

  const toggleExpanded = (val) => {
    setExpandedItems({
      ...expandedItems,
      [val]: !expandedItems[val],
    });
  };

  useEffect(() => {
    const collectAllPerms = (groups) => {
      const perms = [];

      groups.forEach((group) => {
        group.items.forEach((item) => {
          perms.push(item.val);

          if (item.subItems) {
            item.subItems.forEach((subItem) => {
              perms.push(subItem.val);
            });
          }
        });
      });

      return perms;
    };

    setAllPermissions(collectAllPerms(permissionGroups));
  }, []);

  const handleParentWithSubitems = (parentItem) => {
    const parentVal = parentItem.val;
    const subItemVals = parentItem.subItems.map((item) => item.val);
    const allVals = [parentVal, ...subItemVals];

    const allSelected = allVals.every((val) =>
      selectedPermissions.includes(val)
    );

    if (allSelected) {
      setSelectedPermissions(
        selectedPermissions.filter((val) => !allVals.includes(val))
      );
    } else {
      const newSelections = allVals.filter(
        (val) => !selectedPermissions.includes(val)
      );
      setSelectedPermissions([...selectedPermissions, ...newSelections]);
    }
  };

  const handleGroupSelection = (groupItems) => {
    let groupValues = [];

    groupItems.forEach((item) => {
      groupValues.push(item.val);

      if (item.subItems) {
        item.subItems.forEach((subItem) => {
          groupValues.push(subItem.val);
        });
      }
    });

    const allSelected = groupValues.every((val) =>
      selectedPermissions?.includes(val)
    );

    if (allSelected) {
      setSelectedPermissions(
        selectedPermissions.filter((val) => !groupValues?.includes(val))
      );
    } else {
      const newSelections = groupValues.filter(
        (val) => !selectedPermissions?.includes(val)
      );
      setSelectedPermissions([...selectedPermissions, ...newSelections]);
    }
  };

  const isGroupSelected = (groupItems) => {
    let allVals = [];

    groupItems.forEach((item) => {
      allVals.push(item.val);

      if (item.subItems) {
        item.subItems.forEach((subItem) => {
          allVals.push(subItem.val);
        });
      }
    });

    return allVals.every((val) => selectedPermissions?.includes(val));
  };

  const isParentItemSelected = (parentItem) => {
    const allVals = [
      parentItem.val,
      ...parentItem.subItems.map((item) => item.val),
    ];

    return allVals.every((val) => selectedPermissions?.includes(val));
  };

  const handleSelectAll = (select) => {
    if (select) {
      setSelectedPermissions([...allPermissions]);
    } else {
      setSelectedPermissions([]);
    }
  };

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-700">
          Assign Modules / Permissions{" "}
        </h1>
        <div className="flex gap-3">
          <input
            type="button"
            value="Select All"
            onClick={() => handleSelectAll(true)}
            className="px-3 py-2 bg-cyan-500 text-white text-xs rounded-md hover:bg-cyan-600 cursor-pointer"
          />
          <input
            type="button"
            value="Deselect All"
            onClick={() => handleSelectAll(false)}
            className="px-3 py-2 bg-gray-200 text-gray-700 text-xs rounded-md hover:bg-gray-300 cursor-pointer"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {permissionGroups.map((group) => (
          <div
            key={group.title}
            className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm"
          >
            <div className="flex items-center mb-4 bg-cyan-50 py-2 px-1.5  rounded-lg">
              <div
                className="w-5 h-5 border border-gray-300 rounded-sm flex items-center justify-center cursor-pointer"
                onClick={() => handleGroupSelection(group.items)}
              >
                {isGroupSelected(group.items) && (
                  <span className="text-cyan-500 font-bold">✓</span>
                )}
              </div>
              <div className="flex items-center ml-2">
                <div className="w-0.5 h-4 bg-cyan-500 mr-2"></div>
                <span className="text-gray-700 font-medium">{group.title}</span>
              </div>
              <span className="ml-auto bg-cyan-500 text-white text-xs px-2 py-0.5 rounded-full">
                {group.code}
              </span>
            </div>

            <div className="flex flex-col gap-3 pl-3">
              {group.items.map((item) => (
                <div key={item.val}>
                  <div
                    className="flex items-center cursor-pointer"
                    onClick={() => {
                      if (item.subItems) {
                        handleParentWithSubitems(item);
                      } else {
                        handlePermission(item.val);
                      }
                    }}
                  >
                    <div className="w-5 h-5 border border-gray-300 rounded-sm flex items-center justify-center">
                      {item.subItems
                        ? isParentItemSelected(item) && (
                          <span className="text-cyan-500 font-bold">✓</span>
                        )
                        : selectedPermissions?.includes(item.val) && (
                          <span className="text-cyan-500 font-bold">✓</span>
                        )}
                    </div>
                    <span className="ml-2 text-gray-700">{item.key}</span>

                    {item.subItems && (
                      <span
                        className="ml-auto text-cyan-500 cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleExpanded(item.val);
                        }}
                      >
                        {expandedItems[item.val] ? (
                          <UpOutlined />
                        ) : (
                          <RightOutlined />
                        )}
                      </span>
                    )}
                  </div>

                  {item.subItems && expandedItems[item.val] && (
                    <div className="ml-6 mt-2 pl-3 border-l-2 border-cyan-100">
                      {item.subItems.map((subItem) => (
                        <div
                          key={subItem.val}
                          className="flex items-center my-2 cursor-pointer"
                          onClick={() => handlePermission(subItem.val)}
                        >
                          <div className="w-4 h-4 border border-gray-300 rounded-sm flex items-center justify-center">
                            {selectedPermissions.includes(subItem.val) && (
                              <span className="text-cyan-500 font-bold">✓</span>
                            )}
                          </div>
                          <span className="ml-2 text-gray-700 text-sm">
                            {subItem.key}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PermissionsManager;
