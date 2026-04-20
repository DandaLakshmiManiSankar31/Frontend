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
// import Barcode from "../../assets/img/barcode.png";
import QRcode from "../../assets/img/qr.png";
import Signature from "../../assets/img/neelam.png";
import Border from "../../assets/img/border-end.png";
import SudhaBorder from "../../assets/img/sudhafooter.png";
import LogoDark from "../../assets/img/report -footer-logo.png";
import Html from "react-pdf-html";
import Up from "../../assets/icons/up-arrow.png";
import Down from "../../assets/icons/down-arrow.png";
import BoldFont from "../../fonts/DM_Sans/static/DMSans_18pt-Bold.ttf";
import moment from "moment";

// import Barcode from 'react-barcode';



Font.register({
  family: "Oswald",
  src: BoldFont,
  fontWeight: "bold",
});

// Font.register({
//   family: 'Oswald',
//   src: 'https://fonts.gstatic.com/s/questrial/v13/QdVUSTchPBm7nuUeVf7EuStkm20oJA.ttf',
//   fontWeight: 700,
// });

const styles = StyleSheet.create({
  text: {
    fontSize: 9,
    color: "#1F1F1F",
  },
  basicDetails: {
    flexDirection: "row",
    alignItems: "center",
    fontSize: 9,
    justifyContent: "space-between",
    gap: 10,
    marginTop: 5,
    paddingHorizontal: 24,
  },
  patient_details: {
    gap: 2,
  },
  processingContainer: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#a1a1a1",
    paddingVertical: 5,
    flexDirection: "row",
    justifyContent: "space-between",
    marginHorizontal: 24,
    marginVertical: 5,
    pageBreakInside: "avoid",
  },
  flexForBar: {
    flexDirection: "row",
    gap: 5,
    alignItems: "center",
  },
  barCodeWidth: {
    width: 130,
    height: 20,
  },
  qrWidth: {
    width: "20%",
    objectFit: "cover",
  },
  boldText: {
    fontWeight: "bold",
    fontSize: 8,
    fontFamily: "Oswald",
  },
  headingContainer: {
    backgroundColor: "#2E4450",
    paddingVertical: 3,
    marginTop: 2,
    marginHorizontal: 24,
  },
  headingText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 8,
    fontFamily: "Oswald",
  },
  tableHeaderContainer: {
    backgroundColor: "#F6F6F6",
    paddingVertical: 8,
    paddingHorizontal: 10,
    flexDirection: "row",
    marginHorizontal: 24,
  },
  tableBodyContainer: {
    paddingHorizontal: 10,
    flexDirection: "row",
    marginHorizontal: 24,
    paddingVertical: 4,
  },
  investigationWidth: {
    width: "40%",
  },
  methodWidth: {
    width: "20%",
    flexDirection: "row",
    justifyContent: "center"
  },
  observedWidth: {
    width: "25%",
    flexDirection: "row",
    justifyContent: "flex-start",
  },
  unitWidth: {
    width: "10%",
  },
  biologicalWidth: {
    width: "25%",
    paddingLeft: 40,
  },
  methodText: {
    fontSize: 7,
    color: "#626262",
  },
  interpretationContainer: {
    gap: 5,
    marginTop: 5,
    marginHorizontal: 24,
  },
  endOfReport: {
    textAlign: "center",
    marginTop: 5,
  },
  instructionsContainer: {
    marginHorizontal: 24,
    // paddingVertical: 2,
    // borderTopWidth: 1,
    borderColor: "#b2b2b2",

    // borderRadius: 2,
    paddingHorizontal: 15,
    marginTop: 10,
  },
  signatureContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  signatureSize: {
    width: 50,
    height: 50,
    objectFit: "cover",
  },
  footerContainer: {
    // position: 'absolute',
    fontSize: 12,
    // bottom: 30,
    // left: 0,
    // right: 0,
    textAlign: "center",
    paddingHorizontal: 32,
    paddingVertical: 5,
  },
  footerLogo: {
    objectFit: "contain",
    width: 60,
  },
  mxAuto: {
    marginHorizontal: "auto",
  },
  signContainer: {
    flexDirection: "row",
    gap: 20,
    paddingHorizontal: 20,
    justifyContent: "space-between",
    marginBottom: 5,
    paddingTop: 20,
  },
  redText: {
    color: "red",
  },
  arrowImage: {
    width: 8,
    height: 8,
    marginTop: 2,
  },
  watermark: {
    position: "absolute",
    top: 350,
    opacity: 0.04,
    zIndex: -1,
    width: "100%",
    height: 200,
    objectFit: "contain",
    objectPosition: "center",
  },
  header: {
    width: "100%",
    objectFit: "contain",
    // height: 87,
    // paddingHorizontal: 10,
  },
  blackText: {
    color: "black",
  },
  mt7: {
    marginTop: 2,
  },
  underline: {
    textDecoration: "underline",
  },
  panicText: {
    fontSize: 8.5,
  },
  parameterFooter: {
    fontSize: 6,
    marginHorizontal: 24,
    marginVertical: 3,
  },
  parameterText: {
    fontSize: 6,
  },
  capitalText: {
    // textTransform: "uppercase"
  },
  footerSubContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
    borderTopWidth: 1,
    paddingTop: 3,
  },
});

const NewReport = ({
  patient_details,
  report_values,
  test_details,
  lab_details,
  authenticators,
  sample_processing_log,
  ref_by,
  sample_id,
  packageDetails,
  packageReportValues,
  logo,
  report_status,
  Barcode,
  Header,
  Footer,
  isLetterHead,
  headerHeight,
  footerHeight,
}) => {
  const calculateAgeInDays = (dob) => {
    const dobDate = new Date(dob);
    const today = new Date();
    return Math.floor((today - dobDate) / (1000 * 60 * 60 * 24));
  };

  const gender = patient_details?.gender[0]?.toLowerCase(); // First character, lowercase
  const ageInDays = calculateAgeInDays(patient_details?.dob);

  const findNormalRange = (refRange) => {
    if (refRange && refRange.length) {
      for (let range of refRange) {
        const multiplier =
          range?.entrytype === "Y" ? 365 : range?.entrytype === "M" ? 30 : 1;
        const dayFrom = parseInt(range?.dayfrom) * multiplier;
        const dayTo = parseInt(range?.dayto) * multiplier;

        if (
          range?.gender?.toLowerCase() === gender &&
          ageInDays >= dayFrom &&
          ageInDays < dayTo
        ) {
          return {
            normal_range: range?.normalrange,
            panichigh: range?.panichigh,
            paniclow: range?.paniclow,
            normalresults: range?.normalresults,
            possibleresults: range?.possibleresults,
          };
        }
      }
    }
    return "No matching range found";
  };

  const newReportValues =
    report_values?.reduce((acc, item) => {
      acc[item?.parameter_uid] = {
        value: item?.value,
        observation_type: item?.observation_type,
      };
      return acc;
    }, {}) || {};

  // Create newPackageReportValues
  const newPackageReportValues =
    packageReportValues?.reduce((acc, item) => {
      acc[item?.package_uid + "_" + item?.parameter_uid] = {
        value: item?.value,
        observation_type: item?.observation_type,
      };
      return acc;
    }, {}) || {};

  const getObservedValueStyle = (parameterUid, refRange, status) => {
    const range = findNormalRange(refRange);
    const value = newReportValues[parameterUid]?.value;
    const observation_type = newReportValues[parameterUid]?.observation_type;

    if (observation_type === "ABNORMAL") {
      return [
        styles.boldText,
        status && styles.redText,
        status && styles.underline,
        styles.panicText,
      ];
    }

    if (!range || typeof range === "string") {
      // console.log(`No matching range found for parameterUid: ${parameterUid}`);
      return styles.text; // Default style
    }

    const { paniclow, panichigh, normalresults } = range;
    // console.log(`ParameterUid: ${parameterUid}, Value: ${value}, PanicLow: ${paniclow}, PanicHigh: ${panichigh}`);

    if (
      paniclow !== undefined &&
      panichigh !== undefined &&
      value !== undefined &&
      (parseFloat(value) < parseFloat(paniclow) ||
        value > parseFloat(panichigh))
    ) {
      // console.log(`Value out of range for parameterUid: ${parameterUid}`);
      return [
        styles.boldText,
        status && styles.redText,
        styles.panicText,
        styles.underline,
      ];
    }

    if (
      normalresults?.length &&
      value !== undefined &&
      !normalresults?.includes(value)
    ) {
      return [
        styles.boldText,
        status && styles.redText,
        status && styles.underline,
        styles.panicText,
        styles.underline,
      ];
    }

    return styles.text;
  };

  const getObservedValueStyleForPackage = (
    packageUid,
    parameterUid,
    refRange,
    status
  ) => {
    const range = findNormalRange(refRange);
    const value =
      newPackageReportValues[packageUid + "_" + parameterUid]?.value;
    const observation_type =
      newPackageReportValues[packageUid + "_" + parameterUid]?.observation_type;

    if (observation_type === "ABNORMAL") {
      return [
        styles.boldText,
        status && styles.redText,
        status && styles.underline,
        styles.panicText,
      ];
    }

    if (!range || typeof range === "string") {
      return styles.text;
    }

    const { paniclow, panichigh, normalresults } = range;

    if (
      paniclow !== undefined &&
      panichigh !== undefined &&
      value !== undefined &&
      (parseFloat(value) < parseFloat(paniclow) ||
        value > parseFloat(panichigh))
    ) {
      return [styles.boldText, status && styles.redText, styles.panicText];
    }

    if (
      normalresults?.length &&
      value !== undefined &&
      !normalresults?.includes(value)
    ) {
      return [
        styles.boldText,
        status && styles.redText,
        status && styles.underline,
        styles.panicText,
      ];
    }

    return styles.text;
  };

  const totalPackageTests = packageDetails.reduce(
    (sum, pkg) => sum + pkg.test_data.length,
    0
  );
  let currentTotalTests = 0;
  return (
    <Document title={patient_details?.patient_name}>
      {test_details?.map((test, index) => {
        let prev_param_heading = "";
        return (
          <Page
            size={"A4"}
            key={test?.test?.Testuid}
            style={{
              flex: 1,
              justifyContent: "space-between",
              paddingVertical: 8,
            }}
          >
            <View>
              {isLetterHead ? (
                <Image
                  source={{ uri: Header }}
                  style={{ paddingHorizontal: 20 }}
                  fixed
                />
              ) : (
                <View
                  style={{
                    height: headerHeight * 37.8,
                    width: "100%",
                  }}
                  fixed
                ></View>
              )}
              <Image source={logo} style={styles.watermark} fixed />
              {/* Basic Details */}
              <View style={[styles.basicDetails, { marginTop: 10 }]} fixed>
                <View style={styles.patient_details}>
                  <View style={styles.flexForBar}>
                    <Text style={styles.boldText}>Patient ID :</Text>
                    {""}
                    <Image source={Barcode} style={styles.barCodeWidth} />
                  </View>
                  <Text>
                    <Text style={styles.boldText}>Patient Name :</Text>{" "}
                    {patient_details?.patient_name}
                  </Text>
                </View>
                <View>
                  <Text>
                    <Text style={styles.boldText}>Age / Gender :</Text>{" "}
                    {patient_details?.age} Yrs. / {patient_details?.gender}
                  </Text>
                  <Text>
                    <Text style={styles.boldText}>Mobile no. :</Text>{" "}
                    {patient_details?.mobile}
                  </Text>
                </View>
                {/* <Image source={QRcode} style={styles.qrWidth} /> */}

                <View style={styles.patient_details}>
                  <Text>
                    <Text style={styles.boldText}>Ref. By :</Text> {ref_by}
                  </Text>
                  <Text>
                    <Text style={styles.boldText}>Report Status :</Text>{" "}
                    {report_status === "INPROGRESS"
                      ? "Interim"
                      : report_status === "FINAL"
                        ? "Final"
                        : "Pending"}
                  </Text>
                  {/* <Text><Text style={styles.boldText}>Sample Reported on :</Text> {sample_processing_log?.report_released_on}</Text> */}
                </View>
              </View>

              <View style={styles.processingContainer} fixed>
                <View style={{ width: "49%" }}>
                  <Text style={styles.boldText}>
                    Sample Collected at : {test?.collected_at?.split("-")[0]}
                  </Text>
                  <Text style={styles.text}>
                    {test?.collected_at?.split("-")?.slice(1)?.join("-")}
                  </Text>
                </View>
                <View style={{ width: "49%" }}>
                  <Text style={styles.boldText}>
                    Sample Processed at : {test?.processed_at?.split("-")[0]}
                  </Text>
                  <Text style={styles.text}>
                    {test?.processed_at?.split("-")?.slice(1)?.join("-")}
                  </Text>
                </View>
              </View>
              {/* <View
                style={{
                  gap: 5,
                  textAlign: "center",
                  fontSize: 8,
                  margin: 0,
                  fontWeight: "extrabold",
                }}
              >
                <Text>Summary Report</Text>
              </View> */}

              <View style={{ gap: 2, marginTop: 1 }}>
                <View style={styles.headingContainer}>
                  <Text style={{ ...styles.headingText, textAlign: "center" }}>
                    {test?.test?.test_department?.split("_")?.map((item) => (
                      <Text>{item} </Text>
                    ))}
                  </Text>
                </View>

                <View style={[styles.tableHeaderContainer]} fixed>
                  <View style={styles.investigationWidth}>
                    <Text style={[styles.headingText, styles.blackText]}>
                      Investigation
                    </Text>
                  </View>
               
                  <View style={styles.observedWidth}>
                    <Text style={[styles.headingText, styles.blackText]}>
                      Results
                    </Text>
                  </View>
                  <View style={styles.unitWidth}>
                    <Text style={[styles.headingText, styles.blackText]}>
                      Unit
                    </Text>
                  </View>
                  <View style={[styles.biologicalWidth]}>
                    <Text style={[styles.headingText, styles.blackText]}>
                    Bio. Ref. Interval
                    </Text>
                  </View>
                  <View style={styles.methodWidth}>
                        <Text style={[styles.headingText, styles.methodText, styles.blackText]}>
                          Method
                        </Text>
                      </View>
                </View>

                <View style={styles.tableBodyContainer}>
                  <View style={styles.investigationWidth}>
                    <Text
                      style={[
                        styles.boldText,
                        styles.capitalText,
                        {
                          textDecoration: "underline",
                          fontSize: 12,
                          paddingBottom: "2px",
                        },
                      ]}
                    >
                      {test?.test?.Testname}
                    </Text>
                  </View>

                  {/* <View style={styles.methodWidth}>
                    <Text style={styles.text}>{test?.test_method}</Text>
                  </View> */}
                </View>

                <View>
                  {test?.test?.parameter?.map((item) => {
                    const isNewHeading =
                      prev_param_heading !== item.param_heading;
                    const current_param_heading = isNewHeading
                      ? item.param_heading
                      : "";
                    prev_param_heading = item.param_heading;

                    return (
                      <>
                        {isNewHeading && current_param_heading && (
                          <View style={styles.tableBodyContainer}>
                            <View style={styles.investigationWidth}>
                              <Text
                                style={[
                                  styles.boldText,
                                  { textTransform: "uppercase", marginTop: 8 },
                                ]}
                              >
                                {current_param_heading}
                              </Text>
                            </View>
                          </View>
                        )}
                        <View
                          key={item?.parameter_uid}
                          style={styles.tableBodyContainer}
                        >
                          <View style={styles.investigationWidth}>
                            <Text
                              style={[
                                getObservedValueStyle(
                                  item?.parameter_uid,
                                  item?.ref_range
                                ),
                                styles.capitalText,
                              ]}
                            >
                              {item?.parameter_name}
                            </Text>
                          </View>
                          <View
                            style={{
                              ...styles.observedWidth,
                              flexDirection: "row",
                            }}
                          >
                            {(() => {
                              const observedValue = parseFloat(
                                newReportValues[item?.parameter_uid]?.value
                              );

                              const { paniclow, panichigh } = findNormalRange(
                                item?.ref_range
                              );

                              if (
                                !isNaN(observedValue) &&
                                !isNaN(paniclow) &&
                                observedValue < paniclow &&
                                paniclow !== " " &&
                                panichigh !== " "
                              ) {
                                return (
                                  <Image
                                    source={Down}
                                    style={styles.arrowImage}
                                  />
                                );
                              } else if (
                                !isNaN(observedValue) &&
                                !isNaN(panichigh) &&
                                observedValue > panichigh &&
                                paniclow !== " " &&
                                panichigh !== " "
                              ) {
                                return (
                                  <Image
                                    source={Up}
                                    style={styles.arrowImage}
                                  />
                                );
                              } else {
                                return (
                                  <Image
                                    source={Up}
                                    style={[styles.arrowImage, { opacity: 0 }]}
                                  />
                                );
                              }
                            })()}
                            <Text
                              style={getObservedValueStyle(
                                item?.parameter_uid,
                                item?.ref_range,
                                true
                              )}
                            >
                              {newReportValues[item?.parameter_uid]?.value ||
                                ""}
                            </Text>
                          </View>
                          <View style={styles.unitWidth}>
                            <Text style={styles.text}>
                              {item?.parameter_units}
                            </Text>
                          </View>
                          <View
                            style={[
                              styles.biologicalWidth,
                              { textAlign: "left" },
                            ]}
                          >
                            <View>
                              {findNormalRange(item?.ref_range)
                                ?.normal_range?.split(" | ")
                                ?.map((range, index) => (
                                  <Text key={index} style={styles.text}>
                                    {range}
                                  </Text>
                                ))}
                            </View>
                          </View>
                          <View style={styles.methodWidth}>
                                  <Text style={[styles.headingText, styles.methodText, styles.blackText]}>
                                    {item.parameter_method}
                                  </Text>
                                </View>
                        </View>
                        <View style={{ marginLeft: 10 }}>
                          {item.param_remark &&
                            item.param_remark !== "No data found." && (
                              <View
                                style={{
                                  flexDirection: "row",
                                  marginLeft: 5,
                                  fontSize: 4,
                                  width: 200,
                                  alignItems: "flex-start",
                                  gap: 5,
                                  marginTop: 2,
                                  marginHorizontal: 24,
                                }}
                              >
                                <Text style={styles.boldText}>Remark:</Text>
                                <Text
                                  style={{
                                    fontSize: 7,
                                    marginTop: 1,
                                    marginLeft: 2,
                                    color: "#1F1F1F",
                                  }}
                                >
                                  {item?.param_remark.replace(/\n/g, " ")}
                                </Text>
                              </View>
                            )}
                        </View>

                        {item?.parameter_footer && (
                          <Html style={styles.parameterFooter}>
                            {`
                  <style>
                    p {
                      margin: 0;
                      margin-bottom: 0px;
                    }
                      ol{
                      margin: 0;
                      margin-bottom: 4px;
                    }

                    ul {
                      margin: 0;
                      margin-bottom: 4px;
                    }

                    table {
                    margin-bottom: 2px;
                    }

                    strong { font-weight: bold; font-family: Oswald; }
                  </style>
                  ${item?.parameter_footer?.replace(/<br\s*\/?>/gi, "")}
                `}
                          </Html>
                        )}
                      </>
                    );
                  })}
                </View>

              </View>

              {test?.test?.Test_footer !== "" && (
                <View style={styles.instructionsContainer}>
                  {/* <Text style={{ ...styles.boldText, textAlign: "center" }}>
                  Test Footer
                </Text> */}
                  <Html style={{ ...styles.parameterText, marginTop: 5 }}>
                    {`
                  <style>
                  * {
                    font-size: 8px;
                    line-height: 1.4px;
                  }
                    p {
                      margin: 0;
                      margin-bottom: 0px;
                    }
                      ol{
                      margin: 0;
                      margin-bottom: 4px;
                    }

                    ul {
                      margin: 0;
                      margin-bottom: 4px;
                    }

                    table {
                    margin-bottom: 2px;
                    }
strong { font-weight: bold; font-family: Oswald; } 
                  </style>
                  ${test?.test?.Test_footer?.replace(/<br\s*\/?>/gi, "")}
                `}
                  </Html>
                </View>
              )}
              <View style={{ marginLeft: 10 }}>
                {test?.test?.test_remark &&
                  test.test.test_remark !== "No data found." && (
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 5,
                        marginTop: 10,
                        marginHorizontal: 28,
                      }}
                    >
                      <Text style={styles.boldText}>Remark:</Text>
                      <Text style={styles.text}>{test.test.test_remark}</Text>
                    </View>
                  )}

                {test?.test?.notes && test.test.notes !== "No data found." && (
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 5,
                      marginTop: 5,
                      marginHorizontal: 28,
                    }}
                  >
                    <Text style={styles.boldText}>Notes:</Text>
                    <Text style={styles.text}>{test.test.notes}</Text>
                  </View>
                )}

                {test?.test?.advice &&
                  test.test.advice !== "No data found." && (
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 5,
                        marginTop: 5,
                        marginHorizontal: 28,
                      }}
                    >
                      <Text style={styles.boldText}>Advice:</Text>
                      <Text style={styles.text}>{test.test.advice}</Text>
                    </View>
                  )}
              </View>

              <View style={styles.endOfReport}>
                <Text style={styles.boldText}>----- End of Report -----</Text>
              </View>
              {!packageDetails?.length &&
                test_details?.length === index + 1 && (
                  <View style={styles.instructionsContainer}>
                    <Text style={{ ...styles.boldText, textAlign: "center" }}>
                      IMPORTANT INSTRUCTIONS
                    </Text>
                    <View style={{ gap: 4, marginTop: 10 }}>
                      <Text style={styles.text}>
                        Test results depend on the specimen quality and need
                        clinical correlation by the referring physician. Delays
                        in report delivery may occur; apologies for any
                        inconvenience. Additional analyses at extra cost require
                        prompt follow-up. Results may vary between labs and
                        aren't valid for Medico legal purposes. Reports are
                        computer-validated and don't need a physical signature.
                        Contact the lab for unexpected results.
                      </Text>
                    </View>
                  </View>
                )}

              {/* <View style={styles.signContainer}>
                <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
                  {authenticators?.map((item, index) => {
                    return item?.authenticator_designation === "TECHNICIAN" && (
                      <View
                        key={item?.authenticator_designation + index}
                        style={{
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Image
                          source={item?.authenticator_signature}
                          style={{ width: 80 }}
                        />
                        <Text style={styles.text}>
                          {item?.authenticator_name}
                        </Text>
                        <Text style={styles.text}>
                          {item?.authenticator_designation.split("_").map(item => item)}
                        </Text>
                      </View>

                    );
                  })}
                </View>

                <View>
                  <View style={{ flexDirection: "row", gap: 10 }}>
                    {authenticators?.map((item, index) => {
                      return (
                        item?.authenticator_designation !== "TECHNICIAN" &&
                        item?.authenticator_designation !== "FRONT_DESK" && (
                          <View
                            key={item?.authenticator_designation + index}
                            style={{
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <Image
                              source={item?.authenticator_signature}
                              style={{ width: 80 }}
                            />
                            <Text style={styles.text}>
                               {item?.authenticator_name}
                            </Text>
                            <Text style={styles.text}>
                              {item?.authenticator_designation}
                            </Text>
                          </View>
                        )
                      );
                    })}
                  </View>
                </View>
              </View> */}
            </View>

            <View style={styles.footerContainer} fixed>
              <View style={styles.footerSubContainer}>
                <View>
                  <View style={{ flexDirection: "row" }}>
                    {/* <Text style={styles.boldText}>
                    Sample ID : <Text>{sample_id}</Text>
                  </Text> */}
                    <View>
                      {[
                        {
                          label: "Patient Registered on",
                          value: sample_processing_log?.patient_registered_on
                            ? moment(
                              sample_processing_log.patient_registered_on
                            ).format("DD-MM-YYYY, hh:mm A")
                            : "N/A",
                        },
                        {
                          label: "Sample Collected on",
                          value: sample_processing_log?.sample_collected_on
                            ? moment(
                              sample_processing_log.sample_collected_on
                            ).format("DD-MM-YYYY, hh:mm A")
                            : "N/A",
                        },
                        // {
                        //   label: "Sample Received on",
                        //   value:
                        //     sample_processing_log?.sample_received_on &&
                        //     moment(
                        //       sample_processing_log.sample_received_on,
                        //       "YYYY-MM-DD HH:mm:ss",
                        //       true
                        //     ).isValid()
                        //       ? moment(
                        //           sample_processing_log.sample_received_on
                        //         ).format("DD-MM-YYYY, hh:mm A")
                        //       : "on hold",
                        // },
                        {
                          label: "Report Released on",
                          value:
                            sample_processing_log?.report_released_on &&
                              moment(
                                sample_processing_log.report_released_on,
                                "YYYY-MM-DD HH:mm:ss",
                                true
                              ).isValid()
                              ? moment(
                                sample_processing_log.report_released_on
                              ).format("DD-MM-YYYY, hh:mm A")
                              : "N/A",
                        },
                        // {
                        //   label: "Sample Type",
                        //   value: sample_processing_log?.sample_type || "N/A",
                        // },
                        {
                          label: "Sample ID",
                          value:
                            sample_id ||
                            sample_processing_log?.sample_uid ||
                            "N/A",
                        },
                      ].map((item, index) => (
                        <View
                          key={index}
                          style={{
                            flexDirection: "row",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: 0.5,
                          }}
                        >
                          <Text style={styles.boldText}>{item.label} :</Text>
                          <Text style={[styles.text, { textAlign: "left" }]}>
                            {item.value}
                          </Text>
                        </View>
                      ))}
                    </View>
                    {/* <View style={{ marginLeft: 2 }}>
                      <View
                        style={{
                          flexDirection: "row",
                          justifyContent: "center",
                          alignItems: "center",
                          marginLeft: 10, // Remove this if not needed
                          flex: 1, // Ensure it takes available space
                        }}
                      >
                        <Image
                          source={QRcode}
                          style={{
                            width: 50,
                            height: 50,
                            resizeMode: "contain",
                          }}
                        />
                      </View>
                      <Text style={{ fontSize: 4, width: 90 }}>
                        Scan QRCode to Verify the authenticity of reported
                        result, Active for 30 days from releasing time
                      </Text>
                    </View> */}
                  </View>
                </View>
                <View style={{ flexDirection: "row", marginTop: 5 }}>
                  {authenticators?.map((item, index) => {
                    return (
                      // item?.authenticator_designation !== "TECHNICIAN" &&
                      // item?.authenticator_designation !== "FRONT_DESK" &&
                      <View
                        key={item?.authenticator_designation + index}
                        style={{
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Image
                          source={item?.authenticator_signature}
                          style={{ width: 50 }}
                        />
                        <Text style={styles.text}>
                          {item?.authenticator_name}
                        </Text>
                        <Text style={styles.text}>
                          {item?.authenticator_designation}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </View>

              <View style={{ flexDirection: "row", marginTop: 5 }}>
                <View style={{ width: "33%", textAlign: "left" }}>
                  <Text
                    style={styles.text}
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

              {isLetterHead ? (
                <Image source={Footer} />
              ) : (
                <View
                  style={{
                    height: footerHeight * 37.8,
                    width: "100%",
                  }}
                ></View>
              )}

              {/* {!isLetterHead && <View
                style={{
                  height: footerHeight * 37.8,
                  width: "100%",
                }}
              ></View>} */}
            </View>
          </Page>
        );
      })}

      {packageDetails?.flatMap((pack) =>
        pack.test_data.map((test, index) => {
          currentTotalTests++;
          let prev_param_heading = "";
          return (
            <Page
              size={"A4"}
              key={pack?.package_uid}
              style={{ flex: 1, justifyContent: "space-between" }}
            >
              <View>
                {isLetterHead ? (
                  <Image source={{ uri: Header }} style={styles.header} fixed />
                ) : (
                  <View
                    style={{
                      height: headerHeight * 37.8,
                      width: "100%",
                    }}
                    fixed
                  ></View>
                )}
                {/* <Image source={lab_details.uid === "677787DF1CFE2" ? Header : SudhaHeader} fixed style={{ paddingTop: 15 }} /> */}
                <Image source={logo} style={styles.watermark} fixed />

                {/* <View style={{ ...styles.basicDetails, marginBottom: 10 }} fixed>
                <View style={styles.patient_details}>
                  <Text>
                    <Text style={styles.boldText}>Patient ID :</Text>{" "}
                    {patient_details?.patient_uid}
                  </Text>
                  <Text>
                    <Text style={styles.boldText}>Patient Name :</Text>{" "}
                    {patient_details?.patient_name}
                  </Text>
                  <Text>
                    <Text style={styles.boldText}>Age / Gender :</Text>{" "}
                    {patient_details?.age} Yrs. / {patient_details?.gender}
                  </Text>
                  <Text>
                    <Text style={styles.boldText}>Mobile no. :</Text>{" "}
                    {patient_details?.mobile}
                  </Text>
                  <Text>
                    <Text style={styles.boldText}>Ref. By :</Text> {ref_by}
                  </Text>
                </View>

                <View style={styles.patient_details}>
                  {[
                    {
                      label: "Patient Registered on",
                      value: sample_processing_log?.patient_registered_on
                        ? moment(
                          sample_processing_log.patient_registered_on
                        ).format("DD-MM-YYYY, hh:mm A")
                        : "N/A",
                    },
                    {
                      label: "Sample Collected on",
                      value: sample_processing_log?.sample_collected_on
                        ? moment(
                          sample_processing_log.sample_collected_on
                        ).format("DD-MM-YYYY, hh:mm A")
                        : "N/A",
                    },
                    {
                      label: "Report Released on",
                      value:
                        sample_processing_log?.report_released_on &&
                          moment(
                            sample_processing_log.report_released_on,
                            "YYYY-MM-DD HH:mm:ss",
                            true
                          ).isValid()
                          ? moment(
                            sample_processing_log.report_released_on
                          ).format("DD-MM-YYYY, hh:mm A")
                          : "N/A",
                    },
                    {
                      label: "Sample ID",
                      value:
                        sample_id || sample_processing_log?.sample_uid || "N/A",
                    },
                  ].map((item, index) => (
                    <View
                      key={index}
                      style={{
                        flexDirection: "row",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: 0.5,
                      }}
                    >
                      <Text style={styles.boldText}>{item.label} :</Text>
                      <Text style={[styles.text, { textAlign: "left" }]}>
                        {item.value}
                      </Text>
                    </View>
                  ))}
                </View>
              </View> */}

                <View style={[styles.basicDetails, { marginTop: 10 }]} fixed>
                  <View style={styles.patient_details}>
                    <View style={styles.flexForBar}>
                      <Text style={styles.boldText}>Patient ID :</Text>
                      {""}
                      <Image source={Barcode} style={styles.barCodeWidth} />
                    </View>
                    <Text>
                      <Text style={styles.boldText}>Patient Name :</Text>{" "}
                      {patient_details?.patient_name}
                    </Text>
                  </View>
                  <View>
                    <Text>
                      <Text style={styles.boldText}>Age / Gender :</Text>{" "}
                      {patient_details?.age} Yrs. / {patient_details?.gender}
                    </Text>
                    <Text>
                      <Text style={styles.boldText}>Mobile no. :</Text>{" "}
                      {patient_details?.mobile}
                    </Text>
                  </View>
                  {/* <Image source={QRcode} style={styles.qrWidth} /> */}

                  <View style={styles.patient_details}>
                    <Text>
                      <Text style={styles.boldText}>Ref. By :</Text> {ref_by}
                    </Text>
                    <Text>
                      <Text style={styles.boldText}>Report Status :</Text>{" "}
                      {report_status === "INPROGRESS"
                        ? "Interim"
                        : report_status === "FINAL"
                          ? "Final"
                          : "Pending"}
                    </Text>
                    {/* <Text><Text style={styles.boldText}>Sample Reported on :</Text> {sample_processing_log?.report_released_on}</Text> */}
                  </View>
                </View>

                <View style={styles.processingContainer} fixed>
                  <View style={{ width: "49%" }}>
                    <Text style={styles.boldText}>
                      Sample Collected at : {pack?.collected_at?.split("-")[0]}
                    </Text>
                    <Text style={styles.text}>
                      {pack?.collected_at?.split("-")?.slice(1)?.join("-")}
                    </Text>
                  </View>
                  <View style={{ width: "49%" }}>
                    <Text style={styles.boldText}>
                      Sample Processed at : {pack?.processed_at?.split("-")[0]}
                    </Text>
                    <Text style={styles.text}>
                      {pack?.processed_at?.split("-")?.slice(1)?.join("-")}
                    </Text>
                  </View>
                </View>

                <View>
                  <View style={styles.headingContainer}>
                    <Text
                      style={[
                        styles.headingText,
                        { textAlign: "center" },
                        styles.capitalText,
                      ]}
                    >
                      {pack.package_name}
                    </Text>
                  </View>

                  <>
                    <View style={styles.headingContainer}>
                      <Text
                        style={{ ...styles.headingText, textAlign: "center" }}
                      >
                        {test?.department?.split("_")?.map((item) => (
                          <Text>{item} </Text>
                        ))}
                      </Text>
                    </View>
                    <View style={[styles.tableHeaderContainer, styles.mt7]}>
                      <View style={styles.investigationWidth}>
                        <Text style={[styles.headingText, styles.blackText]}>
                          Investigation
                        </Text>
                      </View>
                      <View style={styles.observedWidth}>
                        <Text style={[styles.headingText, styles.blackText]}>
                          Results
                        </Text>
                      </View>
                      <View style={styles.unitWidth}>
                        <Text style={[styles.headingText, styles.blackText]}>
                          Unit
                        </Text>
                      </View>
                      <View style={styles.biologicalWidth}>
                        <Text style={[styles.headingText, styles.blackText]}>
                        Bio. Ref. Interval
                        </Text>
                      </View>
                      <View style={styles.methodWidth}>
                        <Text style={[styles.headingText, styles.methodText, styles.blackText]}>
                          Method
                        </Text>
                      </View>
                    </View>
                    <View key={test?.testname}>
                      <View style={styles.tableBodyContainer}>
                        <View style={styles.investigationWidth}>
                          <Text
                            style={[
                              styles.boldText,
                              {
                                textDecoration: "underline",
                                fontSize: 10,
                                paddingBottom: "2px",
                              },
                              styles.capitalText,
                            ]}
                          >
                            {test?.testname}
                          </Text>
                        </View>

                      </View>

                      <View>
                        {test?.param?.map((item) => {
                          const isNewHeading =
                            prev_param_heading !== item.param_heading;
                          const current_param_heading = isNewHeading
                            ? item.param_heading
                            : "";
                          prev_param_heading = item.param_heading;
                          return (
                            <>
                              {isNewHeading && current_param_heading && (
                                <View style={styles.tableBodyContainer}>
                                  <View style={styles.investigationWidth}>
                                    <Text
                                      style={[
                                        styles.boldText,
                                        {
                                          textTransform: "uppercase",
                                          marginTop: 8,
                                        },
                                      ]}
                                    >
                                      {current_param_heading}
                                    </Text>
                                  </View>
                                </View>
                              )}
                              <View
                                key={item?.parameter_uid}
                                style={styles.tableBodyContainer}
                              >
                                <View style={styles.investigationWidth}>
                                  <Text
                                    style={[
                                      getObservedValueStyleForPackage(
                                        pack?.package_uid,
                                        item?.parameter_uid,
                                        item?.ref_range,
                                        false
                                      ),
                                      styles.boldText,
                                      styles.capitalText,
                                    ]}
                                  >
                                    {item?.parameter}
                                  </Text>
                                  {/* <Text style={styles.methodText}>
                                      {item?.parameter_method || ""}
                                    </Text> */}
                                </View>
                                <View
                                  style={{
                                    ...styles.observedWidth,
                                    flexDirection: "row",
                                  }}
                                >
                                  <Text
                                    style={getObservedValueStyleForPackage(
                                      pack?.package_uid,
                                      item?.parameter_uid,
                                      item?.ref_range,
                                      true
                                    )}
                                  >
                                    {newPackageReportValues[
                                      pack?.package_uid +
                                      "_" +
                                      item?.parameter_uid
                                    ]?.value || ""}
                                  </Text>
                                  {(() => {
                                    const observedValue = parseFloat(
                                      newPackageReportValues[
                                        pack?.package_uid +
                                        "_" +
                                        item?.parameter_uid
                                      ]?.value
                                    );

                                    const { paniclow, panichigh } =
                                      findNormalRange(item?.ref_range);

                                    if (
                                      !isNaN(observedValue) &&
                                      !isNaN(paniclow) &&
                                      observedValue < paniclow &&
                                      paniclow !== " " &&
                                      panichigh !== " "
                                    ) {
                                      return (
                                        <Image
                                          source={Down}
                                          style={styles.arrowImage}
                                        />
                                      );
                                    } else if (
                                      !isNaN(observedValue) &&
                                      !isNaN(panichigh) &&
                                      observedValue > panichigh &&
                                      paniclow !== " " &&
                                      panichigh !== " "
                                    ) {
                                      return (
                                        <Image
                                          source={Up}
                                          style={styles.arrowImage}
                                        />
                                      );
                                    } else {
                                      return null;
                                    }
                                  })()}
                                </View>
                                <View style={styles.unitWidth}>
                                  <Text
                                    style={getObservedValueStyleForPackage(
                                      pack?.package_uid,
                                      item?.parameter_uid,
                                      item?.ref_range,
                                      false
                                    )}
                                  >
                                    {item?.parameter_units}
                                  </Text>
                                </View>
                                <View
                                  style={[
                                    styles.biologicalWidth,
                                    { textAlign: "left" },
                                  ]}
                                >
                                  <View>
                                    {findNormalRange(item?.ref_range)
                                      ?.normal_range?.split(" | ")
                                      ?.map((range, index) => (
                                        <Text
                                          key={index}
                                          style={getObservedValueStyleForPackage(
                                            pack?.package_uid,
                                            item?.parameter_uid,
                                            item?.ref_range,
                                            false
                                          )}
                                        >
                                          {range}
                                        </Text>
                                      ))}
                                  </View>

                                </View>
                                <View style={styles.methodWidth}>
                                  <Text style={[styles.headingText, styles.methodText, styles.blackText]}>
                                    {item.parameter_method}
                                  </Text>
                                </View>
                              </View>
                            </>
                          );
                        })}
                      </View>
                    </View>

                    {test?.test_footer !== "" && (
                      <View style={styles.instructionsContainer}>
                        <Html style={{ ...styles.parameterText, marginTop: 5 }}>
                          {`
                  <style>
                  * {
                    font-size: 8px;
                    line-height: 1.4px;
                  }
                    p {
                      margin: 0;
                      margin-bottom: 8px;
                    }
                      ol{
                      margin: 0;
                      margin-bottom: 8px;
                    }
                      table {
                    margin-bottom: 8px;
                    }

                    strong {
                      font-weight: bold;
                      font-family: Oswald;
                    }
                  </style>
                  ${test?.test_footer?.replace(/<br\s*\/?>/gi, "")}
                `}
                        </Html>
                      </View>
                    )}
                  </>
                  {/* {pack?.test_data?.map((test) => {
                    let prev_param_heading = "";

                    return (
                      <>
                        <View style={styles.headingContainer}>
                          <Text
                            style={{ ...styles.headingText, textAlign: "center" }}
                          >
                            {test?.department?.split("_")?.map((item) => (
                              <Text>{item} </Text>
                            ))}
                          </Text>
                        </View>
                        <View style={[styles.tableHeaderContainer, styles.mt7]}>
                          <View style={styles.investigationWidth}>
                            <Text style={[styles.headingText, styles.blackText]}>
                              Investigation
                            </Text>
                          </View>
                          <View style={styles.observedWidth}>
                            <Text style={[styles.headingText, styles.blackText]}>
                              Results
                            </Text>
                          </View>
                          <View style={styles.unitWidth}>
                            <Text style={[styles.headingText, styles.blackText]}>
                              Unit
                            </Text>
                          </View>
                          <View style={styles.biologicalWidth}>
                            <Text style={[styles.headingText, styles.blackText]}>
                              Bio. Reference Range
                            </Text>
                          </View>
                        </View>
                        <View key={test?.testname}>
                          <View style={styles.tableBodyContainer}>
                            <View style={styles.investigationWidth}>
                              <Text
                                style={[
                                  styles.boldText,
                                  {
                                    textDecoration: "underline",
                                    fontSize: 10,
                                    paddingBottom: "2px",
                                  },
                                  styles.capitalText,
                                ]}
                              >
                                {test?.testname}
                              </Text>
                            </View>
                          </View>

                          <View>
                            {test?.param?.map((item) => {
                              const isNewHeading =
                                prev_param_heading !== item.param_heading;
                              const current_param_heading = isNewHeading
                                ? item.param_heading
                                : "";
                              prev_param_heading = item.param_heading;
                              return (
                                <>
                                  {isNewHeading && current_param_heading && (
                                    <View style={styles.tableBodyContainer}>
                                      <View style={styles.investigationWidth}>
                                        <Text
                                          style={[
                                            styles.boldText,
                                            {
                                              textTransform: "uppercase",
                                              marginTop: 8,
                                            },
                                          ]}
                                        >
                                          {current_param_heading}
                                        </Text>
                                      </View>
                                    </View>
                                  )}
                                  <View
                                    key={item?.parameter_uid}
                                    style={styles.tableBodyContainer}
                                  >
                                    <View style={styles.investigationWidth}>
                                      <Text
                                        style={[
                                          getObservedValueStyleForPackage(
                                            pack?.package_uid,
                                            item?.parameter_uid,
                                            item?.ref_range,
                                            false
                                          ),
                                          styles.boldText,
                                          styles.capitalText,
                                        ]}
                                      >
                                        {item?.parameter}
                                      </Text>
                                      <Text style={styles.methodText}>
                                        {item?.parameter_method || ""}
                                      </Text>
                                    </View>
                                    <View
                                      style={{
                                        ...styles.observedWidth,
                                        flexDirection: "row",
                                      }}
                                    >
                                      <Text
                                        style={getObservedValueStyleForPackage(
                                          pack?.package_uid,
                                          item?.parameter_uid,
                                          item?.ref_range,
                                          true
                                        )}
                                      >
                                        {newPackageReportValues[
                                          pack?.package_uid +
                                          "_" +
                                          item?.parameter_uid
                                        ]?.value || ""}
                                      </Text>
                                      {(() => {
                                        const observedValue = parseFloat(
                                          newPackageReportValues[
                                            pack?.package_uid +
                                            "_" +
                                            item?.parameter_uid
                                          ]?.value
                                        );

                                        const { paniclow, panichigh } =
                                          findNormalRange(item?.ref_range);

                                        if (
                                          !isNaN(observedValue) &&
                                          !isNaN(paniclow) &&
                                          observedValue < paniclow &&
                                          paniclow !== " " &&
                                          panichigh !== " "
                                        ) {
                                          return (
                                            <Image
                                              source={Down}
                                              style={styles.arrowImage}
                                            />
                                          );
                                        } else if (
                                          !isNaN(observedValue) &&
                                          !isNaN(panichigh) &&
                                          observedValue > panichigh &&
                                          paniclow !== " " &&
                                          panichigh !== " "
                                        ) {
                                          return (
                                            <Image
                                              source={Up}
                                              style={styles.arrowImage}
                                            />
                                          );
                                        } else {
                                          return null;
                                        }
                                      })()}
                                    </View>
                                    <View style={styles.unitWidth}>
                                      <Text
                                        style={getObservedValueStyleForPackage(
                                          pack?.package_uid,
                                          item?.parameter_uid,
                                          item?.ref_range,
                                          false
                                        )}
                                      >
                                        {item?.parameter_units}
                                      </Text>
                                    </View>
                                    <View
                                      style={[
                                        styles.biologicalWidth,
                                        { textAlign: "left" },
                                      ]}
                                    >
                                      <View>
                                        {findNormalRange(item?.ref_range)
                                          ?.normal_range?.split(" | ")
                                          ?.map((range, index) => (
                                            <Text
                                              key={index}
                                              style={getObservedValueStyleForPackage(
                                                pack?.package_uid,
                                                item?.parameter_uid,
                                                item?.ref_range,
                                                false
                                              )}
                                            >
                                              {range}
                                            </Text>
                                          ))}
                                      </View>
                                    </View>
                                  </View>
                                </>
                              );
                            })}
                          </View>
                        </View>

                        {test?.test_footer !== "" && (
                          <View style={styles.instructionsContainer}>
                            <Html style={{ ...styles.parameterText, marginTop: 5 }}>
                              {`
                  <style>
                    p {
                      margin: 0;
                      margin-bottom: 8px;
                    }
                      ol{
                      margin: 0;
                      margin-bottom: 8px;
                    }
                      table {
                    margin-bottom: 8px;
                    }

                    strong {
                      font-weight: bold;
                      font-family: Oswald;
                    }
                  </style>
                  ${test?.test_footer?.replace(/<br\s*\/?>/gi, "")}
                `}
                            </Html>

                          </View>
                        )}
                      </>
                    );
                  })} */}
                </View>
                <View style={styles.endOfReport}>
                  <Text style={styles.boldText}>----- End of Report -----</Text>
                </View>

                {totalPackageTests === currentTotalTests && (
                  <View style={styles.instructionsContainer}>
                    <Text style={{ ...styles.boldText, textAlign: "center" }}>
                      IMPORTANT INSTRUCTIONS
                    </Text>
                    <View style={{ gap: 4, marginTop: 10 }}>
                      <Text style={styles.text}>
                        Test results depend on the specimen quality and need
                        clinical correlation by the referring physician. Delays
                        in report delivery may occur; apologies for any
                        inconvenience. Additional analyses at extra cost require
                        prompt follow-up. Results may vary between labs and
                        aren't valid for Medico legal purposes. Reports are
                        computer-validated and don't need a physical signature.
                        Contact the lab for unexpected results.
                      </Text>
                    </View>
                  </View>
                )}
              </View>

              <View style={styles.footerContainer} fixed>
                <View style={styles.footerSubContainer}>
                  <View>
                    <View style={{ flexDirection: "row" }}>
                      {/* <Text style={styles.boldText}>
                    Sample ID : <Text>{sample_id}</Text>
                  </Text> */}
                      <View>
                        {[
                          {
                            label: "Patient Registered on",
                            value: sample_processing_log?.patient_registered_on
                              ? moment(
                                sample_processing_log.patient_registered_on
                              ).format("DD-MM-YYYY, hh:mm A")
                              : "N/A",
                          },
                          {
                            label: "Sample Collected on",
                            value: sample_processing_log?.sample_collected_on
                              ? moment(
                                sample_processing_log.sample_collected_on
                              ).format("DD-MM-YYYY, hh:mm A")
                              : "N/A",
                          },
                          // {
                          //   label: "Sample Received on",
                          //   value:
                          //     sample_processing_log?.sample_received_on &&
                          //       moment(
                          //         sample_processing_log.sample_received_on,
                          //         "YYYY-MM-DD HH:mm:ss",
                          //         true
                          //       ).isValid()
                          //       ? moment(
                          //         sample_processing_log.sample_received_on
                          //       ).format("DD-MM-YYYY, hh:mm A")
                          //       : "on hold",
                          // },
                          {
                            label: "Report Released on",
                            value:
                              sample_processing_log?.report_released_on &&
                                moment(
                                  sample_processing_log.report_released_on,
                                  "YYYY-MM-DD HH:mm:ss",
                                  true
                                ).isValid()
                                ? moment(
                                  sample_processing_log.report_released_on
                                ).format("DD-MM-YYYY, hh:mm A")
                                : "N/A",
                          },
                          // {
                          //   label: "Sample Type",
                          //   value: sample_processing_log?.sample_type || "N/A",
                          // },
                          {
                            label: "Sample ID",
                            value:
                              sample_id ||
                              sample_processing_log?.sample_uid ||
                              "N/A",
                          },
                        ].map((item, index) => (
                          <View
                            key={index}
                            style={{
                              flexDirection: "row",
                              justifyContent: "space-between",
                              alignItems: "center",
                              marginBottom: 0.5,
                            }}
                          >
                            <Text style={styles.boldText}>{item.label} :</Text>
                            <Text style={[styles.text, { textAlign: "left" }]}>
                              {item.value}
                            </Text>
                          </View>
                        ))}
                      </View>
                      {/* <View style={{ marginLeft: 2 }}>
                      <View
                        style={{
                          flexDirection: "row",
                          justifyContent: "center",
                          alignItems: "center",
                          marginLeft: 10, // Remove this if not needed
                          flex: 1, // Ensure it takes available space
                        }}
                      >
                        <Image
                          source={QRcode}
                          style={{
                            width: 50,
                            height: 50,
                            resizeMode: "contain",
                          }}
                        />
                      </View>
                      <Text style={{ fontSize: 4, width: 90 }}>
                        Scan QRCode to Verify the authenticity of reported
                        result, Active for 30 days from releasing time
                      </Text>
                    </View> */}
                    </View>
                  </View>
                  <View style={{ flexDirection: "row", marginTop: 5 }}>
                    {authenticators?.map((item, index) => {
                      return (
                        // item?.authenticator_designation !== "TECHNICIAN" &&
                        // item?.authenticator_designation !== "FRONT_DESK" &&
                        <View
                          key={item?.authenticator_designation + index}
                          style={{
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Image
                            source={item?.authenticator_signature}
                            style={{ width: 50 }}
                          />
                          <Text style={styles.text}>
                            {item?.authenticator_name}
                          </Text>
                          <Text style={styles.text}>
                            {item?.authenticator_designation}
                          </Text>
                        </View>
                      );
                    })}
                  </View>
                </View>

                <View style={{ flexDirection: "row", marginTop: 5 }}>
                  <View style={{ width: "33%", textAlign: "left" }}>
                    <Text
                      style={styles.text}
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

                {isLetterHead ? (
                  <Image source={Footer} />
                ) : (
                  <View
                    style={{
                      height: footerHeight * 37.8,
                      width: "100%",
                    }}
                  ></View>
                )}

                {/* {!isLetterHead && <View
              style={{
                height: footerHeight * 37.8,
                width: "100%",
              }}
            ></View>} */}
              </View>
            </Page>
          );
        })
      )}
    </Document>
  );
};

export default NewReport;
