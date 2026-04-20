import React, { useMemo } from 'react';
import { Page, Text, View, Image, Document, StyleSheet } from '@react-pdf/renderer';
import Th_Logo from "../../assets/img/logo-dark.png";
import Html from 'react-pdf-html';
import Up from "../../assets/icons/up-arrow.png"
import Down from "../../assets/icons/down-arrow.png"

const styles = StyleSheet.create({
  text: {
    fontSize: 9,
    textAlign: "justify",
    lineHeight: 1.2,
    fontWeight: 900
  },
  basicContainer: {
    padding: 4,
    borderWidth: 1,
    borderColor: "gray",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 5,
    marginHorizontal: 15
  },
  container: {
    marginHorizontal: 15,
    marginTop: 8
  },
  title: {
    fontSize: 24,
    textAlign: "center",
  },
  image: {
    width: 100,
    height: 100,
  },
  header: {
    fontSize: 12,
    marginBottom: 20,
    textAlign: "center",
    color: "grey",
  },
  pageNumber: {
    position: "absolute",
    fontSize: 12,
    bottom: 30,
    left: 0,
    right: 0,
    textAlign: "center",
    color: "grey",
  },
  table: {
    display: "table",
    borderStyle: "solid",
    borderWidth: 1,
    borderRightWidth: 0,
    borderBottomWidth: 0,
    borderColor: "grey",
    width: "100%",

  },
  tableRow: {
    flexDirection: "row",
    width: "auto"
  },
  tableCol: {
    borderStyle: "solid",
    borderWidth: 1,
    borderLeftWidth: 0,
    borderTopWidth: 0,
    padding: 2,
    borderColor: "grey",
    width: "20%"
  },
  tableCell: {
    marginVertical: 5,
    borderStyle: "solid",
    borderWidth: 1,
    borderLeftWidth: 0,
    borderTopWidth: 0,
    borderColor: "grey",
    width: "20%"
  },
  instructions: {
    padding: 4,
    borderWidth: 1,
    borderColor: "gray",
    marginHorizontal: 15,
    marginBottom: 15
  },
  headerLogo: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    marginTop: 10,
    justifyContent: "space-between",
    marginHorizontal: 12
  },
  signContainer: {
    flexDirection: "row",
    gap: 20,
    paddingHorizontal: 20,
    justifyContent: "space-between",

  }
});

const MyDocument = ({ state, reports, labData, status, profile, authenticators, report_note, testNote, packageReports }) => {

  const currentDate = new Date();

  const formatDate = (date) => {
    const pad = (num) => num.toString().padStart(2, '0');

    const year = date.getFullYear();
    const month = pad(date.getMonth() + 1); // Months are 0-based
    const day = pad(date.getDate());
    const hours = pad(date.getHours());
    const minutes = pad(date.getMinutes());
    const seconds = pad(date.getSeconds());

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }

  const tests = state.testDetails.map(item =>
    item?.param?.map(parameter => {
      const normalRangeArray = parameter?.ref_range
        ?.filter(range => range.gender.toLowerCase() === state.patient_details.gender[0].toLowerCase())
        ?.map(range => { return { normal_range: range.normalrange, panichigh: range.panichigh, paniclow: range.paniclow } })[0];

      const normalRangeString = normalRangeArray?.normal_range;

      return {
        paramid: parameter.parameter_uid,
        paramname: parameter.parameter,
        parameter_units: parameter.parameter_units,
        normal_range: normalRangeString,
        testName: parameter.testname,
        test_uid: item.test_uid,
        parameter_footer: parameter.parameter_footer,
        panichigh: normalRangeArray?.panichigh,
        paniclow: normalRangeArray?.paniclow,
      };

    })
  );

  const updatedAllParams = tests.map(params => {
    const updatedParams = params.map(param => {
      const matchingReport = reports?.find(report => report?.parameter_uid === param?.paramid);
      if (matchingReport && matchingReport.value !== "") {
        return {
          ...param,
          value: matchingReport.value
        };
      }
    }).filter(param => param !== undefined);

    return updatedParams.length > 0 ? updatedParams : null;

  }).filter(params => params !== null);

  let packageTests = [];

  for (let i = 0; i < state.package.length; i++) {
    const packageTestsToAdd = state.package[i].tests.map(item =>
      item?.param?.map(parameter => {
        const normalRangeArray = parameter?.ref_range
          ?.filter(range => range.gender.toLowerCase() === state.patient_details.gender[0].toLowerCase())
          ?.map(range => { return { normal_range: range.normalrange, panichigh: range.panichigh, paniclow: range.paniclow } })[0];

        const normalRangeString = normalRangeArray?.normal_range;

        return {
          paramid: parameter.parameter_uid,
          paramname: parameter.parameter,
          parameter_units: parameter.parameter_units,
          normal_range: normalRangeString,
          testName: parameter.testname,
          test_uid: item.test_uid,
          parameter_footer: parameter.parameter_footer,
          panichigh: normalRangeArray?.panichigh,
          paniclow: normalRangeArray?.paniclow,
        }

      })
    );
    const dataToUpdate = {
      package_uid: state.package[i].package_uid,
      package_name: state.package[i].package_name,
      tests: packageTestsToAdd
    }

    packageTests.push(dataToUpdate);
  }

  let updatedAllParamsOfPackage = [];

  for (let i = 0; i < packageTests.length; i++) {

    const updatedAllParamsOfPackageToAdd = packageTests[i].tests.map(params => {
      const updatedParams = params.map(param => {
        const matchingReport = packageReports?.find(report => report?.parameter_uid === param?.paramid);
        if (matchingReport && matchingReport.value !== "") {
          return {
            ...param,
            value: matchingReport.value
          };
        }
      }).filter(param => param !== undefined);

      return updatedParams.length > 0 ? updatedParams : null;

    }).filter(params => params !== null);

    const dataToUpdate = {
      package_uid: packageTests[i].package_uid,
      package_name: packageTests[i].package_name,
      tests: updatedAllParamsOfPackageToAdd
    }

    updatedAllParamsOfPackage.push(dataToUpdate);

  }

  const updated_at = () => {

    if (state.sample_collection_details.updated_at) {
      return state.sample_collection_details.updated_at
    }

    const sampleCollectionDetails = state.sample_collection_details;

    const createdAtDate = new Date(sampleCollectionDetails?.created_at?.replace(" ", "T") + "Z");

    // Add 5 minutes to the Date object
    createdAtDate.setMinutes(createdAtDate?.getMinutes() + 5);

    // Format the Date object back to a string in the original format
    const updatedCreatedAt = createdAtDate?.toISOString()?.slice(0, 19)?.replace("T", " ");

    // Update the object
    sampleCollectionDetails.created_at = updatedCreatedAt;

    return sampleCollectionDetails.created_at;

  }

  const cachedUpdatedAt = useMemo(
    () => updated_at(),
    [state.sample_collection_details.updated_at]
  );

  let prevTestName = null;

  return (
    <Document>

      {/* Individual Tests */}
      {
        updatedAllParams?.map((tests, index) => {
          return (
            <Page size={"A4"} key={index}>
              <View style={styles.headerLogo}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <View style={{ width: "35%", borderRightWidth: 1, borderColor: "#2E4350", paddingRight: 6, margin: 4 }}>
                    <Image src={profile} style={{ objectFit: "contain", height: 50 }} />
                  </View>
                  <View style={{ width: "50%" }}>
                    <Text style={styles.text}><Text style={{ ...styles.text, fontWeight: "bold", color: "#2E4350", flexWrap: "wrap" }}>Office : </Text>{labData.lab_name}, {labData.state}, {labData.district}, {labData.address}</Text>
                    <View style={{ flexDirection: "row", gap: 5 }}>
                      <Text style={styles.text}><Text style={{ ...styles.text, fontWeight: "bold", color: "#2E4350" }}>Tel :</Text> {labData.phone}</Text>
                      <Text style={styles.text}><Text style={{ ...styles.text, fontWeight: "bold", color: "#2E4350" }}>Email :</Text> {labData.email}</Text>
                    </View>
                  </View>
                </View>
                <View style={{ width: "18%", margin: 4 }}>
                  <Image src={Th_Logo} />
                </View>
              </View>

              <View style={{ ...styles.basicContainer, marginTop: 10 }} fixed>
                <View style={{ flexDirection: "row", gap: 10, width: "33%" }}>
                  <View>
                    <Text style={styles.text}>Report ID</Text>
                    <Text style={styles.text}>Patient ID</Text>
                    <Text style={styles.text}>Name</Text>
                    <Text style={styles.text}>Mobile</Text>
                    <Text style={styles.text}>Address</Text>
                  </View>
                  <View>
                    <Text style={styles.text}>&nbsp;&nbsp;: {state.report_uid}</Text>
                    <Text style={styles.text}>&nbsp;&nbsp;: {state.patient_details.patient_uid}</Text>
                    <Text style={styles.text}>&nbsp;&nbsp;: {state.patient_details.patient_name}</Text>
                    <Text style={styles.text}>&nbsp;&nbsp;: {state.patient_details.mobile}</Text>
                    <Text style={styles.text}>&nbsp;&nbsp;: {state.patient_details.street_address}, {state.patient_details.city}, {state.patient_details.district}, {state.patient_details.state}</Text>
                    <Text style={styles.text}></Text>
                  </View>
                </View>

                <View style={{ flexDirection: "row", width: "33%" }}>
                  <View>
                    <Text style={styles.text}>Age</Text>
                    <Text style={styles.text}>Gender</Text>
                    <Text style={styles.text}>Ref By</Text>
                  </View>
                  <View>
                    <Text style={styles.text}>&nbsp;&nbsp;: &nbsp;&nbsp;&nbsp;{state.patient_details.age} Years</Text>
                    <Text style={styles.text}>&nbsp;&nbsp;: &nbsp;&nbsp;&nbsp;{state.patient_details.gender}</Text>
                    <Text style={styles.text}>&nbsp;&nbsp;: &nbsp;&nbsp;&nbsp;{state.referred_by === "SELF" ? "SELF" : `Dr. ${state.refferer_details.doctor_name}`}</Text>
                  </View>
                </View>

                <View style={{ flexDirection: "row", width: "33%" }}>
                  <View>
                    <Text style={styles.text}>Registered</Text>
                    <Text style={styles.text}>Collected</Text>
                    <Text style={styles.text}>Reported</Text>
                    <Text style={styles.text}>Report Status</Text>
                  </View>
                  <View>
                    <Text style={styles.text}>&nbsp;&nbsp;: &nbsp;&nbsp;&nbsp;{state.patient_details.created_at}</Text>
                    <Text style={styles.text}>&nbsp;&nbsp;: &nbsp;&nbsp;&nbsp;{cachedUpdatedAt}</Text>
                    <Text style={styles.text}>&nbsp;&nbsp;: &nbsp;&nbsp;&nbsp;{formatDate(currentDate)}</Text>
                    <Text style={styles.text}>&nbsp;&nbsp;: &nbsp;&nbsp;&nbsp;{status.toUpperCase()}</Text>
                  </View>
                </View>
              </View>

              <View style={styles.basicContainer}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 20 }}>
                  <View style={{ width: "45%" }}>
                    <Text style={styles.text}>Collected at :</Text>
                    <Text style={styles.text}>{state.lab_center_name}, {state.center_address}</Text>
                  </View>
                  <View style={{ width: "45%" }}>
                    <Text style={styles.text}>Process at :</Text>
                    <Text style={styles.text}>{labData.lab_name}, {labData.state}, {labData.district}, {labData.address}</Text>
                  </View>
                </View>
              </View>

              <View style={{ paddingHorizontal: 15 }}>
                <View style={styles.table}>
                  <View style={styles.tableRow}>
                    <View style={styles.tableCol}>
                      <Text style={styles.text}>Test Name</Text>
                    </View>
                    <View style={{ ...styles.tableCol, width: "38%" }}>
                      <Text style={styles.text}>Parameter Name</Text>
                    </View>
                    <View style={{ ...styles.tableCol, width: "12%" }}>
                      <Text style={styles.text}>Results</Text>
                    </View>
                    <View style={{ ...styles.tableCol, width: "10%" }}>
                      <Text style={styles.text}>Units</Text>
                    </View>
                    <View style={styles.tableCol}>
                      <Text style={styles.text}>Bio. Ref. Interval</Text>
                    </View>
                  </View>

                  {tests.map((item, index) => {

                    let isBold = "";
                    // Check if the current testName is different from the previous one
                    const showTestName = item.testName !== prevTestName;

                    // Update the previous testName with the current one
                    prevTestName = item.testName;

                    try {
                      if ((Number(item?.value) !== NaN && Number(item?.paniclow) !== NaN)) {

                        if ((Number(item?.value) < Number(item?.paniclow))) {

                          isBold = "down";
                        } else if ((Number(item?.value) !== NaN && Number(item?.panichigh) !== NaN)) {

                          if ((Number(item?.value) > Number(item?.panichigh))) {
                            isBold = "high";
                          }
                        }
                      }

                    } catch (error) {
                      console.log(error)
                    }

                    return (
                      <View style={styles.tableRow} key={index + 100}>
                        {showTestName ? (
                          <View style={styles.tableCol}>
                            <Text style={styles.text}>{item.testName}</Text>
                          </View>
                        ) : <View style={styles.tableCol}>
                          <Text style={styles.text}></Text>
                        </View>}
                        <View style={{ ...styles.tableCol, width: "38%" }}>
                          <Text style={{ ...styles.text, lineHeight: 0 }}>{item?.paramname}</Text>

                          <Html style={{ ...styles.text, flexDirection: "row", alignItems: "center", color: "gray", fontSize: 7, marginTop: 0 }}>
                            {item.parameter_footer !== null ? `(${item.parameter_footer})` : ""}</Html>
                        </View>
                        <View style={{ ...styles.tableCol, width: "12%" }}>
                          <Text style={{ ...styles.text, color: isBold === "down" || isBold === "high" ? "red" : "black" }} >{item?.value}{isBold === "high" && <Image source={Up} />}{isBold === "down" && <Image source={Down} />}</Text>
                        </View>
                        <View style={{ ...styles.tableCol, width: "10%" }}>
                          <Text style={styles.text}>{item?.parameter_units}</Text>
                        </View>
                        <View style={styles.tableCol}>
                          <Text style={styles.text}>{item?.normal_range}</Text>
                        </View>
                      </View>
                    )
                  })}

                </View>
              </View>

              {(index !== updatedAllParams.length - 1) && (
                <>
                  <View style={styles.container}>
                    {state?.testDetails?.map((item, index) => {
                      return (item.testname === tests[0].testName) && (
                        <View style={{ marginTop: 10 }} key={index}>
                          {item.test_footer !== null && <Text style={{ ...styles.text, fontWeight: "bold", lineHeight: 0 }}>{item.testname}</Text>}
                          <Html style={{ ...styles.text, color: "gray", fontSize: 7, marginTop: 0 }}>{item.test_footer !== null ? item.test_footer : ""}</Html>
                        </View>
                      )
                    })}
                  </View>

                  <View style={{ alignItems: "center", marginVertical: 10 }}>
                    <Text style={styles.text}>----------- End of Report -------------</Text>
                  </View>

                  {testNote[tests[0].test_uid] !== undefined && testNote[tests[0]?.test_uid] !== '' &&
                    <View style={styles.instructions}>
                      <Text style={{ ...styles.text, textAlign: "center" }}>Test Note</Text>
                      <Html style={styles.text}>
                        {testNote[tests[0]?.test_uid]}
                      </Html>
                    </View>
                  }

                  <View style={styles.signContainer}>
                    <View>
                      {
                        authenticators.map((item, index) => {
                          return item.authenticator_designation === "TECHNICIAN" && (
                            <View key={item.authenticator_designation + index}>
                              <Image source={item.authenticator_signature} style={{ width: 80 }} />
                              <Text style={styles.text}>{item.authenticator_name}</Text>
                              <Text style={styles.text}>{item.authenticator_designation}</Text>
                            </View>
                          )
                        })
                      }
                    </View>

                    <View>
                      <View style={{ flexDirection: "row", gap: 10 }}>
                        {
                          authenticators.map((item, index) => {
                            return (item.authenticator_designation !== "TECHNICIAN" && item.authenticator_designation !== "FRONT_DESK") && (
                              <View key={item.authenticator_designation + index}>
                                <Image source={item.authenticator_signature} style={{ width: 80 }} />
                                <Text style={styles.text}>Dr. {item.authenticator_name}</Text>
                                <Text style={styles.text}>{item.authenticator_designation}</Text>
                              </View>
                            )
                          })
                        }
                      </View>
                    </View>

                  </View>
                </>
              )}

              {(index === updatedAllParams.length - 1) &&
                (
                  <>

                    <View style={styles.container}>
                      {state?.testDetails?.map((item, index) => {
                        return (item.testname === tests[0].testName) && (
                          <View style={{ marginTop: 10 }} key={index}>
                            {item.test_footer !== null && <Text style={{ ...styles.text, fontWeight: "bold", lineHeight: 0 }}>{item.testname}</Text>}
                            <Html style={{ ...styles.text, color: "gray", fontSize: 7, marginTop: 0 }}>{item.test_footer !== null ? item.test_footer : ""}</Html>
                          </View>
                        )
                      })}
                    </View>

                    <View style={{ alignItems: "center", marginVertical: 10 }}>
                      <Text style={styles.text}>----------- End of Report -------------</Text>
                    </View>

                    {testNote[tests[0].test_uid] !== undefined && testNote[tests[0].test_uid] !== '' &&
                      <View style={styles.instructions}>
                        <Text style={{ ...styles.text, textAlign: "center" }}>Test Note</Text>
                        <Html style={styles.text}>
                          {testNote[tests[0].test_uid]}
                        </Html>
                      </View>
                    }

                    <View style={styles.instructions}>
                      <Text style={{ ...styles.text, textAlign: "center" }}>IMPORTANT INSTRUCTIONS</Text>
                      <Text style={{ ...styles.text, marginTop: 10 }}>* Test results released pertain to the specimen submitted .</Text>
                      <Text style={styles.text}>* All test results are dependent on the quality of the sample received by the Laboratory .</Text>
                      <Text style={styles.text}>* Laboratory investigations are only a tool to facilitate in arriving at a diagnosis and should be clinically correlated by the Referring Physician .</Text>
                      <Text style={styles.text}>* Sample repeats are accepted on request of Referring Physician within 7 days post reporting.</Text>
                      <Text style={styles.text}>* Computerized digitally signed report. Not valid for MLC purpose.</Text>
                    </View>

                    <View style={styles.signContainer}>
                      <View>
                        {
                          authenticators.map((item, index) => {
                            return item.authenticator_designation === "TECHNICIAN" && (
                              <View key={item.authenticator_designation + index}>
                                <Image source={item.authenticator_signature} style={{ width: 80 }} />
                                <Text style={styles.text}>{item.authenticator_name}</Text>
                                <Text style={styles.text}>{item.authenticator_designation}</Text>
                              </View>
                            )
                          })
                        }
                      </View>

                      <View>
                        <View style={{ flexDirection: "row", gap: 10 }}>
                          {
                            authenticators.map((item, index) => {
                              return (item.authenticator_designation !== "TECHNICIAN" && item.authenticator_designation !== "FRONT_DESK") && (
                                <View key={item.authenticator_designation + index}>
                                  <Image source={item.authenticator_signature} style={{ width: 80 }} />
                                  <Text style={styles.text}>Dr. {item.authenticator_name}</Text>
                                  <Text style={styles.text}>{item.authenticator_designation}</Text>
                                </View>
                              )
                            })
                          }
                        </View>
                      </View>
                    </View>

                    {report_note !== '' &&
                      <View style={{ ...styles.instructions, marginTop: 10 }}>
                        <Text style={{ ...styles.text, textAlign: "center" }}>Report Note</Text>
                        <View>
                          <>
                            <Html style={styles.text}>
                              {report_note}
                            </Html>
                          </>
                        </View>
                      </View>
                    }
                  </>
                )
              }
            </Page>
          )
        })
      }

      {/* Packages  */}
      {
        updatedAllParamsOfPackage?.map((packages, index) => {
          return (
            <Page size={"A4"} key={index} style={{paddingBottom: 13.5}}>
              <View style={styles.headerLogo} fixed>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <View style={{ width: "35%", borderRightWidth: 1, borderColor: "#2E4350", paddingRight: 6, margin: 4 }}>
                    <Image src={profile} style={{ objectFit: "contain", height: 50 }} />
                  </View>
                  <View style={{ width: "50%" }}>
                    <Text style={styles.text}><Text style={{ ...styles.text, fontWeight: "bold", color: "#2E4350", flexWrap: "wrap" }}>Office : </Text>{labData.lab_name}, {labData.state}, {labData.district}, {labData.address}</Text>
                    <View style={{ flexDirection: "row", gap: 5 }}>
                      <Text style={styles.text}><Text style={{ ...styles.text, fontWeight: "bold", color: "#2E4350" }}>Tel :</Text> {labData.phone}</Text>
                      <Text style={styles.text}><Text style={{ ...styles.text, fontWeight: "bold", color: "#2E4350" }}>Email :</Text> {labData.email}</Text>
                    </View>
                  </View>
                </View>
                <View style={{ width: "18%", margin: 4 }}>
                  <Image src={Th_Logo} />
                </View>
              </View>

              <View style={{ ...styles.basicContainer, marginTop: 10 }} fixed>
                <View style={{ flexDirection: "row", gap: 10, width: "33%" }}>
                  <View>
                    <Text style={styles.text}>Report ID</Text>
                    <Text style={styles.text}>Patient ID</Text>
                    <Text style={styles.text}>Name</Text>
                    <Text style={styles.text}>Mobile</Text>
                    <Text style={styles.text}>Address</Text>
                  </View>
                  <View>
                    <Text style={styles.text}>&nbsp;&nbsp;: {state.report_uid}</Text>
                    <Text style={styles.text}>&nbsp;&nbsp;: {state.patient_details.patient_uid}</Text>
                    <Text style={styles.text}>&nbsp;&nbsp;: {state.patient_details.patient_name}</Text>
                    <Text style={styles.text}>&nbsp;&nbsp;: {state.patient_details.mobile}</Text>
                    <Text style={styles.text}>&nbsp;&nbsp;: {state.patient_details.street_address}, {state.patient_details.city}, {state.patient_details.district}, {state.patient_details.state}</Text>
                    <Text style={styles.text}></Text>
                  </View>
                </View>

                <View style={{ flexDirection: "row", width: "33%" }}>
                  <View>
                    <Text style={styles.text}>Age</Text>
                    <Text style={styles.text}>Gender</Text>
                    <Text style={styles.text}>Ref By</Text>
                  </View>
                  <View>
                    <Text style={styles.text}>&nbsp;&nbsp;: &nbsp;&nbsp;&nbsp;{state.patient_details.age} Years</Text>
                    <Text style={styles.text}>&nbsp;&nbsp;: &nbsp;&nbsp;&nbsp;{state.patient_details.gender}</Text>
                    <Text style={styles.text}>&nbsp;&nbsp;: &nbsp;&nbsp;&nbsp;{state.referred_by === "SELF" ? "SELF" : `Dr. ${state.refferer_details.doctor_name}`}</Text>
                  </View>
                </View>

                <View style={{ flexDirection: "row", width: "33%" }}>
                  <View>
                    <Text style={styles.text}>Registered</Text>
                    <Text style={styles.text}>Collected</Text>
                    <Text style={styles.text}>Reported</Text>
                    <Text style={styles.text}>Report Status</Text>
                  </View>
                  <View>
                    <Text style={styles.text}>&nbsp;&nbsp;: &nbsp;&nbsp;&nbsp;{state.patient_details.created_at}</Text>
                    <Text style={styles.text}>&nbsp;&nbsp;: &nbsp;&nbsp;&nbsp;{cachedUpdatedAt}</Text>
                    <Text style={styles.text}>&nbsp;&nbsp;: &nbsp;&nbsp;&nbsp;{formatDate(currentDate)}</Text>
                    <Text style={styles.text}>&nbsp;&nbsp;: &nbsp;&nbsp;&nbsp;{status.toUpperCase()}</Text>
                  </View>
                </View>
              </View>

              <View style={styles.basicContainer} fixed>
                <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 20 }}>
                  <View style={{ width: "45%" }}>
                    <Text style={styles.text}>Collected at :</Text>
                    <Text style={styles.text}>{state.lab_center_name}, {state.center_address}</Text>
                  </View>
                  <View style={{ width: "45%" }}>
                    <Text style={styles.text}>Process at :</Text>
                    <Text style={styles.text}>{labData.lab_name}, {labData.state}, {labData.district}, {labData.address}</Text>
                  </View>
                </View>
              </View>

              <View style={{ padding: 15 }}>
                <Text style={{ fontSize: 13 }}>{packages.package_name}</Text>
              </View>

              <View style={{ paddingHorizontal: 15, gap: 10 }}>
                <View style={styles.table}>
                  <View style={styles.tableRow} fixed>
                    <View style={styles.tableCol}>
                      <Text style={styles.text}>Test Name</Text>
                    </View>
                    <View style={{ ...styles.tableCol, width: "38%" }}>
                      <Text style={styles.text}>Parameter Name</Text>
                    </View>
                    <View style={{ ...styles.tableCol, width: "12%" }}>
                      <Text style={styles.text}>Results</Text>
                    </View>
                    <View style={{ ...styles.tableCol, width: "10%" }}>
                      <Text style={styles.text}>Units</Text>
                    </View>
                    <View style={styles.tableCol}>
                      <Text style={styles.text}>Bio. Ref. Interval</Text>
                    </View>
                  </View>
                  {
                    packages.tests.map((tests) => (
                      tests.map((item, index) => {

                        let isBold = "";
                        // Check if the current testName is different from the previous one
                        const showTestName = item.testName !== prevTestName;

                        // Update the previous testName with the current one
                        prevTestName = item.testName;

                        try {
                          if ((Number(item?.value) !== NaN && Number(item?.paniclow) !== NaN)) {

                            if ((Number(item?.value) < Number(item?.paniclow))) {

                              isBold = "down";
                            } else if ((Number(item?.value) !== NaN && Number(item?.panichigh) !== NaN)) {

                              if ((Number(item?.value) > Number(item?.panichigh))) {
                                isBold = "high";
                              }
                            }
                          }

                        } catch (error) {
                          console.log(error)
                        }

                        return (
                          <View style={styles.tableRow} key={index + 100}>
                            {showTestName ? (
                              <View style={styles.tableCol}>
                                <Text style={styles.text}>{item.testName}</Text>
                              </View>
                            ) : <View style={styles.tableCol}>
                              <Text style={styles.text}></Text>
                            </View>}
                            <View style={{ ...styles.tableCol, width: "38%" }}>
                              <Text style={{ ...styles.text, lineHeight: 0 }}>{item?.paramname}</Text>

                              <Html style={{ ...styles.text, flexDirection: "row", alignItems: "center", color: "gray", fontSize: 7, marginTop: 0 }}>
                                {item.parameter_footer !== null ? `(${item.parameter_footer})` : ""}</Html>
                            </View>
                            <View style={{ ...styles.tableCol, width: "12%" }}>
                              <Text style={{ ...styles.text, color: isBold === "down" || isBold === "high" ? "red" : "black" }} >{item?.value}{isBold === "high" && <Image source={Up} />}{isBold === "down" && <Image source={Down} />}</Text>
                            </View>
                            <View style={{ ...styles.tableCol, width: "10%" }}>
                              <Text style={styles.text}>{item?.parameter_units}</Text>
                            </View>
                            <View style={styles.tableCol}>
                              <Text style={styles.text}>{item?.normal_range}</Text>
                            </View>
                          </View>
                        )
                      })
                    )
                    )
                  }
                </View>
              </View>

              {(index !== updatedAllParamsOfPackage.length - 1) && (
                <>
                  <View style={styles.container}>
                    {state?.testDetails?.map((item, index) => {
                      return (item.testname === tests[0].testName) && (
                        <View style={{ marginTop: 10 }} key={index}>
                          {item.test_footer !== null && <Text style={{ ...styles.text, fontWeight: "bold", lineHeight: 0 }}>{item.testname}</Text>}
                          <Html style={{ ...styles.text, color: "gray", fontSize: 7, marginTop: 0 }}>{item.test_footer !== null ? item.test_footer : ""}</Html>
                        </View>
                      )
                    })}
                  </View>

                  <View style={{ alignItems: "center", marginVertical: 10 }}>
                    <Text style={styles.text}>----------- End of Report -------------</Text>
                  </View>

                  {testNote[tests[0].test_uid] !== undefined && testNote[tests[0]?.test_uid] !== '' &&
                    <View style={styles.instructions}>
                      <Text style={{ ...styles.text, textAlign: "center" }}>Test Note</Text>
                      <Html style={styles.text}>
                        {testNote[tests[0]?.test_uid]}
                      </Html>
                    </View>
                  }

                  <View style={styles.signContainer}>
                    <View>
                      {
                        authenticators.map((item, index) => {
                          return item.authenticator_designation === "TECHNICIAN" && (
                            <View key={item.authenticator_designation + index}>
                              <Image source={item.authenticator_signature} style={{ width: 80 }} />
                              <Text style={styles.text}>{item.authenticator_name}</Text>
                              <Text style={styles.text}>{item.authenticator_designation}</Text>
                            </View>
                          )
                        })
                      }
                    </View>

                    <View>
                      <View style={{ flexDirection: "row", gap: 10 }}>
                        {
                          authenticators.map((item, index) => {
                            return (item.authenticator_designation !== "TECHNICIAN" && item.authenticator_designation !== "FRONT_DESK") && (
                              <View key={item.authenticator_designation + index}>
                                <Image source={item.authenticator_signature} style={{ width: 80 }} />
                                <Text style={styles.text}>Dr. {item.authenticator_name}</Text>
                                <Text style={styles.text}>{item.authenticator_designation}</Text>
                              </View>
                            )
                          })
                        }
                      </View>
                    </View>

                  </View>
                </>
              )}

              {(index === updatedAllParamsOfPackage.length - 1) &&
                (
                  <>

                    <View style={styles.container}>
                      {state?.testDetails?.map((item, index) => {
                        return (item.testname === tests[0].testName) && (
                          <View style={{ marginTop: 10 }} key={index}>
                            {item.test_footer !== null && <Text style={{ ...styles.text, fontWeight: "bold", lineHeight: 0 }}>{item.testname}</Text>}
                            <Html style={{ ...styles.text, color: "gray", fontSize: 7, marginTop: 0 }}>{item.test_footer !== null ? item.test_footer : ""}</Html>
                          </View>
                        )
                      })}
                    </View>

                    <View style={{ alignItems: "center", marginVertical: 10 }}>
                      <Text style={styles.text}>----------- End of Report -------------</Text>
                    </View>

                    {testNote[tests[0].test_uid] !== undefined && testNote[tests[0].test_uid] !== '' &&
                      <View style={styles.instructions}>
                        <Text style={{ ...styles.text, textAlign: "center" }}>Test Note</Text>
                        <Html style={styles.text}>
                          {testNote[tests[0].test_uid]}
                        </Html>
                      </View>
                    }

                    <View style={styles.instructions}>
                      <Text style={{ ...styles.text, textAlign: "center" }}>IMPORTANT INSTRUCTIONS</Text>
                      <Text style={{ ...styles.text, marginTop: 10 }}>* Test results released pertain to the specimen submitted .</Text>
                      <Text style={styles.text}>* All test results are dependent on the quality of the sample received by the Laboratory .</Text>
                      <Text style={styles.text}>* Laboratory investigations are only a tool to facilitate in arriving at a diagnosis and should be clinically correlated by the Referring Physician .</Text>
                      <Text style={styles.text}>* Sample repeats are accepted on request of Referring Physician within 7 days post reporting.</Text>
                      <Text style={styles.text}>* Computerized digitally signed report. Not valid for MLC purpose.</Text>
                    </View>

                    <View style={styles.signContainer}>
                      <View>
                        {
                          authenticators.map((item, index) => {
                            return item.authenticator_designation === "TECHNICIAN" && (
                              <View key={item.authenticator_designation + index}>
                                <Image source={item.authenticator_signature} style={{ width: 80 }} />
                                <Text style={styles.text}>{item.authenticator_name}</Text>
                                <Text style={styles.text}>{item.authenticator_designation}</Text>
                              </View>
                            )
                          })
                        }
                      </View>

                      <View>
                        <View style={{ flexDirection: "row", gap: 10 }}>
                          {
                            authenticators.map((item, index) => {
                              return (item.authenticator_designation !== "TECHNICIAN" && item.authenticator_designation !== "FRONT_DESK") && (
                                <View key={item.authenticator_designation + index}>
                                  <Image source={item.authenticator_signature} style={{ width: 80 }} />
                                  <Text style={styles.text}>Dr. {item.authenticator_name}</Text>
                                  <Text style={styles.text}>{item.authenticator_designation}</Text>
                                </View>
                              )
                            })
                          }
                        </View>
                      </View>
                    </View>

                    {report_note !== '' &&
                      <View style={{ ...styles.instructions, marginTop: 10 }}>
                        <Text style={{ ...styles.text, textAlign: "center" }}>Report Note</Text>
                        <View>
                          <>
                            <Html style={styles.text}>
                              {report_note}
                            </Html>
                          </>
                        </View>
                      </View>
                    }
                  </>
                )
              }
            </Page>
          )
        })
      }
    </Document>
  )
};

export default MyDocument;