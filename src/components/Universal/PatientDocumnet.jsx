import React from 'react'
import { Page, Text, View, Image, Document, StyleSheet } from '@react-pdf/renderer';
import Logo from "../../assets/img/logo-dark.png";

const styles = StyleSheet.create({
    container: {
        borderWidth: 1,
        margin: 10,
        borderColor: "black"
    },
    header: {
        padding: 5,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center"
    },
    text: {
        fontSize: 9,
        textAlign: "justify",
        lineHeight: 1.5,
    },
    billContainer: {
        borderWidth: 1,
        paddingVertical: 5,
        borderRightWidth: 0,
        borderLeftWidth: 0,
        borderColor: "black"
    },
    basicInfoContainer: {
        padding: 10,
        flexDirection: "row",
        justifyContent: "space-between",
    },
    basicData: {
        flexDirection: "row",
        gap: 10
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
        width: "auto",
        textAlign: "center"
    },
    tableCol: {
        borderStyle: "solid",
        borderWidth: 1,
        borderLeftWidth: 0,
        borderTopWidth: 0,
        padding: 3,
        borderColor: "grey",
        width: "25%",
        textAlign: "center"
    },
    tableCell: {
        marginVertical: 5,
        borderStyle: "solid",
        borderWidth: 1,
        borderLeftWidth: 0,
        borderTopWidth: 0,
        borderColor: "grey",
        width: "25%"
    },
    headerLogo: {
        flexDirection: "row",
        gap: 10,
        alignItems: "center",
        marginTop: 10,
        justifyContent: "space-between",

    },
    signContainer: {
        flexDirection: "row",
        gap: 20,
        paddingHorizontal: 20,
        marginTop: 20
    }
})

const PatientDocumnet = ({ documentData, profile, authenticators }) => {

    const currentDate = new Date().toLocaleString();

    const ones = [
        'Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
        'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'
    ];

    // Define an array of words representing tens
    const tens = [
        '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'
    ];

    // Function to convert a number to words
    function numberToWords(num) {
        if (num < 20) {
            return ones[num];
        } else if (num < 100) {
            return tens[Math.floor(num / 10)] + (num % 10 !== 0 ? ' ' + ones[num % 10] : '');
        } else if (num < 1000) {
            return ones[Math.floor(num / 100)] + ' Hundred' + (num % 100 !== 0 ? ' ' + numberToWords(num % 100) : '');
        } else if (num < 1000000) {
            return numberToWords(Math.floor(num / 1000)) + ' Thousand' + (num % 1000 !== 0 ? ' ' + numberToWords(num % 1000) : '');
        } else if (num < 1000000000) {
            return numberToWords(Math.floor(num / 1000000)) + ' Million' + (num % 1000000 !== 0 ? ' ' + numberToWords(num % 1000000) : '');
        } else {
            return 'Number is too large to convert';
        }
    }

    const netPay = documentData?.payment.net_pay || 0;
    const balance = documentData?.payment.balance || 0;

    const result = netPay - balance;

    let sNo = 0;

    return (
        <Document>
            <Page size={"A4"}>
                <View style={styles.container}>
                    <View style={styles.headerLogo}>
                        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                            <View style={{ width: "35%", borderRightWidth: 1, borderColor: "#2E4350", paddingRight: 6, margin: 4 }}>
                                <Image src={profile} style={{ objectFit: "contain", height: 50 }} />
                            </View>
                            <View style={{ width: "50%" }}>
                                <Text style={styles.text}><Text style={{ ...styles.text, fontWeight: "bold", color: "#2E4350" }}>Office : </Text>{documentData?.lab_name}, {documentData?.lab_address}, {documentData?.lab_district}, {documentData?.lab_state}</Text>
                                <View style={{ flexDirection: "row", gap: 5 }}>
                                    <Text style={styles.text}><Text style={{ ...styles.text, fontWeight: "bold", color: "#2E4350" }}>Tel :</Text> {documentData?.lab_phone}</Text>
                                </View>
                            </View>
                        </View>
                        <View style={{ width: "18%", margin: 4 }}>
                            <Image src={Logo} />
                        </View>
                    </View>

                    <View style={{ ...styles.billContainer, alignItems: "center" }}>
                        <Text style={styles.text}>BILL</Text>
                    </View>

                    <View style={styles.basicInfoContainer}>
                        <View style={styles.basicData}>
                            <View>
                                {/* <Text style={styles.text}>Pt. Reg. No.</Text> */}
                                <Text style={styles.text}>Pt. Name</Text>
                                <Text style={styles.text}>Pt. Age/Sex</Text>
                                <Text style={styles.text}>Ref. By</Text>
                                <Text style={styles.text}>Address</Text>
                            </View>
                            <View>
                                {/* <Text style={styles.text}>: </Text> */}
                                <Text style={styles.text}>: {documentData?.patient_initial} {documentData?.first_name} {documentData?.middle_name} {documentData?.last_name}</Text>
                                <Text style={styles.text}>: {documentData?.age} Yrs. / {documentData?.gender}</Text>
                                <Text style={styles.text}>: {documentData?.referred_by === "SELF" ? "SELF" : `Dr. ${documentData?.referred_by}`}</Text>
                                <Text style={styles.text}>: {documentData.street_address}, {documentData.city}, {documentData.district}, {documentData.state}</Text>
                            </View>
                        </View>

                        <View style={styles.basicData}>
                            <View>
                                {/* <Text style={styles.text}>Bill No.</Text> */}
                                <Text style={styles.text}>Bill Date</Text>
                                <Text style={styles.text}>Mobile No.</Text>
                                {/* <Text style={styles.text}>Receipt No.</Text> */}
                            </View>
                            <View>
                                {/* <Text style={styles.text}>: 7</Text> */}
                                <Text style={styles.text}>: {currentDate}</Text>
                                <Text style={styles.text}>: {documentData?.mobile}</Text>
                                {/* <Text style={styles.text}>: S/7</Text> */}
                            </View>
                        </View>
                    </View>

                    <View style={styles.table}>
                        <View style={styles.tableRow}>
                            <View style={{ ...styles.tableCol, width: "8%" }}>
                                <Text style={styles.text}>S. No.</Text>
                            </View>

                            <View style={{ ...styles.tableCol, width: "70%" }}>
                                <Text style={styles.text}>Test Name / Package Name</Text>
                            </View>
                            <View style={{ ...styles.tableCol, width: "22%" }}>
                                <Text style={styles.text}>Price (In Rs.)</Text>
                            </View>
                        </View>
                        {documentData?.test?.map((item, index) => {
                            sNo++;
                            return (<View style={styles.tableRow} key={index}>
                                <View style={{ ...styles.tableCol, width: "8%" }}>
                                    <Text style={styles.text}>{sNo}</Text>
                                </View>
                                <View style={{ ...styles.tableCol, width: "70%" }}>
                                    <Text style={styles.text}>{item.testname}</Text>
                                </View>
                                <View style={{ ...styles.tableCol, width: "22%" }}>
                                    <Text style={styles.text}>{item.test_price} /-</Text>

                                </View>
                            </View>)
                        })}
                        {
                            documentData?.package?.map(pack => {
                                sNo++;
                                return (
                                    <View style={styles.tableRow} key={pack.key}>
                                        <View style={{ ...styles.tableCol, width: "8%" }}>
                                            <Text style={styles.text}>{sNo}</Text>
                                        </View>
                                        <View style={{ ...styles.tableCol, width: "70%" }}>
                                            <Text style={styles.text}>{pack.package_name}</Text>
                                        </View>
                                        <View style={{ ...styles.tableCol, width: "22%" }}>
                                            <Text style={styles.text}>{pack.package_price} /-</Text>
                                        </View>
                                    </View>
                                )
                            }
                            )
                        }
                    </View>

                    <View style={styles.basicInfoContainer}>
                        <View style={styles.basicData}>
                            <View>
                                <Text style={styles.text}>In Words :-</Text>
                                <Text style={styles.text}>{numberToWords(result)} Rupees/-</Text>
                            </View>
                        </View>

                        <View style={styles.basicData}>
                            <View>
                                {documentData?.payment.home_charges !== 0 && <Text style={styles.text}>Home Collection</Text>}
                                {documentData?.e_locker_fee !== 0 && <Text style={styles.text}>E Locker fee</Text>}
                                <Text style={styles.text}>Total Amount</Text>
                                <Text style={styles.text}>Discount Amount</Text>
                                <Text style={styles.text}>Total Payable</Text>
                                <Text style={styles.text}>Paying Now</Text>
                                <Text style={styles.text}>Payment Mode</Text>
                                <Text style={styles.text}>Balance Amount</Text>
                            </View>
                            <View>
                                {documentData?.payment.home_charges !== 0 && <Text style={styles.text}>: Rs. {documentData?.payment.home_charges} /-</Text>}

                                {documentData?.e_locker_fee !== 0 && <Text style={styles.text}>: Rs. {documentData?.e_locker_fee} /-</Text>}

                                <Text style={styles.text}>: Rs. {documentData?.payment.total_amt} /-</Text>

                                <Text style={styles.text}>: {documentData?.payment.concession}</Text>

                                <Text style={styles.text}>: Rs. {documentData?.payment.net_pay} /-</Text>
                                <Text style={styles.text}>: Rs. {result} /-</Text>
                                <Text style={styles.text}>: {documentData?.cash}(Cash) + {documentData?.upi}(UPI)</Text>
                                <Text style={styles.text}>: Rs. {documentData?.payment.balance} /-</Text>
                            </View>
                        </View>
                    </View>

                    <View style={{ ...styles.billContainer, alignItems: "center", flexDirection: "row", justifyContent: "space-between", gap: 20, padding: 5 }}>
                        <Text style={styles.text}>Please Collect the report within 30 days after that no record will be kept and no duplicate report will be issued. Anaesthetist, Contrast, Ambulance etc. If requried shall be charge extra</Text>
                    </View>

                </View>

                <View style={styles.signContainer}>
                    {
                        authenticators.map(item => (
                            <View>
                                <Image source={item.authenticator_signature} style={{ width: 80 }} />
                                <Text style={styles.text}>{item.authenticator_name}</Text>
                                <Text style={styles.text}>{item.authenticator_designation}</Text>
                            </View>
                        ))
                    }
                </View>
            </Page>

            <Page size={"A4"}>
                <View style={styles.container}>
                    <View style={{ ...styles.billContainer, alignItems: "center" }}>
                        <Text style={styles.text}>COPY BILL</Text>
                    </View>

                    <View style={styles.basicInfoContainer}>
                        <View style={styles.basicData}>
                            <View>
                                {/* <Text style={styles.text}>Pt. Reg. No.</Text> */}
                                <Text style={styles.text}>Pt. Name</Text>
                                <Text style={styles.text}>Pt. Age/Sex</Text>
                                <Text style={styles.text}>Ref. By</Text>
                            </View>
                            <View>
                                {/* <Text style={styles.text}>: </Text> */}
                                <Text style={styles.text}>: {documentData?.patient_initial} {documentData?.first_name} {documentData?.middle_name} {documentData?.last_name}</Text>
                                <Text style={styles.text}>: {documentData?.age} Yrs. / {documentData?.gender}</Text>
                                <Text style={styles.text}>: {documentData?.referred_by === "SELF" ? "SELF" : `Dr. ${documentData?.referred_by}`}</Text>
                            </View>
                        </View>

                        <View style={styles.basicData}>
                            <View>
                                {/* <Text style={styles.text}>Bill No.</Text> */}
                                <Text style={styles.text}>Bill Date</Text>
                                <Text style={styles.text}>Mobile No.</Text>
                                {/* <Text style={styles.text}>Receipt No.</Text> */}
                            </View>
                            <View>
                                {/* <Text style={styles.text}>: 7</Text> */}
                                <Text style={styles.text}>: {currentDate}</Text>
                                <Text style={styles.text}>: {documentData?.mobile}</Text>
                                {/* <Text style={styles.text}>: S/7</Text> */}
                            </View>
                        </View>
                    </View>

                    <View style={styles.table}>
                        <View style={styles.tableRow}>
                            <View style={{ ...styles.tableCol, width: "8%" }}>
                                <Text style={styles.text}>S. No.</Text>
                            </View>
                            <View style={{ ...styles.tableCol, width: "70%" }}>
                                <Text style={styles.text}>Test Name / Package Name</Text>
                            </View>
                            <View style={{ ...styles.tableCol, width: "22%" }}>
                                <Text style={styles.text}>Price (In Rs.)</Text>
                            </View>
                        </View>
                        {documentData?.test?.map((item, index) => {
                            sNo++;
                            return (<View style={styles.tableRow} key={index}>
                                <View style={{ ...styles.tableCol, width: "8%" }}>
                                    <Text style={styles.text}>{sNo}</Text>
                                </View>
                                <View style={{ ...styles.tableCol, width: "70%" }}>

                                    <Text style={styles.text}>{item.testname}</Text>

                                </View>
                                <View style={{ ...styles.tableCol, width: "22%" }}>
                                    <Text style={styles.text}>{item.test_price} /-</Text>
                                </View>
                            </View>)
                        })}
                        {
                            documentData?.package?.map(pack => {
                                sNo++;
                                return (
                                    <View style={styles.tableRow} key={pack.key}>
                                        <View style={{ ...styles.tableCol, width: "8%" }}>
                                            <Text style={styles.text}>{sNo}</Text>
                                        </View>
                                        <View style={{ ...styles.tableCol, width: "70%" }}>
                                            <Text style={styles.text}>{pack.package_name}</Text>
                                        </View>
                                        <View style={{ ...styles.tableCol, width: "22%" }}>
                                            <Text style={styles.text}>{pack.package_price} /-</Text>
                                        </View>
                                    </View>
                                )
                            }
                            )
                        }
                    </View>

                    <View style={styles.basicInfoContainer}>
                        <View style={styles.basicData}>
                            <View>
                                <Text style={styles.text}>In Words :-</Text>
                                <Text style={styles.text}>{numberToWords(result)} Rupees/-</Text>
                            </View>
                        </View>

                        <View style={styles.basicData}>
                            <View>
                                {documentData?.payment.home_charges !== 0 && <Text style={styles.text}>Home Collection</Text>}

                                {documentData?.e_locker_fee !== 0 && <Text style={styles.text}>E Locker fee</Text>}
                                <Text style={styles.text}>E Locker fee</Text>
                                <Text style={styles.text}>Total Amount</Text>
                                <Text style={styles.text}>Discount Amount</Text>
                                <Text style={styles.text}>Total Payable</Text>
                                <Text style={styles.text}>Paying Now</Text>
                                <Text style={styles.text}>Payment Mode</Text>
                                <Text style={styles.text}>Balance Amount</Text>
                            </View>
                            <View>
                                {documentData?.payment.home_charges !== 0 && <Text style={styles.text}>: Rs. {documentData?.payment.home_charges} /-</Text>}

                                {documentData?.e_locker_fee !== 0 && <Text style={styles.text}>: Rs. {documentData?.e_locker_fee} /-</Text>}

                                <Text style={styles.text}>: Rs. {documentData?.payment.total_amt} /-</Text>
                                <Text style={styles.text}>: {documentData?.payment.concession}</Text>
                                <Text style={styles.text}>: Rs. {documentData?.payment.net_pay} /-</Text>
                                <Text style={styles.text}>: Rs. {result} /-</Text>
                                <Text style={styles.text}>: {documentData?.cash}(Cash) + {documentData?.upi}(UPI)</Text>
                                <Text style={styles.text}>: Rs. {documentData?.payment.balance} /-</Text>
                            </View>
                        </View>
                    </View>

                    <View style={{ ...styles.billContainer, alignItems: "center", flexDirection: "row", justifyContent: "space-between", gap: 20, padding: 5 }}>
                        <Text style={styles.text}>Please Collect the report within 30 days after that no record will be kept and no duplicate report will be issued. Anaesthetist, Contrast, Ambulance etc. If requried shall be charge extra</Text>
                    </View>
                </View>

                <View style={styles.signContainer}>
                    {

                        authenticators?.map(item => (
                            <View>
                                <Image source={item.authenticator_signature} style={{ width: 80 }} />
                                <Text style={styles.text}>{item.authenticator_name}</Text>
                                <Text style={styles.text}>{item.authenticator_designation}</Text>
                            </View>
                        ))
                    }
                </View>
            </Page>
        </Document>
    )
}

export default PatientDocumnet