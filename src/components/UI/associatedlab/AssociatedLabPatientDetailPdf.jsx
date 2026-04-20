/* eslint-disable react/prop-types */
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
import BoldFont from "../../../fonts/DM_Sans/static/DMSans_18pt-Bold.ttf";
import LogoDark from "../../../assets/img/report -footer-logo.png";
import { imageURL } from "../../../config";

Font.register({
  family: "Oswald",
  src: BoldFont,
  fontWeight: "bold",
});

// Define styles
const styles = StyleSheet.create({
  page: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    justifyContent: "space-between",
    flex: 1,
    position: "relative",
  },
  title: {
    fontSize: 8,
    textAlign: "center",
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
  tableCellHeader: {
    flex: 1,
    padding: 5,
  },
  tableCell: { flex: 1, padding: 5 },
  testCell: {
    flex: 2,
    padding: 5,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  smallCell: {
    flex: 0,
    minWidth: 60,
    padding: 5,
    textAlign: "center",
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
});

// PDF Document Component
const AssociatedLabPatientDetailPdf = ({
  data,
  decodedToken,
  dateRange,
  center_name,
  totalSAP,
  totalFinalAmount,
  totalDiscount,
}) => {
  return (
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

          {/* Table Header */}
          <View style={styles.table}>
            <View style={[styles.tableRow, { backgroundColor: "#f0f0f0" }]}>
              {[
                "S No.",
                "Patient ID",
                "Patient Name",
                "Reg Date",
                "Ref Doctor",
                "Tests",
                "MRP",
                "Discount",
                "Final MRP",
              ].map((header, i) => (
                <Text
                  key={i}
                  style={[
                    header === "Tests"
                      ? styles.testCell
                      : ["S No.", "MRP", "Discount", "Final MRP"].includes(
                          header
                        )
                      ? styles.smallCell
                      : styles.tableCellHeader,
                    styles.boldText,
                  ]}
                >
                  {header}
                </Text>
              ))}
            </View>

            {/* Table Data */}
            {Array.isArray(data) && data.length > 0 ? (
              data.map((record, index) => (
                <View key={index} style={styles.tableRow}>
                  <Text style={[styles.smallCell, styles.text]}>
                    {record?.S_No ?? "N/A"}
                  </Text>
                  <Text style={[styles.tableCell, styles.text]}>
                    {record?.Patient_ID ?? "N/A"}
                  </Text>
                  <Text style={[styles.tableCell, styles.text]}>
                    {record?.Patient_Name ?? "N/A"}
                  </Text>
                  <Text style={[styles.tableCell, styles.text]}>
                    {record?.Reg_Date ?? "N/A"}
                  </Text>
                  <Text style={[styles.tableCell, styles.text]}>
                    {record?.Ref_Doctor ?? "N/A"}
                  </Text>

                  {/* Tests Column: Ensure `record.Tests` is an array */}
                  <View style={[styles.testCell, styles.testList]}>
                    {Array.isArray(record?.Tests) && record.Tests.length > 0 ? (
                      record.Tests.map((test, i) => (
                        <Text key={i} style={styles.text}>
                          {i + 1}. {test ?? "N/A"}
                        </Text>
                      ))
                    ) : (
                      <Text style={styles.text}>N/A</Text>
                    )}
                  </View>

                  <Text style={[styles.smallCell, styles.text]}>
                    Rs. {record?.MRP ?? 0}
                  </Text>
                  <Text style={[styles.smallCell, styles.text]}>
                    Rs. {record?.Discount ?? 0}
                  </Text>
                  <Text style={[styles.smallCell, styles.text]}>
                    Rs. {record?.Final_MRP ?? 0}
                  </Text>
                </View>
              ))
            ) : (
              <View style={styles.tableRow}>
                <Text style={[styles.tableCell, styles.text]}>
                  No Data Available
                </Text>
              </View>
            )}

            <View style={styles.tableRow}>
              <View style={styles.smallCell}></View>
              <View style={styles.tableCell}></View>
              <View style={styles.tableCell}></View>
              <View style={styles.tableCell}></View>
              <View style={styles.tableCell}></View>

              <Text
                style={[styles.text, { textAlign: "right" }, styles.testCell]}
              >
                Total :{" "}
              </Text>

              <Text style={[styles.smallCell, styles.text]}>
                Rs. {totalSAP}
              </Text>
              <Text style={[styles.smallCell, styles.text]}>
                Rs. {totalDiscount}
              </Text>
              <Text style={[styles.smallCell, styles.text]}>
                Rs. {totalFinalAmount}
              </Text>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View fixed>
          <View style={styles.border}></View>
          <View style={{ flexDirection: "row" }}>
            <View style={{ width: "33%" }}>
              <Text
                style={{ ...styles.text, textAlign: "left" }}
                render={({ pageNumber, totalPages }) =>
                  `Page : ${pageNumber} / ${totalPages}`
                }
              />
            </View>
            <View
              style={{
                flexDirection: "row",
                gap: 5,
                paddingLeft: 50,
                alignItems: "center",
              }}
            >
              <Text style={styles.text}>Powered By : </Text>
              <Image source={LogoDark} style={styles.footerLogo} />
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
};
export default AssociatedLabPatientDetailPdf;
