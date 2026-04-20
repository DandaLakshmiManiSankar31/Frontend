/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from "react";
import {
  ADVANCE_TEST_SETTINGS_GET,
  CENTER_TO_LAB_PAYMENT_RECORDS,
  FETCH_ASSOCIATED_OUTGOING_LAB,
  FETCH_ASSOCIATED_OUTGOING_LAB_PATIENT_DETAIL,
  GET_CENTER_LAB_PAYMENT_RECORDS,
  GET_INVOICE_DETAIL,
  GET_INVOICE_SUMMARY,
} from "../config";
import { FETCH_ASSOCIATED_OUTGOING_LAB_DETAIL } from "../config";
import { toast } from "react-toastify";
import { axiosInstance } from "@config/axiosconfig";

export const AssociatedOutGoingLabData = ({
  token,
  setLabData,
  setLoading,
}) => {
  useEffect(() => {
    setLoading(true);
    const getAssociatedOutgoingLabDetail = async () => {
      try {
        const { data } = await axiosInstance.get(
          FETCH_ASSOCIATED_OUTGOING_LAB,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (data?.status) {
          setLabData(data.data);
        }
      } catch (error) {
        toast.error(error);
        console.error("Error fetching associated lab details:", error);
      }
    };

    getAssociatedOutgoingLabDetail();
    setLoading(false);
  }, [token]);
};

export const AssociatedOutGoingLabDetails = ({
  token,
  accountDetail,
  setLabDetail,
  setIsLoading,
}) => {
  useEffect(() => {
    setIsLoading(true);
    const getAssociatedOutgoingLabDetail = async () => {
      try {
        const { data } = await axiosInstance.get(
          FETCH_ASSOCIATED_OUTGOING_LAB_DETAIL,
          {
            params: {
              in_theranize: accountDetail?.in_theranize,
              associated_lab_uid: accountDetail?.lab_details?.uid,
            },
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (data?.status) {
          setLabDetail(data.data);
        }
      } catch (error) {
        toast.error(error);
        console.error("Error fetching associated lab details:", error);
      }
    };

    getAssociatedOutgoingLabDetail();
    setIsLoading(false);
  }, [token]);
};

export const AssociatedOutGoingLabPatientDetails = ({
  token,
  accountDetail,
  setLabDetail,
  setIsLoading,
}) => {
  useEffect(() => {
    setIsLoading(true);

    const getAssociatedOutgoingLabPatientDetail = async () => {
      try {
        const { data } = await axiosInstance.get(
          FETCH_ASSOCIATED_OUTGOING_LAB_PATIENT_DETAIL,
          {
            params: {
              in_theranize: accountDetail?.in_theranize,
              associated_lab_uid: accountDetail?.lab_details?.uid,
            },
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (data?.status) {
          setLabDetail(data.data);
        }
      } catch (error) {
        toast.error(error);
        console.error("Error fetching associated lab details:", error);
      }
    };

    getAssociatedOutgoingLabPatientDetail();
    setIsLoading(false);
  }, [token]);
};

export const CenterToLabPaymentRecords = ({
  token,
  center_uid,
  setLabPaymentRecord,
  filter,
  setLoading,
  paymentSuccess,
}) => {
  useEffect(() => {
    setLoading(true);
    const getCenterToLabPaymentRecords = async () => {
      try {
        const { data } = await axiosInstance.get(
          GET_CENTER_LAB_PAYMENT_RECORDS,
          {
            params: {
              center_uid: center_uid?.lab_details?.uid,
              payment_status: filter,
              in: 1,
            },
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (data?.status) {
          setLabPaymentRecord(data.data);
        }
      } catch (error) {
        toast.error(error);
        console.error("Error fetching associated lab details:", error);
      }
    };

    getCenterToLabPaymentRecords();
    setLoading(false);
  }, [token, filter, paymentSuccess]);
};

export const OutgoingInvoiceDetail = ({
  token,
  center_uid,
  setInvoiceDetail,
  setLoading,
  paymentSuccess,
}) => {
  useEffect(() => {
    setLoading(true);
    const getOutGoingInvoice = async () => {
      try {
        const { data } = await axiosInstance.get(GET_INVOICE_SUMMARY, {
          params: {
            center_uid: center_uid?.lab_details?.uid,
            in: 1,
          },
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (data?.status) {
          setInvoiceDetail(data.data);
        }
      } catch (error) {
        toast.error(error);
        console.error("Error fetching associated lab details:", error);
      }
    };

    getOutGoingInvoice();
    setLoading(false);
  }, [token, paymentSuccess]);
};

export const CenterToLabInvoiceListRecords = ({
  token,
  accountDetails,
  setInvoiceListRecord,
  statusFilter,
  // filter,
  setLoading,
  // paymentSuccess,
}) => {
  useEffect(() => {
    setLoading(true);
    const getCenterToLabPaymentRecords = async () => {
      try {
        const { data } = await axiosInstance.get(
          CENTER_TO_LAB_PAYMENT_RECORDS,
          {
            params: {
              center_uid: accountDetails?.lab_details?.uid,
              // accountDetails?.lab_details?.uid,
              // "676BC18F1C515",
              // accountDetail?.lab_details?.uid,
              payment_status: statusFilter,
            },
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (data?.status) {
          setInvoiceListRecord(data.data);
        }
      } catch (error) {
        toast.error(error);
        console.error("Error fetching associated lab details:", error);
      }
    };

    getCenterToLabPaymentRecords();
    setLoading(false);
  }, [token, statusFilter]);
};

export const CenterToLabInvoiceDetail = ({
  token,
  invoiceId,
  setInvoiceDetail,
  setIsLoading,
}) => {
  useEffect(() => {
    setIsLoading(true);

    const getInvoiceDetail = async () => {
      try {
        const { data } = await axiosInstance.get(GET_INVOICE_DETAIL, {
          params: {
            invoice_uid: invoiceId,
          },
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (data.status) {
          setInvoiceDetail(data.data);
        }
      } catch (error) {
        toast.error(error);
        console.error("Error fetching associated lab details:", error);
      }
    };

    getInvoiceDetail();
    setIsLoading(false);
  }, [token]);
};

export const IncommingInvoiceDetail = ({
  token,
  center_uid,
  setInvoiceDetail,
  setLoading,
}) => {
  useEffect(() => {
    setLoading(true);
    const getIncommingInvoiceDetail = async () => {
      try {
        const { data } = await axiosInstance.get(GET_INVOICE_SUMMARY, {
          params: {
            center_uid: center_uid,
            in: 1,
          },
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (data?.status) {
          setInvoiceDetail(data.data);
        }
      } catch (error) {
        toast.error(error);
        console.error("Error fetching associated lab details:", error);
      }
    };

    getIncommingInvoiceDetail();
    setLoading(false);
  }, [token]);
};

export const AdvanceTestSettingsGet = ({
  key,
  setLoading,
  setTestParameter,
  token,
}) => {
  useEffect(() => {
    const getAdvanceTestParameters = async () => {
      setLoading(true); // Start loading
      try {
        const { data } = await axiosInstance.get(ADVANCE_TEST_SETTINGS_GET, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        console.log(data, "getDsta");
        if (data?.status) {
          setTestParameter(data.data); // Set test parameters if API call is successful
        }
      } catch (error) {
        toast.error(error?.message || "Error fetching lab Test Parameters."); // Handle errors gracefully
        console.error("Error fetching lab Test Parameters:", error);
      } finally {
        setLoading(false); // Stop loading regardless of success or failure
      }
    };

    if (token) {
      getAdvanceTestParameters(); // Call the function only if the token is available
    }
  }, [key]);
};

export const useFetchData = (url, params = {}, token = null) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const response = await axiosInstance.get(url, {
          params,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (response.data.status) setData(response.data.data);
      } catch (err) {
        console.error("API Error:", err);
        setError(err);
      }
      setLoading(false);
    };

    fetchData();
  }, [url, JSON.stringify(params), token]);
  return { data, loading, error };
};

export const useApiRequest = (
  url,
  method = "GET",
  params = {},
  token = null
) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refetchIndex, setRefetchIndex] = useState(0);

  const refetch = () => {
    setRefetchIndex((prevIndex) => prevIndex + 1);
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        let response;

        const headers = {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        };

        if (method.toUpperCase() === "GET") {
          response = await axiosInstance.get(url, { params, headers });
        } else if (method.toUpperCase() === "POST") {
          // Convert params to form-data
          const formData = new URLSearchParams();
          Object.keys(params).forEach((key) =>
            formData.append(key, params[key])
          );

          response = await axiosInstance.post(url, formData, {
            headers: {
              ...headers,
              "Content-Type": "application/x-www-form-urlencoded",
            },
          });
        } else {
          throw new Error("Unsupported request method");
        }

        setData(response.data.data);
      } catch (err) {
        console.error("API Error:", err);
        setError(err);
      }
      setLoading(false);
    };

    fetchData();
  }, [url, method, JSON.stringify(params), token, refetchIndex]);

  return { data, loading, error, refetch };
};
