import React, { useEffect, useState } from 'react'
import { useApiRequest } from '../../../Api/GetRequest';
import { DEPARTMENT_AND_SUB_DEPT } from '../../../config';

const DepartmentPermissionForDoctor = ({ selectedPermissions, setSelectedPermissions }) => {

    const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
    const [allPermissions, setAllPermissions] = useState([]);
    const [expandedItems, setExpandedItems] = useState({});
    const [permissionGroups, setPermissionGroups] = useState([]);

    const {
        data: deptAndSubDept,
        loading,
        error,
    } = useApiRequest(DEPARTMENT_AND_SUB_DEPT, "GET", {}, authToken);

    const handlePermission = (value) => {
        // Check if the value is already in the selectedPermissions array
        if (selectedPermissions.includes(value)) {
            // If already selected, remove it
            setSelectedPermissions(prev => prev.filter(item => item !== value));
        } else {
            // If not selected, add it
            setSelectedPermissions(prev => [...prev, value]);
        }
    };

    const toggleExpanded = (val) => {
        setExpandedItems({
            ...expandedItems,
            [val]: !expandedItems[val],
        });
    };

    const handleParentWithSubitems = (parentItem) => {
        const parentVal = parentItem.subdept_uid;
        const subItemVals = parentItem.sub_dept.map((item) => item.subdept_uid);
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
            groupValues.push(item.subdept_uid);

            if (item.sub_dept) {
                item.sub_dept.forEach((subItem) => {
                    groupValues.push(subItem.subdept_uid);
                });
            }
        });

        const allSelected = groupValues.every((val) =>
            selectedPermissions.includes(val)
        );

        if (allSelected) {
            setSelectedPermissions(
                selectedPermissions.filter((val) => !groupValues.includes(val))
            );
        } else {
            const newSelections = groupValues.filter(
                (val) => !selectedPermissions.includes(val)
            );
            setSelectedPermissions([...selectedPermissions, ...newSelections]);
        }
    };

    const isGroupSelected = (groupItems) => {
        let allVals = [];

        groupItems.forEach((item) => {
            allVals.push(item.subdept_uid);

            if (item.sub_dept) {
                item.sub_dept.forEach((subItem) => {
                    allVals.push(subItem.subdept_uid);
                });
            }
        });

        return allVals.every((val) => selectedPermissions.includes(val));
    };

    const isParentItemSelected = (parentItem) => {
        const allVals = [
            parentItem.subdept_uid,
            ...parentItem.sub_dept.map((subItem) => subItem.subdept_uid),
        ];

        return allVals.every((val) => selectedPermissions.includes(val));
    };

    const handleSelectAll = (select) => {
        if (select) {
            setSelectedPermissions([...allPermissions]);
        } else {
            setSelectedPermissions([]);
        }
    };

    useEffect(() => {
        if (deptAndSubDept?.length) {
            setPermissionGroups(deptAndSubDept);
        }
    }, [deptAndSubDept])

    useEffect(() => {
        const collectAllPerms = (groups) => {
            const perms = [];

            groups.forEach((group) => {
                group.sub_dept.forEach((item) => {
                    perms.push(item.subdept_uid);
                });
            });

            return perms;
        };
        if (permissionGroups.length) {
            setAllPermissions(collectAllPerms(permissionGroups));
        }

    }, [permissionGroups]);

    return (
        <section className="p-4">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-semibold text-gray-700">
                    Assign Departments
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
                {permissionGroups.length > 0 && permissionGroups.map((group) => (
                    <div
                        key={group.dept_name}
                        className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm"
                    >
                        <div className="flex items-center mb-4 bg-cyan-50 py-2 px-1.5  rounded-lg">
                            <div
                                className="w-5 h-5 border border-gray-300 rounded-sm flex items-center justify-center cursor-pointer"
                                onClick={() => handleGroupSelection(group.sub_dept)}
                            >
                                {isGroupSelected(group.sub_dept) && (
                                    <span className="text-cyan-500 font-bold">✓</span>
                                )}
                            </div>
                            <div className="flex items-center ml-2">
                                <div className="w-0.5 h-4 bg-cyan-500 mr-2"></div>
                                <span className="text-gray-700 font-medium">{group.dept_name}</span>
                            </div>
                            <span className="ml-auto bg-cyan-500 text-white text-xs px-2 py-0.5 rounded-full">
                                {group.sub_dept.length}
                            </span>
                        </div>

                        <div className="flex flex-col gap-3 pl-3">
                            {group.sub_dept.map((item) => (
                                <div key={item.subdept_uid}>
                                    <div
                                        className="flex items-center cursor-pointer"
                                        onClick={() => {
                                            if (item.subItems) {
                                                handleParentWithSubitems(item);
                                            } else {
                                                handlePermission(item.subdept_uid);
                                            }
                                        }}
                                    >
                                        <div className="w-5 h-5 border border-gray-300 rounded-sm flex items-center justify-center">
                                            {item.subItems
                                                ? isParentItemSelected(item) && (
                                                    <span className="text-cyan-500 font-bold">✓</span>
                                                )
                                                : selectedPermissions.includes(item.subdept_uid) && (
                                                    <span className="text-cyan-500 font-bold">✓</span>
                                                )}
                                        </div>
                                        <span className="ml-2 text-gray-700">{item.subdept_name}</span>

                                        {item.subItems && (
                                            <span
                                                className="ml-auto text-cyan-500 cursor-pointer"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    toggleExpanded(item.subdept_uid);
                                                }}
                                            >
                                                {expandedItems[item.subdept_uid] ? (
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
                                                    key={subItem.subdept_uid}
                                                    className="flex items-center my-2 cursor-pointer"
                                                    onClick={() => handlePermission(subItem.subdept_uid)}
                                                >
                                                    <div className="w-4 h-4 border border-gray-300 rounded-sm flex items-center justify-center">
                                                        {selectedPermissions.includes(subItem.subdept_uid) && (
                                                            <span className="text-cyan-500 font-bold">✓</span>
                                                        )}
                                                    </div>
                                                    <span className="ml-2 text-gray-700 text-sm">
                                                        {subItem.subdept_name}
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
        </section>
    )
}

export default DepartmentPermissionForDoctor