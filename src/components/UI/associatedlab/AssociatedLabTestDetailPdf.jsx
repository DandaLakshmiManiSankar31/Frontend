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
    minWidth: 60,
  },
  tableCell: { flex: 1, padding: 5, minWidth: 10 },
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
  testId: {
    flex: 0,
    minWidth: 100,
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
const AssociatedLabTestDetailPdf = ({ data, decodedToken }) => {
  return (
    <Document>
      <Page size="A4" orientation="portrait" style={styles.page}>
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

          {/* Table Header */}
          <View style={styles.table}>
            <View style={[styles.tableRow, { backgroundColor: "#f0f0f0" }]}>
              {[
                "S No.",
                "Test Id",
                "Test Name",
                "Price",
                "Discount",
                "Final MRP",
              ].map((header, i) => (
                <Text
                  key={i}
                  style={[
                    header === "Tests"
                      ? styles.testCell
                      : ["S No.", "Price", "Discount", "Final MRP"].includes(
                          header
                        )
                      ? styles.smallCell
                      : ["Test Id"].includes(header)
                      ? styles.testId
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
                    {index + 1 ?? "N/A"}
                  </Text>
                  <Text style={[styles.testId, styles.text]}>
                    {record?.test_uid ?? "N/A"}
                  </Text>
                  <Text style={[styles.tableCell, styles.text]}>
                    {record?.test_name ?? "N/A"}
                  </Text>

                  {/* Tests Column: Ensure `record.Tests` is an array */}
                  {/* <View style={[styles.testCell, styles.testList]}>
                    {Array.isArray(record?.Tests) && record.Tests.length > 0 ? (
                      record.Tests.map((test, i) => (
                        <Text key={i} style={styles.text}>
                          {i + 1}. {test ?? "N/A"}
                        </Text>
                      ))
                    ) : (
                      <Text style={styles.text}>N/A</Text>
                    )}
                  </View> */}

                  <Text style={[styles.smallCell, styles.text]}>
                    Rs. {record?.test_price ?? 0}
                  </Text>
                  <Text style={[styles.smallCell, styles.text]}>
                    {!record?.discount
                      ? 0
                      : (record?.discount).includes("%")
                      ? record?.discount
                      : `Rs. ${record?.discount}`}
                  </Text>
                  <Text style={[styles.smallCell, styles.text]}>
                    Rs. {record?.final_price ?? 0}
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

              {/* <Text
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
                </Text> */}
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

export default AssociatedLabTestDetailPdf;
