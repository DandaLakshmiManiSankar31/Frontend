import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { COMPLETE_REPORT_INFORMATION, imageURL } from "../../config";
import {
  Page,
  Text,
  View,
  Image,
  Document,
  StyleSheet,
  Font,
  PDFViewer,
  pdf,
} from "@react-pdf/renderer";
import { saveAs } from "file-saver";
import SudhaBorder from "../../assets/img/sudhafooter.png";
import SudhaHeader from "../../assets/img/sudha-header.png";

import Html from "react-pdf-html";
import Up from "../../assets/icons/up-arrow.png";
import Down from "../../assets/icons/down-arrow.png";
import BoldFont from "../../fonts/DM_Sans/static/DMSans_18pt-Bold.ttf";
import moment from "moment";
import LogoDark from "../../assets/img/report -footer-logo.png";
import Border from "../../assets/img/border-end.png";
import AndroidQr from "../../assets/playstore/qr-play-store.png";
import PlayStore from "../../assets/playstore/google-play.png";
import Ios from "../../assets/playstore/ios-store.png";
import axios from "axios";

Font.register({
  family: "Oswald",
  src: BoldFont,
  fontWeight: "bold",
});

const ReportWebView = () => {
  const [documentData, setReportData] = useState(null);
  const [hasDownloaded, setHasDownloaded] = useState(false);
  const [error, setError] = useState(null);
  const [tests, setTests] = useState([]);
  const [statusReport, setStatusReport] = useState(null);

  const useQuery = () => new URLSearchParams(useLocation().search);
  const query = useQuery();
  const patientUid = query.get("patient_uid");
  const reportUid = query.get("report_uid");

  const patient_details = documentData?.patient_details;
  const report_values = documentData?.investigation.report_values;
  const test_details = documentData?.investigation.test_details;
  const lab_details = documentData?.lab_details;
  const authenticators = documentData?.lab_authenticators;
  const sample_processing_log = documentData?.log;
  const ref_by = documentData?.reffered_by;
  const sample_id = documentData?.sample_uid;
  const packageDetails = documentData?.investigation.package_test_details;
  const packageReportValues = documentData?.investigation.package_report_values;
  const logo = null;
  const report_status = documentData?.status;
  const Barcode = {};
  const Header = imageURL + documentData?.lab_report_profiles[0]?.header_file;
  const Footer = imageURL + documentData?.lab_report_profiles[0]?.footer_file;

  const fetchReportData = async () => {
    try {
      const { data } = await axios.get(COMPLETE_REPORT_INFORMATION, {
        params: { patient_uid: patientUid, report_uid: reportUid },
      });

      console.log(data)

      if (data?.status) {
        setReportData(data.data);
      } else {
        setError("Failed to fetch report data");
      }
    } catch (error) {
      console.error("Error fetching report data:", error);
      setError("Error fetching data");
    }
  };

  useEffect(() => {
    if (patientUid && reportUid) {
      fetchReportData();
    } else {
      setError("Missing required query parameters");
    }
  }, [patientUid, reportUid]);

  const currentDate = new Date().toLocaleString();

  const calculateAgeInDays = (dob) => {
    const dobDate = new Date(dob);
    const today = new Date();
    return Math.floor((today - dobDate) / (1000 * 60 * 60 * 24));
  };

  const gender = patient_details?.gender[0]?.toLowerCase(); // First character, lowercase
  const ageInDays = calculateAgeInDays(patient_details?.dob);

  const findNormalRange = (refRange) => {
    if (!refRange) return "No matching range found";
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
        };
      }
    }
    return "No matching range found";
  };

  // Create newReportValues
  const newReportValues =
    report_values?.reduce((acc, item) => {
      acc[item?.parameter_uid] = { value: item?.value, observation_type: item?.observation_type };
      return acc;
    }, {}) || {};

  // Create newPackageReportValues
  const newPackageReportValues =
    packageReportValues?.reduce((acc, item) => {
      acc[item?.package_uid + "_" + item?.parameter_uid] = { value: item?.value, observation_type: item?.observation_type };
      return acc;
    }, {}) || {};

  const getObservedValueStyle = (parameterUid, refRange, status) => {
    const range = findNormalRange(refRange);
    const value = newReportValues[parameterUid]?.value;
    const observation_type = newReportValues[parameterUid]?.observation_type;

    if (observation_type === "ABNORMAL") {
      return [styles.boldText, status && styles.redText, status && styles.underline, styles.panicText];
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

  const getObservedValueStyleForPackage = (
    packageUid,
    parameterUid,
    refRange,
    status
  ) => {
    const range = findNormalRange(refRange);
    const value = newPackageReportValues[packageUid + "_" + parameterUid]?.value;
    const observation_type = newPackageReportValues[packageUid + "_" + parameterUid]?.observation_type;

    if (observation_type === "ABNORMAL") {
      return [styles.boldText, status && styles.redText, status && styles.underline, styles.panicText];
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
      (parseFloat(value) < parseFloat(paniclow) || value > parseFloat(panichigh))
    ) {
      // console.log(`Value out of range for parameterUid: ${parameterUid}`);
      return [styles.boldText, status && styles.redText, styles.panicText];
    }

    if (
      normalresults?.length &&
      value !== undefined &&
      (!normalresults?.includes(value))
    ) {
      return [styles.boldText, status && styles.redText, status && styles.underline, styles.panicText];
    }

    return styles.text;
  };

  const handleDownloadPDF = async () => {
    try {
      const pdfDoc = (
        <Document title={patient_details?.patient_name}>
          {test_details?.map((test, index) => {
            let prev_param_heading = "";
            return (
              <Page
                size={"A4"}
                key={test?.test?.Testuid}
                style={{ flex: 1, justifyContent: "space-between" }}
              >
                <View>
                  {/* <Image source={{ uri: Header }} style={styles.header} fixed /> */}
                  {/* <Image
                    source={
                      SudhaHeader
                    }
                    style={{ paddingTop: 15 }}
                    fixed
                  /> */}
                  <Image source={{ uri: Header }} fixed />
                  <Image
                    source={{ uri: imageURL + lab_details?.lab_profile }}
                    style={styles.watermark}
                    fixed
                  />
                  {/* Basic Details */}
                  <View style={styles.basicDetails} fixed>
                    <View style={styles.patient_details}>
                      {/* <Text><Text style={styles.boldText}>Patient Name :</Text> {patient_details?.patient_uid}</Text> */}
                      <View style={styles.flexForBar}>
                        <Text style={styles.boldText}>
                          Patient ID : {patient_details?.patient_uid}
                        </Text>
                        <Image source={Barcode} style={styles.barCodeWidth} />
                      </View>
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

                    {/* <Image source={QRcode} style={styles.qrWidth} /> */}

                    <View style={styles.patient_details}>
                      <Text style={styles.boldText}>
                        Sample ID : <Text>{sample_id}</Text>
                      </Text>
                      <Text>
                        <Text style={styles.boldText}>Registered on : </Text>
                        {moment(
                          sample_processing_log?.patient_registered_on?.split(
                            " "
                          )[0]
                        ).format("DD/MM/YYYY")}{" "}
                        {
                          sample_processing_log?.patient_registered_on?.split(
                            " "
                          )[1]
                        }
                      </Text>
                      <Text>
                        <Text style={styles.boldText}>
                          Sample Collected on :{" "}
                        </Text>{" "}
                        {moment(
                          sample_processing_log?.sample_collected_on?.split(
                            " "
                          )[0]
                        ).format("DD/MM/YYYY")}{" "}
                        {
                          sample_processing_log?.sample_collected_on?.split(
                            " "
                          )[1]
                        }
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
                    <View style={{ width: "50%" }}>
                      <Text style={styles.boldText}>
                        Sample Collected at :{" "}
                        {test?.collected_at?.split("-")[0]}
                      </Text>
                      <Text style={styles.text}>
                        {test?.collected_at?.split("-")[1]}
                      </Text>
                    </View>
                    <View style={{ width: "50%" }}>
                      <Text style={styles.boldText}>
                        Sample Processed at :{" "}
                        {test?.processed_at?.split("-")[0]}
                      </Text>
                      <Text style={styles.text}>
                        {test?.processed_at?.split("-")[1]}
                      </Text>
                    </View>
                  </View>

                  <View style={{ gap: 5, marginTop: 5 }}>
                    {/* <View style={styles.headingContainer}>
                  <Text style={styles.headingText}>HAEMATOLOGY</Text>
                </View> */}

                    <View
                      style={[
                        styles.tableHeaderContainer,
                        styles.headingContainer,
                      ]}
                    >
                      <View style={styles.investigationWidth}>
                        <Text style={styles.headingText}>Investigation</Text>
                      </View>
                      <View style={styles.observedWidth}>
                        <Text style={styles.headingText}>Observed Value</Text>
                      </View>
                      <View style={styles.unitWidth}>
                        <Text style={styles.headingText}>Unit</Text>
                      </View>
                      <View style={styles.biologicalWidth}>
                        <Text style={styles.headingText}>
                          Bio. Reference Range
                        </Text>
                      </View>
                    </View>

                    <View style={styles.tableBodyContainer}>
                      <View style={styles.investigationWidth}>
                        <Text
                          style={[
                            styles.boldText,
                            {
                              textDecoration: "underline",
                              fontSize: 10,
                              paddingBottom: "2px",
                              paddingTop: "0.5px",
                            },
                          ]}
                        >
                          {test?.test?.Testname}
                        </Text>
                      </View>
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
                          <View key={item?.parameter_uid}>
                            {isNewHeading && current_param_heading && (
                              <View style={styles.tableBodyContainer}>
                                <View style={styles.investigationWidth}>
                                  <Text style={[styles.boldText, { textTransform: "uppercase", marginTop: 8 }]}>
                                    {current_param_heading}
                                  </Text>
                                </View>
                              </View>
                            )}
                            <View style={styles.tableBodyContainer}>
                              <View style={styles.investigationWidth}>
                                <Text
                                  style={getObservedValueStyle(
                                    item?.parameter_uid,
                                    item?.ref_range
                                  )}
                                >
                                  {item?.parameter_name}
                                </Text>
                                <Text style={styles.methodText}>
                                  {item?.method}
                                </Text>
                              </View>
                              <View
                                style={{
                                  ...styles.observedWidth,
                                  flexDirection: "row",
                                }}
                              >
                                <Text
                                  style={getObservedValueStyle(
                                    item?.parameter_uid,
                                    item?.ref_range,
                                    true
                                  )}
                                >
                                  {newReportValues[item?.parameter_uid]?.value || ""}
                                </Text>
                                {(() => {
                                  const observedValue = parseFloat(
                                    newReportValues[item?.parameter_uid]?.value
                                  );

                                  const { paniclow, panichigh } =
                                    findNormalRange(item?.ref_range);

                                  // console.log(observedValue, panic_low, panic_high)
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
                                  style={getObservedValueStyle(
                                    item?.parameter_uid,
                                    item?.ref_range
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
                                <Text
                                // style={getObservedValueStyle(
                                //   item?.parameter_uid,
                                //   item?.ref_range
                                // )}
                                >
                                  {findNormalRange(item?.ref_range)
                                    ?.normal_range?.split(" | ")
                                    ?.map((item, index) => (
                                      <Text key={index} style={styles.text}>{item}</Text>
                                    ))}
                                </Text>
                              </View>
                            </View>
                          </View>
                        );
                      })}
                    </View>
                  </View>

                  {test?.test?.Test_footer !== "" && (
                    <View style={styles.instructionsContainer}>
                      {/* <Text style={{ ...styles.boldText, textAlign: "center" }}>
                    Test Footer
                  </Text> */}
                      <Html style={{ ...styles.text, marginTop: 10 }}>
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
  
                      strong {
                        font-weight: bold;
                        font-family: Oswald;
                      }
                    </style>
                    ${test?.test?.Test_footer?.replace(/<br\s*\/?>/gi, "")}
                  `}
                      </Html>
                    </View>
                  )}

                  <View style={styles.endOfReport}>
                    <Text style={styles.boldText}>
                      ----- End of Report -----
                    </Text>
                  </View>

                  {!packageDetails?.length &&
                    test_details?.length === index + 1 && (
                      <View style={styles.instructionsContainer}>
                        <Text
                          style={{ ...styles.boldText, textAlign: "center" }}
                        >
                          IMPORTANT INSTRUCTIONS
                        </Text>
                        <View style={{ gap: 4, marginTop: 10 }}>
                          <Text style={styles.text}>
                            Test results depend on the specimen quality and need
                            clinical correlation by the referring physician.
                            Delays in report delivery may occur; apologies for
                            any inconvenience. Additional analyses at extra cost
                            require prompt follow-up. Results may vary between
                            labs and aren't valid for Medico legal purposes.
                            Reports are computer-validated and don't need a
                            physical signature. Contact the lab for unexpected
                            results.
                          </Text>
                        </View>
                      </View>
                    )}

                  <View style={styles.signContainer}>
                    <View>
                      {authenticators?.map((item, index) => {
                        return (
                          item?.authenticator_designation === "TECHNICIAN" && (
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

                    <View>
                      <View style={{ flexDirection: "row", gap: 10 }}>
                        {authenticators?.map((item, index) => {
                          return (
                            item?.authenticator_designation !== "TECHNICIAN" &&
                            item?.authenticator_designation !==
                            "FRONT_DESK" && (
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
                                  Dr. {item?.authenticator_name}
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
                  </View>
                </View>

                <View style={styles.footerContainer} fixed>
                  {/* <Image
                    source={
                      lab_details.uid === "677787DF1CFE2" ? Border : SudhaBorder
                    }
                  /> */}
                  <Image source={{ uri: Footer }} />
                  <View style={{ flexDirection: "row", marginTop: 5 }}>
                    <View style={{ width: "33%" }}>
                      <Text
                        style={styles.text}
                        render={({ pageNumber, totalPages }) =>
                          `Page : ${pageNumber} / ${totalPages}`
                        }
                      />
                    </View>
                    <View
                      style={{ flexDirection: "row", gap: 5, paddingLeft: 50 }}
                    >
                      <Text style={styles.text}>Powered By : </Text>
                      <Image source={LogoDark} style={styles.footerLogo} />
                    </View>
                  </View>
                </View>
              </Page>
            );
          })}

          {packageDetails?.map((pack, index) => (
            <Page
              size={"A4"}
              key={pack?.package_uid}
              style={{ flex: 1, justifyContent: "space-between" }}
            >
              <View>
                {/* <Image
                  source={
                    SudhaHeader
                  }
                  style={{ paddingTop: 15 }}
                  fixed
                /> */}
                <Image source={{ uri: Header }} fixed />
                <Image
                  source={{ uri: imageURL + lab_details?.lab_profile }}
                  style={styles.watermark}
                  fixed
                />

                <View
                  style={{ ...styles.basicDetails, marginBottom: 10 }}
                  fixed
                >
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
                    <Text style={styles.boldText}>
                      Sample ID : <Text>{sample_id}</Text>
                    </Text>
                    <Text>
                      <Text style={styles.boldText}>Registered on : </Text>
                      {moment(
                        sample_processing_log?.patient_registered_on.split(
                          " "
                        )[0]
                      ).format("DD/MM/YYYY")}{" "}
                      {
                        sample_processing_log?.patient_registered_on.split(
                          " "
                        )[1]
                      }
                    </Text>
                    <Text>
                      <Text style={styles.boldText}>
                        Sample Collected on :{" "}
                      </Text>{" "}
                      {moment(
                        sample_processing_log?.sample_collected_on?.split(" ")[0]
                      ).format("DD/MM/YYYY")}{" "}
                      {sample_processing_log?.sample_collected_on?.split(" ")[1]}
                    </Text>
                    {/* <Text><Text style={styles.boldText}>Sample Reported on :</Text> {sample_processing_log?.report_released_on}</Text> */}
                  </View>
                </View>

                <View>
                  <View style={styles.headingContainer}>
                    <Text
                      style={{ ...styles.headingText, textAlign: "center" }}
                    >
                      {pack.package_name}
                    </Text>
                  </View>

                  {pack?.test_data?.map((test) => {
                    let prev_param_heading = "";
                    return (
                      <>
                        <View style={[styles.tableHeaderContainer, styles.mt7]}>
                          <View style={styles.investigationWidth}>
                            <Text
                              style={[styles.headingText, styles.blackText]}
                            >
                              Investigation
                            </Text>
                          </View>
                          <View style={{ ...styles.observedWidth, flexDirection: "row" }}>
                            <Text
                              style={[styles.headingText, styles.blackText]}
                            >
                              Observed Value
                            </Text>
                          </View>
                          <View style={styles.unitWidth}>
                            <Text
                              style={[styles.headingText, styles.blackText]}
                            >
                              Unit
                            </Text>
                          </View>
                          <View style={styles.biologicalWidth}>
                            <Text
                              style={[styles.headingText, styles.blackText]}
                            >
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
                                    paddingTop: "0.5px",
                                  },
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
                                        <Text style={[styles.boldText, { textTransform: "uppercase", marginTop: 8 }]}>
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
                                        style={getObservedValueStyleForPackage(
                                          pack?.package_uid,
                                          item?.parameter_uid,
                                          item?.ref_range,
                                          false
                                        )}
                                      >
                                        {item?.parameter}
                                      </Text>
                                      <Text style={styles.methodText}>
                                        {item?.parameter_method || ""}
                                      </Text>
                                    </View>
                                    <View style={styles.observedWidth}>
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

                                        // console.log(observedValue, panic_low, panic_high)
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
                                    <View style={[
                                      styles.biologicalWidth,
                                      { textAlign: "left" },
                                    ]}>
                                      <Text
                                        // style={getObservedValueStyleForPackage(
                                        //   pack?.package_uid,
                                        //   item?.parameter_uid,
                                        //   item?.ref_range,
                                        //   false
                                        // )}
                                        style={styles.text}
                                      >
                                        {
                                          findNormalRange(item?.ref_range)
                                            .normal_range
                                        }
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
                            {/* <Text style={{ ...styles.boldText, textAlign: "center" }}>
                        Test Footer
                      </Text> */}
                            <Html style={{ ...styles.text, marginTop: 10 }}>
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

                            {/* <Html style={{ ...styles.text, marginTop: 10 }}>
                      {test?.test_footer}</Html> */}
                          </View>
                        )}
                      </>
                    );
                  })}
                </View>
                <View style={styles.endOfReport}>
                  <Text style={styles.boldText}>----- End of Report -----</Text>
                </View>

                {packageDetails.length === index + 1 && (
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

                <View style={styles.signContainer} fixed>
                  <View>
                    {authenticators?.map((item, index) => {
                      return (
                        item?.authenticator_designation === "TECHNICIAN" && (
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
                                Dr. {item?.authenticator_name}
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
                </View>
              </View>

              <View style={styles.footerContainer} fixed>
                {/* <Image
                  source={
                    lab_details.uid === "677787DF1CFE2" ? Border : SudhaBorder
                  }
                /> */}
                <Image source={{ uri: Footer }} />
                <View style={{ flexDirection: "row", marginTop: 5 }}>
                  <View style={{ width: "33%" }}>
                    <Text
                      style={styles.text}
                      render={({ pageNumber, totalPages }) =>
                        `Page : ${pageNumber} / ${totalPages}`
                      }
                    />
                  </View>
                  <View
                    style={{ flexDirection: "row", gap: 5, paddingLeft: 50 }}
                  >
                    <Text style={styles.text}>Powered By : </Text>
                    <Image source={LogoDark} style={styles.footerLogo} />
                  </View>
                </View>
              </View>
            </Page>
          ))}
        </Document>
      );

      const blob = await pdf(pdfDoc).toBlob(); // Convert the document to a Blob
      saveAs(blob, `${reportUid}_${report_status === "INPROGRESS" ? "INTERIM" : report_status}_Report.pdf`); // Trigger download
    } catch (error) {
      console.error("Error generating PDF:", error);
    }
  };

  if (!documentData) {
    <>loading...</>;
  }

  useEffect(() => {
    if (documentData && !hasDownloaded) {
      setStatusReport(documentData?.status);
      handleDownloadPDF();
      setHasDownloaded(true);
    }
  }, [documentData, hasDownloaded, statusReport]);

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <h1>Hello</h1>
    </div>
  );
};

const styles = StyleSheet.create({
  text: {
    fontSize: 8,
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
    width: "40%",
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
    paddingVertical: 2,
  },
  investigationWidth: {
    width: "40%",
  },
  // methodWidth: {
  //   width: "20%",
  //   flexDirection: "row",
  //   justifyContent: "center"
  // },
  observedWidth: {
    width: "25%",
    flexDirection: "row",
    justifyContent: "center"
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
    paddingHorizontal: 24,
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
    marginTop: 2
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
  header: {
    width: "100%",
    objectFit: "contain",
    height: 70,
    paddingTop: 10,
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
    fontSize: 7.5,
  },
  capitalText: {
    // textTransform: "uppercase"
  }
});

export default ReportWebView;