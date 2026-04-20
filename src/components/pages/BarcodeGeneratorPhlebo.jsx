import React, { useEffect, useState } from "react";
import Barcode from "react-barcode";
import OutlinedButtonWithIcon from "../Universal/OutlinedButtonWithIcon";
import { Alert, Checkbox, InputNumber, Select } from "antd";

const { Option } = Select;

const BarcodeGeneratorPhlebo = ({ decodedToken, close, lab_uid }) => {
  //   console.log(JSON.stringify(decodedToken.labDetail), "decodedToken");
  //   const labDetail = JSON.stringify(decodedToken.labDetail.lab_name);
  const labName = decodedToken?.lab_name?.slice(0, 5).toUpperCase();
  const labId = lab_uid?.slice(-6);

  const [selectedBarcodes, setSelectedBarcodes] = useState([]);
  const [generatedNumbers, setGeneratedNumbers] = useState(new Set());
  const [barcodeValues, setBarcodeValues] = useState({});
  const [numPersons, setNumPersons] = useState(1);
  const [personValues, setPersonValues] = useState({});
  const [errorMessage, setErrorMessage] = useState("");

  const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear().toString().slice(-2);
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}${month}${day}`;
  };

  // Generate a unique random number prefixed with the date
  const generateUniqueRandomNumber = () => {
    const datePrefix = getTodayDate();
    let randomNumber;

    do {
      randomNumber = `${datePrefix}${Math.floor(
        10000 + Math.random() * 90000
      )}`;
    } while (generatedNumbers.has(randomNumber));

    setGeneratedNumbers((prev) => new Set(prev).add(randomNumber));
    return randomNumber;
  };

  const handleNumPersonsChange = (value) => {
    if (value > 100) {
      setErrorMessage("Number of persons cannot exceed 100.");
    } else {
      setErrorMessage(""); // Clear error message
      setNumPersons(value);
    }
  };

  // Generate barcodes for selected barcodes and people

  useEffect(() => {
    const newPersonValues = {};
    for (let i = 1; i <= numPersons; i++) {
      if (!personValues[`person${i}`]) {
        newPersonValues[`person${i}`] = generateUniqueRandomNumber();
      }
    }
    setPersonValues((prev) => ({ ...prev, ...newPersonValues }));
  }, [numPersons]);

  // useEffect(() => {
  //   const newValues = {};
  //   for (let i = 1; i <= numPersons; i++) {
  //     selectedBarcodes.forEach((barcode) => {
  //       const key = `${barcode}_person${i}`;
  //       if (!barcodeValues[key]) {
  //         newValues[key] = generateUniqueRandomNumber();
  //       }
  //     });
  //   }
  //   setBarcodeValues((prev) => ({ ...prev, ...newValues }));
  // }, [selectedBarcodes, numPersons]);

  const handleSelectChange = (values) => {
    if (values.includes("select_all")) {
      // Toggle Select All
      if (selectedBarcodes.length === barcodeOptions.length) {
        setSelectedBarcodes([]); // Unselect all
      } else {
        setSelectedBarcodes(barcodeOptions.map((option) => option.value)); // Select all
      }
    } else {
      setSelectedBarcodes(values);
    }
  };

  const handlePrint = () => {
    const content = document.getElementById("barcode-container").innerHTML;

    const iframe = document.createElement("iframe");
    iframe.style.position = "absolute";
    iframe.style.width = "0px";
    iframe.style.height = "0px";
    iframe.style.border = "none";
    document.body.appendChild(iframe);

    const iframeDoc = iframe.contentWindow.document;

    iframeDoc.open();
    iframeDoc.write(`
      <html>
        <head>
          <style>
            @page {
              size: A4; /* Set page size for 2x1 inch labels */
              margin: 0; /* Remove margins for edge-to-edge printing */
            }
           body {
  font-family: monospace;
  margin: 0;
  padding: 0;
  width: 2in;
  height: 1in;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
}
            .barcode-container {
              margin: 0;
              width: 100%;
              height: 100%;
            }
            svg {
              max-width: 100%;
              height: auto;
            }
          </style>
        </head>
        <body>
          <div class="barcode-container">${content}</div>
        </body>
      </html>
    `);
    iframeDoc.close();

    iframe.contentWindow.focus();
    iframe.contentWindow.print();

    setTimeout(() => {
      document.body.removeChild(iframe);
    }, 1000);
  };

  useEffect(() => {
    if (!close) {
      setSelectedBarcodes([]);
    }
  }, [close]);

  const barcodeOptions = [
    { label: "Barcode 1", value: "barcode1", suffix: "" },
    { label: "Barcode 2", value: "barcode2", suffix: "" },
    { label: "Barcode 3", value: "barcode3", suffix: "" },
    { label: "Barcode 4", value: "barcode4", suffix: "" },
    { label: "Barcode PP", value: "barcode5", suffix: "PP" },
    { label: "Barcode F", value: "barcode6", suffix: "F" },
  ];

  return (
    <div>
      <div className="flex gap-8">
        <div className="multi-select-dropdown flex-grow">
          <label>Select Barcodes:</label>
          <Select
            mode="multiple"
            placeholder="Select barcodes"
            value={selectedBarcodes}
            onChange={handleSelectChange}
            style={{ width: "100%" }}
            maxTagCount="responsive"
            className="cursor-pointer"
          >
            <Option key="select_all" value="select_all">
              <Checkbox
                checked={selectedBarcodes.length === barcodeOptions.length}
              >
                Select All
              </Checkbox>
            </Option>
            {barcodeOptions.map((option) => (
              <Option key={option.value} value={option.value}>
                <Checkbox checked={selectedBarcodes.includes(option.value)}>
                  {option.label}
                </Checkbox>
              </Option>
            ))}
          </Select>
        </div>
        <div className="person-count flex-grow">
          <label>
            Number of Persons<span className="text-gray-500 ">(max 99 )</span> :
          </label>
          <InputNumber
            min={1}
            max={100}
            value={numPersons}
            onChange={handleNumPersonsChange}
            style={{ width: "100%" }}
            formatter={(value) => (value ? value.toString().slice(0, 2) : "")}
            parser={(value) => value?.replace(/\D/g, "").slice(0, 2)}
            onKeyPress={(event) => {
              if (!/^\d$/.test(event.key) || numPersons.toString().length >= 2) {
                event.preventDefault();
              }
            }}
          />
          {errorMessage && (
            <Alert
              message={errorMessage}
              type="error"
              showIcon
              style={{ marginTop: "10px" }}
            />
          )}
        </div>
      </div>
      <div>
        {selectedBarcodes.length > 0 && (
          <div className="flex justify-center items-center m-16">
            <OutlinedButtonWithIcon
              onClick={handlePrint}
              title={"Print Barcode"}
            />
          </div>
        )}
      </div>


      <div
        id="barcode-container"
        className="flex flex-wrap justify-center items-center hidden"
      >
        {Array.from({ length: numPersons }).map((_, personIndex) => (
          <div key={personIndex} className="person-barcodes w-full">
            <div className="flex flex-wrap">
              {/* <h4 className="text-center m-1"> {personIndex + 1}</h4> */}
              {selectedBarcodes.map((barcode, barcodeIndex) => {
                const option = barcodeOptions.find(
                  (opt) => opt.value === barcode
                );
                return (
                  <div
                    key={`${barcode}_person${personIndex + 1}`}
                    className="barcode-item"
                    style={{
                      display: "inline-block",
                      textAlign: "center",
                      width: "40%",
                      height: "40px", // Ensures two barcodes fit per row
                      marginRight: "10%",
                      marginBottom: "10px",
                      fontSize: "50px",
                      // Adds spacing between barcodes
                    }}
                  >
                    <Barcode
                      value={`${personValues[`person${personIndex + 1}`]
                        }${option.suffix}`}
                      height={180}
                      fontSize={40}
                      className="max-w-full text-2xl"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* For View only */}

      <div
        className="mt-4"
      >
        {Array.from({ length: numPersons }).map((_, personIndex) => (
          <>
            <h4 className="mt-1 text-lg">Patient {personIndex + 1}</h4>
            <div key={personIndex} className="grid grid-cols-2 w-fit">
              {selectedBarcodes.map((barcode, barcodeIndex) => {
                const option = barcodeOptions.find(
                  (opt) => opt.value === barcode
                );

                return (
                  <Barcode
                    key={`${barcode}_person${personIndex + 1}`}
                    value={`${personValues[`person${personIndex + 1}`]
                      }${option.suffix}`}
                    height={50}
                    fontSize={10}
                    className="w-80 object-contain ms-4"
                  />
                );
              })}

            </div>
          </>
        ))}
      </div>
    </div>
  );
};

export default BarcodeGeneratorPhlebo;
