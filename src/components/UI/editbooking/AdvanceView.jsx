import React, { useState, useEffect } from 'react';
import { Modal, Form, DatePicker, TimePicker } from 'antd';
import { CalendarOutlined, ClockCircleOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { jwtDecode } from 'jwt-decode';

const AdvanceEditForm = ({ visible, onClose, patientData }) => {
  const [form] = Form.useForm();

  const parseDateTime = (dateTimeStr) => {
    if (!dateTimeStr || dateTimeStr === "on hold" || dateTimeStr === "null") {
      return null;
    }
    return dayjs(dateTimeStr);
  };

  const [registeredDate, setRegisteredDate] = useState(null);
  const [collectedDate, setCollectedDate] = useState(null);
  const [receivedDate, setReceivedDate] = useState(null);
  const [reportedDate, setReportedDate] = useState(null);

  const [registeredTime, setRegisteredTime] = useState(null);
  const [collectedTime, setCollectedTime] = useState(null);
  const [receivedTime, setReceivedTime] = useState(null);
  const [reportedTime, setReportedTime] = useState(null);

  // Reset form with updated values when the form becomes visible or patient data changes
  useEffect(() => {
    if (visible && patientData) {
      const registeredDateTime = parseDateTime(patientData?.patient_registered_on);
      const collectedDateTime = parseDateTime(patientData?.sample_collected_on);
      const receivedDateTime = parseDateTime(patientData?.sample_received_on);
      const reportedDateTime = parseDateTime(patientData?.report_released_on);

      setRegisteredDate(registeredDateTime);
      setCollectedDate(collectedDateTime);
      setReceivedDate(receivedDateTime);
      setReportedDate(reportedDateTime);

      setRegisteredTime(registeredDateTime);
      setCollectedTime(collectedDateTime);
      setReceivedTime(receivedDateTime);
      setReportedTime(reportedDateTime);

      // Reset form with new values
      form.setFieldsValue({
        registeredDate: registeredDateTime,
        registeredTime: registeredDateTime,
        collectedDate: collectedDateTime,
        collectedTime: collectedDateTime,
        receivedDate: receivedDateTime,
        receivedTime: receivedDateTime,
        reportedDate: reportedDateTime,
        reportedTime: reportedDateTime
      });
    }
  }, [patientData, visible, form]);

  const handleSave = () => {
    form.validateFields().then(values => {
      // Combine date and time values
      const formattedValues = {
        patient_registered_on: combineDateTime(values.registeredDate, values.registeredTime),
        sample_collected_on: combineDateTime(values.collectedDate, values.collectedTime),
        sample_received_on: combineDateTime(values.receivedDate, values.receivedTime) || patientData?.sample_received_on,
        report_released_on: combineDateTime(values.reportedDate, values.reportedTime)
      };

      console.log('Form values:', formattedValues);
      onClose(formattedValues); // Pass back the updated values
    });
  };

  // Helper function to combine date and time into a single string
  const combineDateTime = (date, time) => {
    if (!date) return null;
    if (!time) time = date; // Use date's time if time is not provided

    const formattedDate = date.format('YYYY-MM-DD');
    const formattedTime = time.format('HH:mm:ss');
    return `${formattedDate} ${formattedTime}`;
  };

  const handleRegisteredDateChange = (date) => {
    setRegisteredDate(date);
    form.setFieldsValue({ registeredDate: date });

    if (date && (!collectedDate || date.isAfter(collectedDate))) {
      setCollectedDate(date);
      form.setFieldsValue({ collectedDate: date });
    }
    if (date && (!receivedDate || date.isAfter(receivedDate))) {
      setReceivedDate(date);
      form.setFieldsValue({ receivedDate: date });
    }
  };

  const handleCollectedDateChange = (date) => {
    setCollectedDate(date);
    form.setFieldsValue({ collectedDate: date });

    if (date && (!receivedDate || date.isAfter(receivedDate))) {
      setReceivedDate(date);
      form.setFieldsValue({ receivedDate: date });
    }
  };

  const handleRegisteredTimeChange = (time) => {
    setRegisteredTime(time);
    form.setFieldsValue({ registeredTime: time });
  };

  const handleCollectedTimeChange = (time) => {
    setCollectedTime(time);
    form.setFieldsValue({ collectedTime: time });
  };

  const handleReceivedDateChange = (date) => {
    setReceivedDate(date);
    form.setFieldsValue({ receivedDate: date });
  };

  const handleReceivedTimeChange = (time) => {
    setReceivedTime(time);
    form.setFieldsValue({ receivedTime: time });
  };

  const handleReportedDateChange = (date) => {
    setReportedDate(date);
    form.setFieldsValue({ reportedDate: date });
  };

  const handleReportedTimeChange = (time) => {
    setReportedTime(time);
    form.setFieldsValue({ reportedTime: time });
  };

  const datePickerStyle = "w-full h-10 rounded border border-gray-200 text-gray-600";
  const timePickerStyle = "w-full h-10 rounded border border-gray-200 text-gray-600";

  // Check if received sample is on hold
  const isReceivedOnHold = patientData?.sample_received_on === 'on hold';

  return (
    <Modal
      title={null}
      open={visible}
      onCancel={() => onClose()}
      footer={null}
      width={440}
      centered
      bodyStyle={{ padding: '24px' }}
      closable={false}
    >
      <Form form={form}>
        <div className="mb-6">
          <div className="text-2xl font-medium text-gray-800 ">
            Advance Edit
          </div>
          <div className="mb-10">
            <div className="mb-1">
              <p className="text-sm text-gray-500">Registered On:</p>
              <div className="flex gap-2 mt-2">
                <Form.Item name="registeredDate" className="m-0 flex-1">
                  <DatePicker
                    format="DD/MM/YYYY"
                    className={datePickerStyle}
                    suffixIcon={<CalendarOutlined className="text-gray-500" />}
                    onChange={handleRegisteredDateChange}
                    placeholder="DD/MM/YYYY"
                  />
                </Form.Item>
                <Form.Item name="registeredTime" className="m-0 flex-1">
                  <TimePicker
                    format="HH:mm a"
                    className={timePickerStyle}
                    suffixIcon={<ClockCircleOutlined className="text-gray-500" />}
                    use12Hours
                    onChange={handleRegisteredTimeChange}
                    placeholder="Time"
                  />
                </Form.Item>
              </div>
            </div>

            <div className="mb-1">
              <p className="text-sm text-gray-500">Collected On:</p>
              <div className="flex gap-2 mt-2">
                <Form.Item name="collectedDate" className="m-0 flex-1">
                  <DatePicker
                    format="DD/MM/YYYY"
                    className={datePickerStyle}
                    suffixIcon={<CalendarOutlined className="text-gray-500" />}
                    onChange={handleCollectedDateChange}
                    placeholder="DD/MM/YYYY"
                    disabledDate={(current) => {
                      return registeredDate && current.isBefore(registeredDate);
                    }}
                  />
                </Form.Item>
                <Form.Item name="collectedTime" className="m-0 flex-1">
                  <TimePicker
                    format="HH:mm a"
                    className={timePickerStyle}
                    suffixIcon={<ClockCircleOutlined className="text-gray-500" />}
                    use12Hours
                    onChange={handleCollectedTimeChange}
                    placeholder="Time"
                  />
                </Form.Item>
              </div>
            </div>
          </div>
          <div className="mb-1">
            <p className="text-sm text-gray-500">Received On:</p>
            {isReceivedOnHold && (
              <p className="text-xs text-amber-600 mt-1">Currently on hold</p>
            )}
            <div className="flex gap-2 mt-2">
              <Form.Item name="receivedDate" className="m-0 flex-1">
                <DatePicker
                  format="DD/MM/YYYY"
                  className={datePickerStyle}
                  suffixIcon={<CalendarOutlined className="text-gray-500" />}
                  onChange={handleReceivedDateChange}
                  placeholder="DD/MM/YYYY"
                  disabledDate={(current) => {
                    return collectedDate && current.isBefore(collectedDate);
                  }}
                />
              </Form.Item>
              <Form.Item name="receivedTime" className="m-0 flex-1">
                <TimePicker
                  format="HH:mm a"
                  className={timePickerStyle}
                  suffixIcon={<ClockCircleOutlined className="text-gray-500" />}
                  use12Hours
                  onChange={handleReceivedTimeChange}
                  placeholder="Time"
                />
              </Form.Item>
            </div>
          </div>

          <div className="mb-5">
            <p className="text-sm text-gray-500">Released On:</p>
            <div className="flex gap-2 mt-2">
              <Form.Item name="reportedDate" className="m-0 flex-1">
                <DatePicker
                  format="DD/MM/YYYY"
                  className={datePickerStyle}
                  suffixIcon={<CalendarOutlined className="text-gray-500" />}
                  onChange={handleReportedDateChange}
                  placeholder="DD/MM/YYYY"
                  disabledDate={(current) => {
                    return receivedDate && current.isBefore(receivedDate);
                  }}
                />
              </Form.Item>
              <Form.Item name="reportedTime" className="m-0 flex-1">
                <TimePicker
                  format="HH:mm a"
                  className={timePickerStyle}
                  suffixIcon={<ClockCircleOutlined className="text-gray-500" />}
                  use12Hours
                  onChange={handleReportedTimeChange}
                  placeholder="Time"
                />
              </Form.Item>
            </div>
          </div>

          <p className="text-xs text-gray-500 mt-4 mb-4">
            Note: Track in this order: registered, collected, received, and reported
            (date & time), always ensure the latest date & time is listed first.
          </p>

          <button
            onClick={handleSave}
            className="w-full h-11 bg-cyan-500 text-white font-medium text-base rounded mt-5"
          >
            Save
          </button>
        </div>
      </Form>
    </Modal>
  );
};

const AdvanceEdit = ({ patientData, onUpdate }) => {
  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
  const [visible, setVisible] = useState(false);
  const [decodedToken, setDecodedToken] = useState({});

  useEffect(() => {
    if (authToken) {
      const decoded = jwtDecode(authToken);
      console.log(decoded)
      setDecodedToken(decoded);
    }
  }, [authToken]);

  // Handle form submission or cancellation
  const handleClose = (formData) => {
    if (formData && onUpdate) {
      onUpdate(formData);
    }
    setVisible(false);
  };

  return (
    <div>
      <input type='button'
        onClick={() => setVisible(true)}
        className="h-9 px-4 rounded border border-gray-300 text-gray-700 font-medium"
        value={"Edit"}
        disabled={(decodedToken?.user_type !== 'ADMIN' && !decodedToken?.permissions?.includes('modify-report-timing'))}
      />

      <AdvanceEditForm
        visible={visible}
        onClose={handleClose}
        patientData={patientData}
      />
    </div>
  );
};

export default AdvanceEdit;