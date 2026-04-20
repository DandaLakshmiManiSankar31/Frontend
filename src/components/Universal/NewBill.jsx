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
// import SudhaHeader from "../../assets/img/sudha-header.png";
import SudhaBorder from "../../assets/img/sudhafooter.png";
import LogoDark from "../../assets/img/report -footer-logo.png";
import Border from "../../assets/img/border-end.png";
import AndroidQr from "../../assets/playstore/qr-play-store.png";
import PlayStore from "../../assets/playstore/google-play.png";
import Ios from "../../assets/playstore/ios-store.png";
import BoldFont from "../../fonts/DM_Sans/static/DMSans_18pt-Bold.ttf";
import moment from "moment";

Font.register({
  family: "Oswald",
  src: BoldFont,
  fontWeight: "bold",
});


const NewBill = ({ documentData, profile, authenticators, Header }) => {
  const currentDate = moment().format("DD/MM/YYYY");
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

  const netPay = documentData?.payment?.net_pay || 0;
  const balance = documentData?.payment?.balance || 0;

  const result = netPay - balance;

  let sNo = 0;

  return (
    <Document title={documentData?.patient_name}>
      <Page size={"A4"}>
        <Image source={Header} style={styles.header} fixed />
        <Image source={profile} style={styles.watermark} fixed />
        <View style={styles.container}>
          <View>
            <Text style={{ ...styles.textCenter, fontSize: 8 }}>
              -------- Original Copy --------
            </Text>

            <View style={[styles.billHeading, styles.mt10]}>
              <Text style={styles.heading}>Bill Of Supply / Cash Receipt</Text>
            </View>

            <View style={{ ...styles.basicDetailsContainer, borderWidth: 0 }}>
              <View style={[styles.basicDetailsSubContainer, { width: "45%" }]}>
                <View style={{ gap: 2, marginTop: 3 }}>
                  <Text style={styles.boldText}>Patient ID</Text>
                  <Text style={{ ...styles.boldText, marginTop: 15 }}>
                    Patient Name
                  </Text>
                  <Text style={styles.boldText}>Age/Gender </Text>
                  <Text style={styles.boldText}>Mobile No.</Text>
                </View>
                <View style={{ gap: 4 }}>
                  <Image
                    source={documentData?.barcode}
                    style={styles.barCodeWidth}
                  />
                  <Text style={styles.basicDetailsText}>
                    {documentData?.patient_initial ||
                      documentData?.patient_name?.split(" ")[0]}{" "}
                    {documentData?.first_name} {documentData?.middle_name}{" "}
                    {documentData?.last_name}
                  </Text>
                  <Text style={{ ...styles.basicDetailsText }}>
                    {documentData?.age} Yrs. / {documentData?.gender}
                  </Text>
                  <Text style={{ ...styles.basicDetailsText }}>
                    {documentData?.mobile}
                  </Text>
                </View>
              </View>

              <View style={{ width: "55%", gap: 3 }}>
                <View style={[styles.flex, { flexWrap: "wrap" }]}>
                  <Text style={[styles.boldText, styles.widthForAddress]}>
                    Address
                  </Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.basicDetailsText}>
                      {documentData?.street_address}, {documentData?.city},{" "}
                      {documentData?.district}, {documentData?.state}
                    </Text>
                  </View>
                </View>
                <View style={styles.flex}>
                  <Text style={[styles.boldText, styles.widthForAddress]}>
                    Date & Time{" "}
                  </Text>
                  <Text style={styles.basicDetailsText}>{moment(documentData.created_at).format("DD/MM/YYYY")}</Text>
                </View>
                <View style={styles.flex}>
                  <Text style={[styles.boldText, styles.widthForAddress]}>
                    Mode of Payment
                  </Text>
                  <Text style={styles.basicDetailsText}>
                    Rs. {documentData?.cash} (Cash) + {documentData?.upi}{" "}
                    (Online)
                  </Text>
                </View>
                <View style={styles.flex}>
                  <Text style={[styles.boldText, styles.widthForAddress]}>
                    Ref. By
                  </Text>
                  <Text style={styles.basicDetailsText}>
                    {documentData?.ref_by === "SELF" ? "SELF" : `Dr. ${documentData?.ref_by}`}
                  </Text>
                </View>
              </View>
            </View>

            <View style={[styles.tableRow, styles.mt10]}>
              <View style={[styles.sNoColumn, styles.tableHeader]}>
                <Text style={styles.tableHeaderText}>S.No.</Text>
              </View>
              <View style={[styles.testNameColumn, styles.tableHeader]}>
                <Text style={styles.tableHeaderText}>Test Name</Text>
              </View>
              <View style={[styles.priceColumn, styles.tableHeader]}>
                <Text style={styles.tableHeaderText}>Price</Text>
              </View>
            </View>

            {documentData?.test?.map((item, index) => {
              sNo++;
              return (
                <View style={styles.tableRow}>
                  <View style={styles.sNoColumn}>
                    <Text style={styles.tableText}>{sNo}</Text>
                  </View>
                  {/* <View style={styles.testCodeColumns}>
                                    <Text style={styles.tableText}>Test Code</Text>
                                </View> */}
                  <View style={styles.testNameColumn}>
                    <Text style={styles.tableText}>{item?.testname || item?.test}</Text>
                  </View>
                  <View style={styles.priceColumn}>
                    <Text style={styles.tableText}>{item?.test_price} /-</Text>
                  </View>
                </View>
              );
            })}

            {documentData?.package?.map((pack, index) => {
              sNo++;
              return (
                <View style={styles.tableRow} key={pack.key}>
                  <View style={styles.sNoColumn}>
                    <Text style={styles.tableText}>{sNo}</Text>
                  </View>
                  {/* <View style={styles.testCodeColumns}>
                                    <Text style={styles.tableText}>Test Code</Text>
                                </View> */}
                  <View style={styles.testNameColumn}>
                    <Text style={styles.tableText}>{pack.package_name}</Text>
                  </View>
                  <View style={styles.priceColumn}>
                    <Text style={styles.tableText}>
                      {pack.package_price} /-
                    </Text>
                  </View>
                </View>
              );
            })}

            <View style={[styles.basicDetailsContainer, styles.mt10]}>
              <View style={styles.basicDetailsSubContainer}>
                <View>
                  <Text style={styles.boldText}>Home Collection Charges :</Text>
                  <Text style={styles.boldText}>E-Locker :</Text>
                  <Text style={styles.boldText}>Total Order Value :</Text>
                  <Text style={styles.boldText}>Discount :</Text>
                </View>
                <View style={{ gap: 2 }}>
                  <Text style={styles.basicDetailsText}>
                    Rs. {documentData?.payment?.home_charges} /-
                  </Text>
                  <Text style={styles.basicDetailsText}>
                    Rs. {documentData?.e_locker_fee} /-
                  </Text>
                  <Text style={styles.basicDetailsText}>
                    Rs.{" "}
                    {Number(documentData?.payment?.total_amt) -
                      Number(documentData?.e_locker_fee)}{" "}
                    /-
                  </Text>

                  <Text style={styles.basicDetailsText}>
                    {documentData?.payment?.concession?.toString().includes("%")
                      ? documentData?.payment?.concession
                      : `Rs. ${documentData?.payment?.concession} /-`}
                  </Text>
                </View>
              </View>

              <View style={styles.basicDetailsSubContainer}>
                <View>
                  <Text style={styles.boldText}>Net Payable Amount :</Text>
                  <Text style={styles.boldText}>Balance Amount :</Text>
                  <Text style={styles.boldText}>Paid Amount:</Text>
                </View>
                <View style={{ gap: 2, flex: 1, flexWrap: "wrap" }}>
                  <Text style={styles.basicDetailsText}>
                    Rs. {documentData?.payment?.net_pay} /-
                  </Text>
                  <Text style={styles.basicDetailsText}>
                    Rs. {documentData?.payment?.balance} /-
                  </Text>
                  <Text
                    style={[
                      styles.basicDetailsText,
                      { flexWrap: "wrap", maxWidth: "100%" },
                    ]}
                  >
                    Rs. {result} ({`${numberToWords(result)} Rupees`}) /-
                  </Text>
                </View>
              </View>
            </View>
            <View
              style={{
                ...styles.basicDetailsContainer,
                flexDirection: "column",
                borderWidth: 0,
              }}
            >
              <View style={{ paddingBottom: 10, gap: 3 }}>
                <Text style={{ ...styles.boldText, marginHorizontal: "auto" }}>
                  NOTE :
                </Text>

                <Text style={{ ...styles.basicDetailsText, marginTop: 5 }}>
                  You can download lab reports and bills using the Theranize
                  App. Cumulative reports for repeated tests are also accessible
                  through the app. Please note that payments are non-refundable
                  unless otherwise specified by the laboratory.
                </Text>
              </View>
            </View>
          </View>

          <View fixed>
            <View
              style={{
                ...styles.basicDetailsContainer,
                paddingVertical: 0,
                borderWidth: 0,
              }}
              render={({ pageNumber, totalPages }) => (
                <>
                  {pageNumber === totalPages && (
                    <View
                      style={{
                        flexDirection: "row",
                        gap: 10,
                        alignItems: "center",
                      }}
                    >
                      <View style={{ width: "70%" }}>
                        <Text style={styles.boldText}>Download Our App :</Text>

                        <Text style={[styles.basicDetailsText, styles.mt10]}>
                          Download Theranize apps from these links to access our
                          services, reports & bill on digital platform
                          seamlessly
                        </Text>

                        <View style={{ flexDirection: "row", gap: 10 }}>
                          <Image
                            source={PlayStore}
                            style={{
                              width: 60,
                              height: 30,
                              objectFit: "contain",
                            }}
                          />
                          <Image
                            source={Ios}
                            style={{
                              width: 60,
                              height: 30,
                              objectFit: "contain",
                            }}
                          />
                        </View>
                      </View>

                      <View style={{ width: "30%" }}>
                        <Image
                          source={AndroidQr}
                          style={{
                            width: 80,
                            height: 80,
                            objectFit: "contain",
                            marginHorizontal: "auto",
                          }}
                        />
                      </View>
                    </View>
                  )}
                </>
              )}
            ></View>
            <View style={styles.footerContainer}>
              {/* <Image
                source={
                  documentData?.lab_uid === "677787DF1CFE2"
                    ? Border
                    : SudhaBorder
                }
              /> */}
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
    backgroundColor: "#2E4450",
    borderRadius: 4,
  },
  heading: {
    fontSize: 9,
    textAlign: "center",
    color: "white",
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
    backgroundColor: "#2E4450",
    color: "white",
  },
  tableHeaderText: {
    color: "white",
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
    fontSize: 10,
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
    width: "100%",
    objectFit: "contain",
    paddingHorizontal: 24,
  },
  w50: {
    width: "50%",
  },
  flexGrow: {
    flexGrow: 1,
  },
  widthForAddress: {
    width: 100,
  },
});

export default NewBill;
