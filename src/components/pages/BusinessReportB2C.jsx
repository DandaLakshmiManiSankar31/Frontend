import { Layout } from "antd";
import TotalCollectionReport from "../UI/businessReport/TotalCollectionReport";
import PatientVolumeReport from "../UI/businessReport/PatientVolumeReport";
import RevenueByDoctorReport from "../UI/businessReport/RevenueByDoctorReport";
import RevenueByTestTypeReport from "../UI/businessReport/RevenueByTestType";

const { Content } = Layout;

const BuissnessReportB2C = () => {
  return (
    <Layout>
      <Content style={{ padding: "20px", backgroundColor: "white" }}>
        <div className="space-y-5">
          <TotalCollectionReport />
          <PatientVolumeReport />
          <RevenueByDoctorReport />

          {/* <RevenueByTestTypeReport /> */}
        </div>
      </Content>
    </Layout>
  );
};

export default BuissnessReportB2C;
