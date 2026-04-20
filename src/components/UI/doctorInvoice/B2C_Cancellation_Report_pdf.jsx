import React from "react";
import {
  Document,
  Font,
  Image,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import { imageURL } from "../../../config";
import BoldFont from "../../../fonts/DM_Sans/static/DMSans_18pt-Bold.ttf";

Font.register({
  family: "Oswald",
  src: BoldFont,
  fontWeight: "bold",
});

const styles = StyleSheet.create({
  page: {
    paddingHorizontal: 10,
    paddingVertical: 10,
    flex: 1,
    position: "relative",
  },
  table: {
    display: "table",
    width: "100%",
    borderCollapse: "collapse",
    marginTop: 10,
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#ededed",
    fontSize: 8,
  },
  tableRow2: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#ededed",
    fontSize: 8,
    marginRight: 10,
  },
  tableCell: { flex: 1, padding: 5, fontSize: 7 },
  smallCell: {
    padding: 5,
    fontSize: 8,
    flex: 1,
  },
  text: {
    fontSize: 8,
  },
  boldText: {
    fontSize: 8,
    fontWeight: "bold",
    fontFamily: "Oswald",
  },
  flexJustifyBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  border: {
    backgroundColor: "#2E4450",
    width: "100%",
    height: 8,
    marginVertical: 5,
  },
  flex: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  labName: {
    fontSize: 15,
    fontWeight: "bold",
    fontFamily: "Oswald",
  },
  logo: {
    height: 50,
    objectFit: "contain",
  },
  watermark: {
    position: "absolute",
    top: 300,
    opacity: 0.04,
    width: "100%",
    height: 100,
    objectFit: "contain",
    objectPosition: "center",
  },
  summaryRow: {
    flexDirection: "row",
    borderTopWidth: 0.3,
    borderTopColor: "#000",
    paddingVertical: 5,
  },
  summaryLabel: {
    flex: 5,
    textAlign: "right",
    paddingRight: 80,
    fontWeight: "bold",
    fontSize: 8,
    paddingTop: 5,
  },
  testCell: {
    paddingRight: 40,
  },
  watermark: {
    position: "absolute",
    top: 300,
    opacity: 0.04,
    zIndex: -1,
    width: "100%",
    height: 100,
    objectFit: "contain",
    objectPosition: "center",
  },
});

const getPaymentModeText = (paymentMode) => {
  if (!paymentMode) return "No Payment";
  const cash = paymentMode?.CASH || 0;
  const online = paymentMode?.ONLINE || 0;

  if (cash > 0 && online > 0) return `CASH & ONLINE: ${cash} + ${online}`;
  if (cash > 0) return `CASH: ${cash}`;
  if (online > 0) return `ONLINE: ${online}`;
  return "No Payment";
};

const B2C_Cancellation_Report_pdf = ({
  refundReport = [],
  decodedToken,
  dateRange,
  center_name, 
}) => {
  const totalNetPay = refundReport
    .reduce((sum, item) => sum + (item.net_pay || 0), 0)
    .toFixed(2);
  const totalDiscount = refundReport
    .reduce((sum, item) => sum + (item.discount || 0), 0)
    .toFixed(2);
  const totalAmount = refundReport
    .reduce((sum, item) => sum + (item.net_pay || 0), 0)
    .toFixed(2);

  return (
    <Document>
      <Page size="A4" orientation="landscape" style={styles.page}>
        <Image
          source={{ uri: `${imageURL}${decodedToken?.lab_profile}` }}
          style={styles.watermark}
          fixed
        />
        <View style={styles.flexJustifyBetween}>
          <View style={styles.flex}>
            <Image
              source={{ uri: `${imageURL}${decodedToken?.lab_profile}` }}
              style={styles.logo}
            />
            <View>
              <Text style={styles.labName}>{decodedToken?.lab_name}</Text>
              <Text style={styles.text}>
                {decodedToken?.address}, {decodedToken?.district},{" "}
                {decodedToken?.state}, {decodedToken?.pincode}
              </Text>
            </View>
          </View>
          <View>
            <Text style={styles.boldText}>Email : {decodedToken?.email}</Text>
            <Text style={styles.boldText}>Phone : {decodedToken?.phone}</Text>
          </View>
        </View>
        <View style={styles.border}></View>
        <View style={styles.flexJustifyBetween}>
          <Text style={styles.boldText}>For the Center : {center_name}</Text>
          <Text style={styles.boldText}>From : {dateRange}</Text>
        </View>

        <View style={styles.table}>
          <View style={[styles.tableRow, { backgroundColor: "#f0f0f0" }]}>
            {[
              "S No.",
              "Patient ID & Name",

              "Attendant",
              "Test Names",
              "Payment Detail",
              "Cancellation Detail",
            ].map((header, i) => (
              <Text key={i} style={[styles.tableCell, styles.boldText]}>
                {header}
              </Text>
            ))}
          </View>

          {refundReport.map((record, index) => (
            <View key={index} style={styles.tableRow2}>
              <Text style={styles.smallCell}>{index + 1}</Text>
              <View style={styles.tableCell}>
                <Text>{record.patient_uid || "N/A"}</Text>
                <Text>{record.patient_name || "N/A"}</Text>
              </View>

              <Text style={styles.tableCell}>{record.attendant || "N/A"}</Text>
              <Text style={styles.testCell}>
                {Array.isArray(record.test_names) &&
                record.test_names.length > 0
                  ? record.test_names
                      .map((test, i) => `${i + 1}. ${test}`)
                      .join("\n")
                  : "N/A"}
              </Text>

              <Text style={styles.tableCell}>
                Net Payable Amount: Rs. {record.net_pay ?? 0}
                {"\n"}
                Balance Amount: Rs. {record.balance ?? 0}
                {"\n"}
                Paid Amount: {getPaymentModeText(record.payment_mode)}
                {"\n"}
                Home Charges: Rs. {record.home_charges ?? 0}
                {"\n"}
                E-Locker: Rs. {record.e_locker_fee ?? 0}
                {"\n"}
                Total Order Value: Rs. {record.net_pay ?? 0}
                {"\n"}
                Discount: Rs. {record.discount ?? 0}
                {"\n"}
              </Text>
              <View style={styles.tableCell}>
                <Text> Refund Amount:{record.refund_amount ?? 0}</Text>
                <Text> Refund Reason: {record.refund_reason || "N/A"}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Overall Amount (Rs.) </Text>
          <Text style={styles.smallCell}>{totalNetPay}</Text>
          <Text style={styles.smallCell}>{totalDiscount}</Text>
          <Text style={styles.smallCell}>{totalAmount}</Text>
        </View> */}
      </Page>
    </Document>
  );
};

export default B2C_Cancellation_Report_pdf;

