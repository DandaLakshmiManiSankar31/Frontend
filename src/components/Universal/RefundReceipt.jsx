import React from "react";
import {
  Page,
  Text,
  View,
  Image,
  Document,
  StyleSheet,
  Font,
} from "@react-pdf/renderer";
// import Header from "../../assets/img/balaji-header.png";
import SudhaBorder from "../../assets/img/sudhafooter.png";
import LogoDark from "../../assets/img/report -footer-logo.png";
import Border from "../../assets/img/border-end.png";
import AndroidQr from "../../assets/playstore/qr-play-store.png";
import PlayStore from "../../assets/playstore/google-play.png";
import Ios from "../../assets/playstore/ios-store.png";
import BoldFont from "../../fonts/DM_Sans/static/DMSans_18pt-Bold.ttf";

const RefundReceipt = ({
  amountLabel,
  patient_details,
  refundTests,
  original_amount,
  paid_amount,
  cancellation_charge,
  refund_amount,
  barcode,
  Header,
  refundReason,
  balance
}) => {
  const currentDate = new Date().toLocaleString();

  const ones = [
    "Zero",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ];

  const tens = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];

  function numberToWords(num) {
    if (num < 20) {
      return ones[num];
    } else if (num < 100) {
      return (
        tens[Math.floor(num / 10)] +
        (num % 10 !== 0 ? " " + ones[num % 10] : "")
      );
    } else if (num < 1000) {
      return (
        ones[Math.floor(num / 100)] +
        " Hundred" +
        (num % 100 !== 0 ? " " + numberToWords(num % 100) : "")
      );
    } else if (num < 1000000) {
      return (
        numberToWords(Math.floor(num / 1000)) +
        " Thousand" +
        (num % 1000 !== 0 ? " " + numberToWords(num % 1000) : "")
      );
    } else if (num < 1000000000) {
      return (
        numberToWords(Math.floor(num / 1000000)) +
        " Million" +
        (num % 1000000 !== 0 ? " " + numberToWords(num % 1000000) : "")
      );
    } else {
      return "Number is too large to convert";
    }
  }

  // const netPay = documentData?.payment?.net_pay || 0;
  // const balance = documentData?.payment?.balance || 0;

  // const result = netPay - balance;

  let sNo = 0;
  // const amountLabel =
  //   paid_amount > cancellation_charge
  //     ? "Refund Amount :"
  //     : "Amount to be Collected:";

  return (
    <Document>
      <Page size={"A4"}>
        <Image source={Header} style={styles.header} fixed />
        <View style={styles.container}>
          <View>
            <View>
              <Text style={{ ...styles.textCenter, fontSize: 8 }}>
                -------- Original Copy --------
              </Text>

              <View style={[styles.billHeading, styles.mt10]}>
                <Text style={styles.heading}>Refund Bill</Text>
              </View>

              <View style={{ ...styles.basicDetailsContainer, borderWidth: 0 }}>
                <View style={styles.basicDetailsSubContainer}>
                  <View style={{ gap: 2, marginTop: 3 }}>
                    <Text style={styles.boldText}>Patient ID</Text>
                    <Text style={{ ...styles.boldText, marginTop: 15 }}>
                      Patient Name
                    </Text>
                    <Text style={styles.boldText}>Age/Gender </Text>
                    <Text style={styles.boldText}>Mobile No.</Text>
                  </View>
                  <View style={{ gap: 4 }}>
                    <Image source={barcode} style={styles.barCodeWidth} />
                    <Text style={styles.basicDetailsText}>
                      {patient_details?.patient_initial ||
                        patient_details?.patient_name?.split(" ")[0]}{" "}
                      {patient_details?.first_name}{" "}
                      {patient_details?.middle_name}{" "}
                      {patient_details?.last_name}
                    </Text>
                    <Text style={{ ...styles.basicDetailsText }}>
                      {patient_details?.age} Yrs. / {patient_details?.gender}
                    </Text>
                    <Text style={{ ...styles.basicDetailsText }}>
                      {patient_details?.mobile}
                    </Text>
                  </View>
                </View>
                <View style={{ width: "55%", gap: 3 }}>
                  <View style={{ marginTop: 4, gap: 1 }}>
                    <View style={styles.flex}>
                      <Text style={styles.boldText}>Receipt No.</Text>
                      <Text style={styles.basicDetailsText}> </Text>
                    </View>
                    <View style={[styles.flex, { flexWrap: "wrap" }]}>
                      <Text style={[styles.boldText, styles.widthForAddress]}>
                        Address
                      </Text>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.basicDetailsText}>
                          {patient_details?.street_address},{" "}
                          {patient_details?.city}, {patient_details?.district},{" "}
                          {patient_details?.state}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.flex}>
                      <Text style={[styles.boldText, styles.widthForAddress]}>
                        Date & Time{" "}
                      </Text>
                      <Text style={styles.basicDetailsText}>{currentDate}</Text>
                    </View>
                    {/* <View style={styles.flex}>
                      <Text style={[styles.boldText, styles.widthForAddress]}>
                        Mode of Payment
                      </Text>
                      <Text style={styles.basicDetailsText}>
                        Rs. {patient_details?.cash} (Cash) +{" "}
                        {patient_details?.upi} (Online)
                      </Text>
                    </View> */}
                  </View>
                </View>
              </View>

              <View style={[styles.tableRow, styles.mt10]}>
                <View style={[styles.sNoColumn, styles.tableHeader]}>
                  <Text style={styles.tableHeaderText}>S.No.</Text>
                </View>
                {/* <View style={[styles.testCodeColumns, styles.tableHeader]}>
                                <Text style={styles.tableHeaderText}>Test Code</Text>
                            </View> */}
                <View style={[styles.testNameColumn, styles.tableHeader]}>
                  <Text style={styles.tableHeaderText}>Test Name</Text>
                </View>
                <View style={[styles.priceColumn, styles.tableHeader]}>
                  <Text style={styles.tableHeaderText}>Price</Text>
                </View>
              </View>
              <View
                style={{
                  position: "absolute",
                  // Center horizontally
                  left: "20%",
                  top: "80%", // Center vertically
                  transform: "translate(-10%, -50%) rotate(-20deg)", // Center & rotate
                  width: "50%", // Ensure full row width
                  fontSize: 40, // Large enough for a watermark
                  fontWeight: "bold",
                  color: "red",
                  opacity: 0.1, // Light watermark effect
                  textAlign: "center",
                  zIndex: 1, // Send it behind the content
                  borderWidth: 2, // Add border
                  borderColor: "red", // Border color
                  padding: 10, // Spacing inside border
                  borderStyle: "solid", // Required for border in react-pdf
                }}
                fixed
              >
                <Text>CANCELLED</Text>
              </View>

              {refundTests?.map((item, index) => {
                sNo++;
                return (
                  <View style={styles.tableRow}>
                    <View style={styles.sNoColumn}>
                      <Text style={styles.basicDetailsText}>{sNo}</Text>
                    </View>
                    <View style={styles.testNameColumn}>
                      <Text style={styles.basicDetailsText}>
                        {item?.testname} - Cancelled
                      </Text>
                    </View>
                    <View style={styles.priceColumn}>
                      <Text style={styles.basicDetailsText}>
                        {item?.test_price} /-
                      </Text>
                    </View>
                  </View>
                );
              })}

              <Text style={[styles.basicDetailsText, styles.mt5]}>
                Reason For Refund : {refundReason}{" "}
              </Text>

              <View style={[styles.basicDetailsContainer, styles.mt10]}>
                <View style={styles.basicDetailsSubContainer}>
                  <View style={{ gap: 3 }}>
                    <Text style={styles.basicDetailsText}>
                      Original Test Amount :
                    </Text>
                    <Text style={styles.basicDetailsText}>
                      Previous Paid Amount :
                    </Text>
                    <Text style={styles.basicDetailsText}>
                      Total No. Of Tests Refunded :
                    </Text>
                  </View>
                  <View style={{ gap: 3 }}>
                    <Text style={styles.basicDetailsText}>
                      Rs. {original_amount} /-
                    </Text>
                    <Text style={styles.basicDetailsText}>
                      Rs. {paid_amount} /-
                    </Text>
                    <Text style={styles.basicDetailsText}>
                      {refundTests.length}
                    </Text>
                  </View>
                </View>

                <View style={styles.basicDetailsSubContainer}>
                  <View style={{ gap: 5 }}>
                    <View style={styles.flex}>
                      <Text style={styles.basicDetailsText}>
                        Cancellation Charge :
                      </Text>
                      <Text style={styles.basicDetailsText}>
                        Rs. {cancellation_charge} /-
                      </Text>
                    </View>
                    <View style={styles.flex}>
                      <Text style={styles.boldText}>Amount to be collected</Text>
                      <Text style={styles.boldText}>
                        Rs. {balance || 0} /-
                      </Text>
                    </View>
                    <View style={styles.flex}>
                      <Text style={styles.boldText}>Refund Amount</Text>
                      <Text style={styles.boldText}>
                        Rs. {refund_amount || 0} /-
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
            </View>

            <View style={{ marginTop: 25 }}>
              <Text style={{ ...styles.textCenter, fontSize: 8 }}>
                -------- Duplicate Copy --------
              </Text>

              <View style={[styles.billHeading, styles.mt10]}>
                <Text style={styles.heading}>Refund Bill</Text>
              </View>

              <View style={{ ...styles.basicDetailsContainer, borderWidth: 0 }}>
                <View style={styles.basicDetailsSubContainer}>
                  <View style={{ gap: 2, marginTop: 3 }}>
                    <Text style={styles.boldText}>Patient ID</Text>
                    <Text style={{ ...styles.boldText, marginTop: 15 }}>
                      Patient Name
                    </Text>
                    <Text style={styles.boldText}>Age/Gender</Text>
                    <Text style={styles.boldText}>Mobile No.</Text>
                  </View>
                  <View style={{ gap: 4 }}>
                    <Image source={barcode} style={styles.barCodeWidth} />
                    <Text style={styles.basicDetailsText}>
                      {patient_details?.patient_initial ||
                        patient_details?.patient_name?.split(" ")[0]}{" "}
                      {patient_details?.first_name}{" "}
                      {patient_details?.middle_name}{" "}
                      {patient_details?.last_name}
                    </Text>
                    <Text style={styles.basicDetailsText}>
                      {patient_details?.age} Yrs. / {patient_details?.gender}
                    </Text>
                    <Text style={styles.basicDetailsText}>
                      {patient_details?.mobile}
                    </Text>
                  </View>
                </View>
                `
                <View style={{ width: "55%", gap: 3 }}>
                  `
                  <View style={styles.flex}>
                    <Text style={styles.boldText}>Receipt No.</Text>
                  </View>
                  <View style={[styles.flex, { flexWrap: "wrap" }]}>
                    <Text style={[styles.boldText, styles.widthForAddress]}>
                      Address
                    </Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.basicDetailsText}>
                        {patient_details?.street_address},{" "}
                        {patient_details?.city}, {patient_details?.district},{" "}
                        {patient_details?.state}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.flex}>
                    <Text style={[styles.boldText, styles.widthForAddress]}>
                      Date & Time{" "}
                    </Text>
                    <Text style={styles.basicDetailsText}>{currentDate}</Text>
                  </View>
                  {/* <View style={styles.flex}>
                    <Text style={[styles.boldText, styles.widthForAddress]}>
                      Mode of Payment
                    </Text>
                    <Text style={styles.basicDetailsText}>
                      Rs. {patient_details?.cash} (Cash) +{" "}
                      {patient_details?.upi} (Online)
                    </Text>
                  </View> */}
                </View>
                {/* <View style={styles.basicDetailsSubContainer}>
                  <View style={{ marginTop: 4, gap: 1 }}>
                    <Text style={styles.boldText}>Receipt No.</Text>
                    <Text style={styles.boldText}>Address</Text>
                    <Text style={[styles.boldText, styles.mt10]}>
                      Date & Time
                    </Text>
                    <Text style={styles.boldText}>Mode of Payment</Text>
                  </View>
                  <View style={{ gap: 5 }}>
                    <View>
                      <Text style={styles.basicDetailsText}>{currentDate}</Text>
                      <Text
                        style={[
                          styles.basicDetailsText,
                          {
                            flexWrap: "wrap",
                            width: 190, // Ensures text doesn't overflow the container
                            maxWidth: "100%",
                          },
                        ]}
                        numberOfLines={2}
                        ellipsizeMode="tail" // Truncate if text is too long
                      >
                        {patient_details?.street_address}dsds klolpoirjf
                        kjsdklfjdsfo9 lokjgfouie{" "}
                        {patient_details?.street_address}
                      </Text>
                      <Text style={styles.basicDetailsText}>
                        {patient_details?.city}, {patient_details?.district},{" "}
                        {patient_details?.state}
                      </Text>
                    </View>
                    <Text style={styles.basicDetailsText}>{currentDate}</Text>
                    <Text style={styles.basicDetailsText}>Cash</Text>
                  </View>
                </View> */}
              </View>

              <View style={[styles.tableRow, styles.mt10]}>
                <View style={[styles.sNoColumn, styles.tableHeader]}>
                  <Text style={styles.tableHeaderText}>S.No.</Text>
                </View>
                {/* <View style={[styles.testCodeColumns, styles.tableHeader]}>
                                <Text style={styles.tableHeaderText}>Test Code</Text>
                            </View> */}
                <View style={[styles.testNameColumn, styles.tableHeader]}>
                  <Text style={styles.tableHeaderText}>Test Name</Text>
                </View>
                <View style={[styles.priceColumn, styles.tableHeader]}>
                  <Text style={styles.tableHeaderText}>Price</Text>
                </View>
              </View>
              <View
                style={{
                  position: "absolute",
                  // Center horizontally
                  left: "20%",
                  top: "80%", // Center vertically
                  transform: "translate(-10%, -50%) rotate(-20deg)", // Center & rotate
                  width: "50%", // Ensure full row width
                  fontSize: 40, // Large enough for a watermark
                  fontWeight: "bold",
                  color: "red",
                  opacity: 0.1, // Light watermark effect
                  textAlign: "center",
                  zIndex: 1, // Send it behind the content
                  borderWidth: 2, // Add border
                  borderColor: "red", // Border color
                  padding: 10, // Spacing inside border
                  borderStyle: "solid", // Required for border in react-pdf
                }}
                fixed
              >
                <Text>CANCELLED</Text>
              </View>

              {refundTests?.map((item, index) => {
                let sNo = 0;
                sNo++;
                return (
                  <View style={styles.tableRow}>
                    <View style={styles.sNoColumn}>
                      <Text style={styles.basicDetailsText}>{sNo}</Text>
                    </View>
                    <View style={styles.testNameColumn}>
                      <Text style={styles.basicDetailsText}>
                        {item?.testname} - Cancelled
                      </Text>
                    </View>
                    <View style={styles.priceColumn}>
                      <Text style={styles.basicDetailsText}>
                        {item?.test_price} /-
                      </Text>
                    </View>
                  </View>
                );
              })}

              <Text style={[styles.basicDetailsText, styles.mt5]}>
                Reason For Refund : {refundReason}{" "}
              </Text>

              <View style={[styles.basicDetailsContainer, styles.mt10]}>
                <View style={styles.basicDetailsSubContainer}>
                  <View style={{ gap: 3 }}>
                    <Text style={styles.basicDetailsText}>
                      Original Test Amount :
                    </Text>
                    <Text style={styles.basicDetailsText}>
                      Previous Paid Amount :
                    </Text>
                    <Text style={styles.basicDetailsText}>
                      Total No. Of Tests Refunded :
                    </Text>
                  </View>
                  <View style={{ gap: 3 }}>
                    <Text style={styles.basicDetailsText}>
                      Rs. {original_amount} /-
                    </Text>
                    <Text style={styles.basicDetailsText}>
                      Rs. {paid_amount} /-
                    </Text>
                    <Text style={styles.basicDetailsText}>
                      {refundTests.length}
                    </Text>
                  </View>
                </View>

                <View style={styles.basicDetailsSubContainer}>
                  <View style={{ gap: 5 }}>
                    <View style={styles.flex}>
                      <Text style={styles.basicDetailsText}>
                        Cancellation Charge :
                      </Text>
                      <Text style={styles.basicDetailsText}>
                        Rs. {cancellation_charge} /-
                      </Text>
                    </View>
                    <View style={styles.flex}>
                      <Text style={styles.boldText}>Amount to be collected</Text>
                      <Text style={styles.boldText}>
                        Rs. {balance} /-
                      </Text>
                    </View>
                    <View style={styles.flex}>
                      <Text style={styles.boldText}>Refund Amount</Text>
                      <Text style={styles.boldText}>
                        Rs. {refund_amount} /-
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
            </View>
          </View>

          <View fixed>
            <View style={styles.footerContainer}>
              <Image source={Border} />
              <View style={{ flexDirection: "row", marginTop: 10 }}>
                <View style={{ width: "33%" }}>
                  <Text
                    style={{ ...styles.basicDetailsText, textAlign: "left" }}
                    render={({ pageNumber, totalPages }) =>
                      `Page : ${pageNumber} / ${totalPages}`
                    }
                    fixed
                  />
                </View>
                <View style={{ flexDirection: "row", gap: 5, paddingLeft: 50 }}>
                  <Text style={styles.basicDetailsText}>Powered By : </Text>
                  <Image source={LogoDark} style={styles.footerLogo} />
                </View>
              </View>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    flex: 1,
    position: "relative",
    justifyContent: "space-between",
  },
  barCodeWidth: {
    width: 130,
    height: 30,
  },
  text: {
    fontSize: 12,
  },
  billHeading: {
    // backgroundColor: "#2E4450",
    borderRadius: 4,
    borderWidth: 1,
  },
  heading: {
    fontSize: 9,
    textAlign: "center",
    color: "black",
    fontWeight: "bold",
    paddingVertical: 4,
  },
  basicDetailsContainer: {
    paddingVertical: 5,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 0,
    gap: 10,
  },
  basicDetailsSubContainer: {
    flexDirection: "row",
    gap: 10,
    width: "50%",
  },
  tableRow: {
    flexDirection: "row",
  },
  tableHeader: {
    borderWidth: 1,
    // backgroundColor: "#2E4450",
    color: "#000000",
  },
  tableHeaderText: {
    color: "#000000",
    fontSize: 8,
    fontWeight: "700",
  },
  sNoColumn: {
    width: "8%",
    borderWidth: 0.5,
    borderColor: "#E2E3E3",
    padding: 5,
  },
  testCodeColumns: {
    width: "22%",
    borderWidth: 0.5,
    borderColor: "#E2E3E3",
    padding: 5,
  },
  testNameColumn: {
    width: "72%",
    borderWidth: 0.5,
    borderColor: "#E2E3E3",
    padding: 5,
  },
  priceColumn: {
    width: "20%",
    borderWidth: 0.5,
    borderColor: "#E2E3E3",
    padding: 5,
  },
  textCenter: {
    textAlign: "center",
  },
  mt10: {
    marginTop: 10,
  },
  basicDetailsText: {
    fontSize: 10,

    // width: 250,
  },
  tableText: {
    color: "#212121",
    fontSize: 8,
  },
  footerContainer: {
    // position: 'absolute',
    fontSize: 12,
    // bottom: 30,
    // left: 0,
    // right: 0,
    textAlign: "center",
    paddingHorizontal: 24,
    marginVertical: 5,
  },
  footerLogo: {
    objectFit: "contain",
    width: 60,
  },
  boldText: {
    fontWeight: "bold",
    fontSize: 10,
    fontFamily: "Oswald",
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
  flex: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 5,
  },
  columnWidth: {
    fontSize: 10,
    width: "75%",
    // marginTop: "10px",
  },
  header: {
    // objectFit: "contain",
    // height: 70,
    paddingTop: 15,
    marginBottom: 10,
  },
  mt5: {
    marginTop: 5,
  },
});

export default RefundReceipt;
