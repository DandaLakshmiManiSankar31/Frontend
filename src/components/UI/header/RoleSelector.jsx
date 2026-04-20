import React, { useState } from "react";
import { Dropdown, Card, Row, Col } from "antd";

// Import custom icons
import AdminTool from "../../../assets/icons/adminTool.png";
import FrontDeskIcon from "../../../assets/icons/FrontDeskTool.png";
import PhleboIcon from "../../../assets/icons/PhleboTool.png";
import TechnicianIcon from "../../../assets/icons/TechnicianTool.png";
import AccessionIcon from "../../../assets/icons/AccessionTool.png";
import DoctorIcon from "../../../assets/icons/DoctorTool.png";
import PharmacyIcon from "../../../assets/icons/PharmacyTool.png";

const RoleSelectorDropdown = () => {
  const [visible, setVisible] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);

  const roles = [
    { name: "Admin", icon: AdminTool },
    { name: "Front Desk", icon: FrontDeskIcon },
    { name: "Phlebo", icon: PhleboIcon },
    { name: "Technician", icon: TechnicianIcon },
    { name: "Accession", icon: AccessionIcon },
    { name: "Doctor", icon: DoctorIcon },
    { name: "Pharmacy", icon: PharmacyIcon },
  ];

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setVisible(false);
  };

  const roleMenu = (
    <Card
      style={{
        width: 350,
        boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
        borderRadius: "16px",
        border: "none",
        backgroundColor: "#ffffff",
      }}
      bodyStyle={{ padding: "16px" }}
    >
      <Row gutter={[8, 10]}>
        {roles.slice(0, 3).map((role) => (
          <Col span={8} key={role.name}>
            <Card
              onClick={() => handleRoleSelect(role)}
              hoverable
              style={{
                borderRadius: "8px",
                cursor: "pointer",
                border: "1px solid #f0f0f0",
                height: "35px",
                boxShadow: "none",
                backgroundColor: "#ffffff",
              }}
              bodyStyle={{
                padding: "8px 6px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                height: "100%",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                }}
              >
                <img
                  src={role.icon}
                  alt={role.name}
                  style={{ width: "20px", height: "20px" }}
                />
                <div
                  style={{
                    fontSize: "13px",
                    fontWeight: "500",
                    color: "#333333",
                  }}
                >
                  {role.name}
                </div>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[8, 10]} style={{ marginTop: "10px" }}>
        <Col span={12}>
          <Card
            onClick={() => handleRoleSelect(roles[3])}
            hoverable
            style={{
              borderRadius: "8px",
              cursor: "pointer",
              border: "1px solid #f0f0f0",
              height: "35px",
              boxShadow: "none",
              backgroundColor: "#ffffff",
            }}
            bodyStyle={{
              padding: "8px 6px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                gap: "6px",
              }}
            >
              <img
                src={roles[3].icon}
                alt={roles[3].name}
                style={{ width: "20px", height: "20px" }}
              />
              <div
                style={{
                  fontSize: "13px",
                  fontWeight: "500",
                  color: "#333333",
                }}
              >
                {roles[3].name}
              </div>
            </div>
          </Card>
        </Col>
        <Col span={12}>
          <Card
            onClick={() => handleRoleSelect(roles[4])}
            hoverable
            style={{
              borderRadius: "8px",
              cursor: "pointer",
              border: "1px solid #f0f0f0",
              height: "35px",
              boxShadow: "none",
              backgroundColor: "#ffffff",
            }}
            bodyStyle={{
              padding: "8px 6px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                gap: "6px",
              }}
            >
              <img
                src={roles[4].icon}
                alt={roles[4].name}
                style={{ width: "20px", height: "20px" }}
              />
              <div
                style={{
                  fontSize: "13px",
                  fontWeight: "500",
                  color: "#333333",
                }}
              >
                {roles[4].name}
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[8, 10]} style={{ marginTop: "10px" }}>
        <Col span={12}>
          <Card
            onClick={() => handleRoleSelect(roles[5])}
            hoverable
            style={{
              borderRadius: "8px",
              cursor: "pointer",
              border: "1px solid #f0f0f0",
              height: "35px",
              boxShadow: "none",
              backgroundColor: "#ffffff",
            }}
            bodyStyle={{
              padding: "8px 6px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                gap: "6px",
              }}
            >
              <img
                src={roles[5].icon}
                alt={roles[5].name}
                style={{ width: "20px", height: "20px" }}
              />
              <div
                style={{
                  fontSize: "13px",
                  fontWeight: "500",
                  color: "#333333",
                }}
              >
                {roles[5].name}
              </div>
            </div>
          </Card>
        </Col>
        <Col span={12}>
          <Card
            onClick={() => handleRoleSelect(roles[6])}
            hoverable
            style={{
              borderRadius: "8px",
              cursor: "pointer",
              border: "1px solid #f0f0f0",
              height: "35px",
              boxShadow: "none",
              backgroundColor: "#ffffff",
            }}
            bodyStyle={{
              padding: "8px 6px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                gap: "6px",
              }}
            >
              <img
                src={roles[6].icon}
                alt={roles[6].name}
                style={{ width: "20px", height: "20px" }}
              />
              <div
                style={{
                  fontSize: "13px",
                  fontWeight: "500",
                  color: "#333333",
                }}
              >
                {roles[6].name}
              </div>
            </div>
          </Card>
        </Col>
      </Row>
    </Card>
  );

  return (
    <Dropdown
      overlay={roleMenu}
      trigger={["click"]}
      visible={visible}
      onVisibleChange={setVisible}
      placement="bottomCenter"
      className=" h-8  rounded-md border border-[#DEE5E5] font-thin flex p-2 gap-1 justify-center items-center"
    >
      <Card
        style={{
          //   width: 150,
          cursor: "pointer",
          borderRadius: "8px",
          margin: "20px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
        }}
        bodyStyle={{ padding: "10px 12px" }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          {selectedRole ? (
            <img
              src={selectedRole.icon}
              alt={selectedRole.name}
              style={{ width: "18px", height: "18px" }}
            />
          ) : (
            <img
              src={AdminTool}
              alt="Default"
              style={{ width: "18px", height: "18px" }}
            />
          )}
          <span style={{ fontSize: "14px", fontWeight: 500 }}>
            {selectedRole ? selectedRole.name : "Select Role"}
          </span>
        </div>
      </Card>
    </Dropdown>
  );
};

export default RoleSelectorDropdown;
