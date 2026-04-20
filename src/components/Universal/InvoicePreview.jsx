import React, { useState } from "react";
import {
  Page,
  Text,
  View,
  Document,
  StyleSheet,
  PDFViewer,
  Image,
} from "@react-pdf/renderer";
import invoiceHead from "../../assets/invoice/invoiceHead.png";
import { useLocation } from "react-router-dom";
import { CenterToLabInvoiceDetail } from "../../Api/GetRequest";
import { useSelector } from "react-redux";
// import { CenterToLabInvoiceDetail } from "../../Api/GetRequest";

// Styles
const styles = StyleSheet.create({
  page: {
    padding: 20,
    fontSize: 10,
    fontFamily: "Helvetica",
  },
  container: {
    display: "flex",
    flexDirection: "row",
    border: "1 solid #000",
    marginBottom: 10,
  },
  leftSection: {
    flex: 1,
    borderRight: "1 solid #000",
    padding: 10,
  },
  rightSection: {
    flex: 1,
    padding: 10,
  },
  field: {
    marginBottom: 4,
    fontSize: 10,
  },
  label: {
    fontWeight: "bold",
  },
  header: {
    marginBottom: 0,
    textAlign: "center",
  },
  headerText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#A21B4C",
  },
  contactInfo: {
    fontSize: 10,
    color: "#555",
  },
  section: {
    marginBottom: 5,
    borderStyle: "solid",
  },
  table: {
    display: "table",
    width: "auto",
    margin: "10px 0",
    borderStyle: "solid",
    borderWidth: 1,
    borderColor: "#ccc",
  },
  tableRow: {
    flexDirection: "row",
    borderBottom: 1,
    borderColor: "#ccc",
  },
  tableColHeader: {
    flex: 1,
    // borderStyle: "solid",
    // borderWidth: 1,
    // borderColor: "#ccc",
    textAlign: "center",
    fontWeight: "bold",
    padding: 5,
    fontSize: 10,
  },
  tableCol: {
    flex: 1,
    // borderStyle: "solid",
    // borderWidth: 1,
    // borderColor: "#ccc",
    textAlign: "center",
    padding: 5,
    fontSize: 10,
  },
  patientColHeader: {
    flex: 2, // Increased width for Patient ID & Name
    borderStyle: "solid",
    // borderWidth: 1,
    // borderColor: "#ccc",
    textAlign: "center",
    fontWeight: "bold",
    padding: 5,
    fontSize: 10,
  },
  patientCol: {
    flex: 2, // Increased width for Patient ID & Name
    // borderStyle: "solid",
    // borderWidth: 1,
    // borderColor: "#ccc",
    textAlign: "center",
    padding: 5,
    fontSize: 10,
  },
  SerialNo: {
    width: 20,
    // borderStyle: "solid",
    // borderWidth: 1,
    // borderColor: "#ccc",
    textAlign: "center",
    padding: 5,
  },
  footer: {
    marginTop: 20,
    fontSize: 10,
    textAlign: "right",
  },
  image: {
    width: "auto",
  },
  section1: {
    display: "flex",
    flexDirection: "row",
    marginBottom: 10,
    borderWidth: 1,
    padding: 2,
  },
  tableRowHeader: {
    flexDirection: "row",
    backgroundColor: "#eaeaea",
    // borderBottomStyle: "solid",
    // borderBottomWidth: 1,
    // borderBottomColor: "#000",
  },
  totalRow: {
    flexDirection: "row",
    // borderTopStyle: "solid",
    // borderTopWidth: 2,
    // borderTopColor: "#000",
    fontWeight: "bold",
  },
  totalText: {
    textAlign: "right",
    padding: 5,
    fontSize: 10,
    flex: 6, // Total row spans multiple columns for alignment
  },
  totalValue: {
    textAlign: "center",
    padding: 5,
    fontSize: 10,
    flex: 1,
  },
  nameOfTestColHeader: {
    flex: 2,
    // borderStyle: "solid",
    // borderWidth: 1,
    // borderColor: "#ccc",
    textAlign: "center",
    fontWeight: "bold",
    padding: 5,
    fontSize: 10,
  },
  nameOfTestCol: {
    flex: 2,
    // borderStyle: "solid",
    // borderWidth: 1,
    // borderColor: "#ccc",
    textAlign: "center",
    padding: 5,
    fontSize: 10,
  },
});

const InvoiceDocument = (props) => {
  const invoiceDetail = props?.invoiceDetail;

  const InvoiceDetails = invoiceDetail?.InvoiceDetails || {};
  const CenterDetails = invoiceDetail?.centerDetails || {};
  const PatientAndTestDetails = invoiceDetail?.patinetAndTestDetails || [];

  const totals = PatientAndTestDetails.reduce(
    (acc, patient) => {
      patient.testsDetails.forEach((test) => {
        acc.mrp += parseFloat(test.mrp);
        acc.discount += parseFloat(test.discount);
        acc.finalPrice += parseFloat(test.final_price);
      });
      return acc;
    },
    { mrp: 0, discount: 0, finalPrice: 0 }
  );

  return (
    <Document
      title={`${CenterDetails?.lab_name} Invoice -${InvoiceDetails.invoice_uid}`}
    >
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Image src={invoiceHead} style={styles.image} />
        </View>

        <View style={styles.table}>
          <View
            style={{
              textAlign: "center",
              fontSize: 12,
              fontWeight: "bold",
              backgroundColor: "#2E4450",
              color: "white",
              padding: 2,
            }}
          >
            <Text>Lab Invoice</Text>
          </View>
        </View>
        <View style={styles.tableRowHeader}>
          <Text style={styles.tableColHeader}>Customer Detail</Text>
          <Text style={styles.tableColHeader}>Invoice Detail</Text>
        </View>

        <View style={styles.container}>
          {/* Left Section */}
          <View style={styles.leftSection}>
            <Text style={styles.field}>
              <Text style={styles.label}>Lab Name: </Text>
              {CenterDetails?.lab_name}
            </Text>
            <Text style={styles.field}>
              <Text style={styles.label}>Contact Person: </Text>{" "}
              {CenterDetails?.contact_person_name}
            </Text>
            <Text style={styles.field}>
              <Text style={styles.label}>Contact no.: </Text>{" "}
              {CenterDetails?.phone}
            </Text>
            <Text style={styles.field}>
              <Text style={styles.label}>Email: </Text> {CenterDetails?.email}
            </Text>
            <Text style={styles.field}>
              <Text style={styles.label}>Address: </Text>{" "}
              {CenterDetails?.address}
            </Text>
          </View>

          {/* Right Section */}
          <View style={styles.rightSection}>
            <Text style={styles.field}>
              <Text style={styles.label}>Invoice Date: </Text>
              {InvoiceDetails.invoice_date}
            </Text>
            <Text style={styles.field}>
              <Text style={styles.label}>Invoice No.: </Text>
              {InvoiceDetails.invoice_uid}
            </Text>
            <Text style={styles.field}>
              <Text style={styles.label}>Due Date: </Text>
              {InvoiceDetails.due_date}
            </Text>
          </View>
        </View>

        {/* Invoice Table */}
        {/* <Text style={{ fontSize: 14, marginBottom: 10 }}>Invoice Details</Text> */}
        <View style={styles.table}>
          {/* Header Row */}
          <View style={styles.tableRowHeader}>
            <Text style={styles.SerialNo}>S. No.</Text>
            <Text style={styles.patientColHeader}>Patient ID & Name</Text>
            <Text style={styles.tableColHeader}>Reg Date</Text>
            <Text style={styles.patientColHeader}>Invoice Id.</Text>
            <Text style={styles.tableColHeader}>Name Of The Test</Text>
            <Text style={styles.tableColHeader}>MRP</Text>
            <Text style={styles.tableColHeader}>Discount</Text>
            <Text style={styles.tableColHeader}>Final MRP</Text>
          </View>
          {/* Dynamic Rows */}
          {PatientAndTestDetails.map((patient, patientIndex) => {
            const { PatientDetails, testsDetails } = patient;
            return (
              <React.Fragment key={patientIndex}>
                {testsDetails.map((test, testIndex) => (
                  <View
                    style={[styles.tableRow]}
                    key={`${patientIndex}-${testIndex}`}
                  >
                    <Text style={styles.SerialNo}>
                      {testIndex === 0 ? patientIndex + 1 : ""}
                    </Text>
                    <Text style={styles.patientCol}>
                      {testIndex === 0
                        ? `${PatientDetails?.patient_name}\n${PatientDetails?.patient_uid}`
                        : ""}
                    </Text>
                    <Text style={styles.tableCol}>
                      {testIndex === 0 ? PatientDetails?.Reg_Date : ""}
                    </Text>
                    <Text style={styles.patientCol}>
                      {testIndex === 0 ? InvoiceDetails?.invoice_uid : ""}
                    </Text>
                    <Text style={styles.tableCol}>{test.testname}</Text>
                    <Text style={styles.tableCol}>{test.mrp}</Text>
                    <Text style={styles.tableCol}>{test.discount}</Text>
                    <Text style={styles.tableCol}>{test.final_price}</Text>
                  </View>
                ))}
              </React.Fragment>
            );
          })}
          {/* Total Row */}
          <View style={styles.totalRow}>
            <Text style={styles.totalText}>Total:</Text>
            <Text style={styles.totalValue}>{totals.mrp.toFixed(2)}</Text>
            <Text style={styles.totalValue}>{totals.discount.toFixed(2)}</Text>
            <Text style={styles.totalValue}>
              {totals.finalPrice.toFixed(2)}
            </Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text>Thank you for choosing our services!</Text>
        </View>
      </Page>
    </Document>
  );
};

const InvoicePreview = () => {
  const location = useLocation();
  const labDetails = location.state;
  const authToken = useSelector((state) => state.userInfo?.data || null);
  const [invoiceDetail, setInvoiceDetail] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // useEffect(() => {
  //   if (labDetails?.invoice_uid) {
  //     setIsLoading(true);
  //     // Simulating calling CenterToLabInvoiceDetail as a function
  //     CenterToLabInvoiceDetail({
  //       token: authToken,
  //       setInvoiceDetail,
  //       setIsLoading,
  //       invoiceId: labDetails.invoice_uid,
  //     })
  //       .then(() => setIsLoading(false))
  //       .catch((err) => {
  //         console.error("Error fetching invoice details:", err);
  //         setIsLoading(false);
  //       });
  //   }
  // }, [labDetails, authToken]);

  if (!labDetails) {
    return <div>No data available to display.</div>;
  }
  if (isLoading) {
    return <div>IsLoadingggg</div>;
  }

  return (
    <>
      <PDFViewer width="100%" height="600px">
        <InvoiceDocument invoiceDetail={invoiceDetail} />
      </PDFViewer>
      <CenterToLabInvoiceDetail
        token={authToken}
        setInvoiceDetail={setInvoiceDetail}
        setIsLoading={setIsLoading}
        invoiceId={labDetails.invoice_uid}
      />
    </>
  );
};

export default InvoicePreview;
