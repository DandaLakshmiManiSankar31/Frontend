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
    justifyContent: "space-between",
    flex: 1,
    position: "relative",
  },
  title: {
    fontSize: 9,
    marginBottom: 10,
    fontWeight: "bold",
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
  },

  tableCell: { flex: 1, padding: 5, fontSize: 7 },
  testCell: {
    flex: 2,
    padding: 5,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    fontSize: 8,
  },
  smallCell: {
    width: 87,
    padding: 5,
    fontSize: 8,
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
    zIndex: -1,
    width: "100%",
    height: 100,
    objectFit: "contain",
    objectPosition: "center",
  },
  footerLogo: {
    objectFit: "contain",
    width: 60,
  },
  tableCellHeader: {
    flex: 1,
    paddingVertical: 5,
    textAlign: "left",
    paddingHorizontal: 3,
    fontSize:8
  },

  summaryRow: {
    flexDirection: "row",
   
    borderTopWidth: .3,
    borderTopColor: "#000",
    paddingVertical: 5,
  },
  summaryLabel: {
    flex: 5,
    textAlign: "right",
    paddingRight: 10,
    fontWeight: "bold",
    fontSize: 8,
    paddingTop:5
  },
});


const RevenueByDoctorPdf = ({
  data,
  decodedToken,
  dateRange,
  center_name,
  tableHeaderCells,
  apidata
}) => {
  const totalNetPay = parseFloat(apidata?.totalNetPay || 0).toFixed(2);
const totalDiscount = parseFloat(apidata?.totalDiscount || 0).toFixed(2);
const totalAmount = parseFloat(apidata?.totalAmount || 0).toFixed(2);

  return(
  <Document>
    <Page size="A4" orientation="landscape" style={styles.page}>
      <Image
        source={{ uri: `${imageURL}${decodedToken?.lab_profile}` }}
        style={styles.watermark}
        fixed
      />
      <View>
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
            {tableHeaderCells.map((header, i) => (
              <Text
                key={i}
                style={[
                  header === "Tests"
                    ? styles.testCell
                    : ["S No.", "MRP", "Discount", "Total"].includes(header)
                    ? styles.smallCell
                    : styles.tableCellHeader,
                  styles.boldText,
                ]}
              >
                {header}
              </Text>
            ))}
          </View>
          {data.map((record, index) => (
            <View key={index} style={styles.tableRow}>
              <Text style={styles.smallCell}>{index + 1}</Text>
              <Text style={styles.tableCell}>
  {[record.patient_name, record.patient_uid].join("\n")}
</Text>

              <Text style={styles.tableCell}>{record.registration_date}</Text>
              <Text style={styles.tableCell}>Dr. {record.doctor_name}</Text>
              <Text style={styles.testCell}>
                {record.test_names
                  .map((test, idx) => `${idx + 1}. ${test}`)
                  .join("\n")}
              </Text>
              <Text style={styles.smallCell}>Rs.{record.total_amt}</Text>
              <Text style={styles.smallCell}>Rs.{record.discount}</Text>
              <Text style={styles.smallCell}>Rs.{record.net_pay}</Text>
            </View>
          ))}
        </View>
        <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Overall Amount (Rs.) </Text>
              <Text style={styles.smallCell}>{`${totalNetPay}`}</Text>
              <Text style={styles.smallCell}>{`${totalDiscount}`}</Text>
              <Text style={styles.smallCell}>{`${totalAmount}`}</Text>
            </View>
      </View>
    </Page>
  </Document>
)};

export default RevenueByDoctorPdf;
