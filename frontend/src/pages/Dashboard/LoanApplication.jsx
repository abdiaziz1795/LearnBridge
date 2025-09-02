// src/pages/Dashboard/LoanApplication.jsx
import React, { useEffect, useMemo, useState } from "react";
import {
  getGuarantors,
  saveGuarantors,
  getPaymentDetails,
  savePaymentDetails,
  submitLoanApplication,
  sendPaymentEmailVerification,
  verifyPaymentEmailCode,
} from "../../api/studentApi";

const initialGuarantor = {
  idNumber: "",
  fullNames: "",
  telephone: "",
  occupation: "",
  address: "",
};

const paymentInitial = {
  bankName: "",
  accountName: "",
  accountNumber: "",
  branch: "",
  email: "",
  paymentMode: "UPKEEP_AND_TUITION",
};

const LoanApplication = ({ studentId }) => {
  const [activeTab, setActiveTab] = useState("GUARANTORS");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Guarantors
  const [g1, setG1] = useState(initialGuarantor);
  const [g2, setG2] = useState(initialGuarantor);

  const guarantorsValid = useMemo(() => {
    const required = (g) =>
      g.idNumber && g.fullNames && g.telephone && g.occupation && g.address;
    return required(g1) && required(g2);
  }, [g1, g2]);

  // Payment
  const [payment, setPayment] = useState(paymentInitial);
  const [emailVerified, setEmailVerified] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");
  const [verifyingCode, setVerifyingCode] = useState(false);

  const paymentValid = useMemo(() => {
    return (
      payment.bankName &&
      payment.accountName &&
      payment.accountNumber &&
      /^\d{6,}$/.test(payment.accountNumber) &&
      payment.branch &&
      payment.email &&
      /^\S+@\S+\.\S+$/.test(payment.email) &&
      emailVerified &&
      payment.paymentMode
    );
  }, [payment, emailVerified]);

  // Final Submission
  const [agreed, setAgreed] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const allValid = guarantorsValid && paymentValid && agreed;

  // Prefill data
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        setError("");
        const [g, p] = await Promise.all([
          getGuarantors(studentId),
          getPaymentDetails(studentId),
        ]);
        if (mounted) {
          if (g?.length) {
            setG1({ ...initialGuarantor, ...(g[0] || {}) });
            setG2({ ...initialGuarantor, ...(g[1] || {}) });
          }
          if (p) {
            setPayment({ ...paymentInitial, ...p });
            if (p.emailVerified) setEmailVerified(true);
          }
        }
      } catch (e) {
        console.error(e);
        setError(
          e?.response?.data?.message ||
            "Failed to load existing loan application data."
        );
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [studentId]);

  // Handlers
  const handleGChange = (setter) => (e) =>
    setter((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handlePaymentChange = (e) => {
    const { name, value } = e.target;
    setPayment((prev) => ({ ...prev, [name]: value }));
    if (name === "email") {
      setEmailVerified(false);
      setVerificationSent(false);
      setVerificationCode("");
    }
  };

  const sendVerification = async () => {
    try {
      setSaving(true);
      await sendPaymentEmailVerification(studentId, payment.email);
      setVerificationSent(true);
    } catch (e) {
      console.error(e);
      setError(
        e?.response?.data?.message || "Failed to send verification email."
      );
    } finally {
      setSaving(false);
    }
  };

  const verifyCode = async () => {
    try {
      setVerifyingCode(true);
      const verified = await verifyPaymentEmailCode(
        studentId,
        verificationCode
      );
      if (verified.success) {
        setEmailVerified(true);
        setError("");
      } else {
        setError("Invalid verification code.");
      }
    } catch (e) {
      console.error(e);
      setError(e?.response?.data?.message || "Verification failed. Try again.");
    } finally {
      setVerifyingCode(false);
    }
  };

  const saveGuarantorsSection = async () => {
    if (!guarantorsValid) {
      setError("Please complete all required guarantor fields.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await saveGuarantors(studentId, [g1, g2]);
    } catch (e) {
      console.error(e);
      setError(
        e?.response?.data?.message ||
          "Failed to save guarantors. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const savePaymentSection = async () => {
    if (!paymentValid) {
      setError(
        "Please complete all required payment fields, verify your email, and try again."
      );
      return;
    }
    setSaving(true);
    setError("");
    try {
      await savePaymentDetails(studentId, payment);
    } catch (e) {
      console.error(e);
      setError(
        e?.response?.data?.message ||
          "Failed to save payment details. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleFinalSubmit = async () => {
    if (!allValid) {
      setError(
        "Please complete guarantors, verify your payment email, and accept the declaration."
      );
      return;
    }
    setSubmitLoading(true);
    setError("");
    try {
      await submitLoanApplication(studentId);
      window.location.href = "/loan/confirmation";
    } catch (e) {
      console.error(e);
      setError(
        e?.response?.data?.message || "Submission failed. Please try again."
      );
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading) {
    return <div className="p-6 text-gray-600">Loading loan application…</div>;
  }

  return (
    <div className="space-y-6">
      {/* Tabs and Guarantors Section (unchanged) */}

      {activeTab === "PAYMENT" && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow p-5">
            <h3 className="text-lg font-semibold mb-4">Preferred Payment Option</h3>

            <div className="bg-blue-50 border border-blue-200 rounded p-4 text-sm text-blue-900 mb-4">
              <p className="font-semibold">Attention!!!</p>
              <ol className="list-decimal ml-5 space-y-1 mt-2">
                <li>Ensure you input the correct personal bank details.</li>
                <li>The fund will not be liable for wrong bank details provided.</li>
                <li>Do not use accounts that do not belong to you.</li>
              </ol>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {/* TextInput fields remain same */}
              {/* Email Verification Section */}
              {/* Payment Mode */}
            </div>

            <div className="flex justify-end mt-6">
              <button
                type="button"
                onClick={savePaymentSection}
                disabled={saving}
                className={`px-6 py-3 rounded-md text-white ${
                  saving ? "bg-blue-300 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"
                }`}
              >
                {saving ? "Saving..." : "Save Payment Details"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Final stage buttons remain unchanged */}
    </div>
  );
};

export default LoanApplication;
