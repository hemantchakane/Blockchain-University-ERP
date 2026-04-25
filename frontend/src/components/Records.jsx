import { useEffect, useState } from "react";
import { api } from "../api";
import QRCode from "qrcode";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

export default function Records({ user }) {
  const [records, setRecords] = useState([]);
  const [cgpa, setCgpa] = useState("0.00");
  const [studentName, setStudentName] = useState("Student");
  const [qrImage, setQrImage] = useState("");
  const [verifyMsg, setVerifyMsg] = useState({});
  const [loadingVerify, setLoadingVerify] = useState({});

  const gradePoints = {
    O: 10,
    "A+": 9,
    A: 8,
    "B+": 7,
    B: 6,
    C: 5,
    P: 4,
    F: 0
  };

  useEffect(() => {
    if (user) {
      loadRecords();
      generateQR();
    }
  }, [user]);

  const loadRecords = async () => {
    try {
      const data = await api.getRecords(user);

      if (!Array.isArray(data)) {
        setRecords([]);
        return;
      }

      setRecords(data);

      if (data.length > 0) {
        setStudentName(data[0].name || "Student");
      }

      calculateCGPA(data);
    } catch (err) {
      console.error(err);
      setRecords([]);
    }
  };

  const calculateCGPA = (data) => {
    let total = 0;

    data.forEach((r) => {
      total += gradePoints[r.grade] || 0;
    });

    const finalCgpa =
      data.length === 0
        ? "0.00"
        : (total / data.length).toFixed(2);

    setCgpa(finalCgpa);
  };

  const generateQR = async () => {
    try {
      const verifyUrl =
        "http://10.26.187.88:5173/verify/" + user;

      const qr = await QRCode.toDataURL(
        verifyUrl
      );

      setQrImage(qr);
    } catch (err) {
      console.error(err);
    }
  };

  const verifyRecord = async (id) => {
    try {
      setLoadingVerify((prev) => ({
        ...prev,
        [id]: true
      }));

      const res =
        await api.verifySubject(id);

      if (res.verified) {
        setVerifyMsg((prev) => ({
          ...prev,
          [id]: {
            text: "✅ Verified",
            type: "success"
          }
        }));
      } else {
        setVerifyMsg((prev) => ({
          ...prev,
          [id]: {
            text: "❌ Tampered",
            type: "danger"
          }
        }));
      }
    } catch {
      setVerifyMsg((prev) => ({
        ...prev,
        [id]: {
          text: "❌ Failed",
          type: "danger"
        }
      }));
    } finally {
      setLoadingVerify((prev) => ({
        ...prev,
        [id]: false
      }));
    }
  };

  const downloadMarksheet =
    async () => {
      try {
        const input =
          document.getElementById(
            "marksheet"
          );

        if (!input) {
          alert(
            "Marksheet not found"
          );
          return;
        }

        const oldDisplay =
          input.style.display;

        input.style.display =
          "block";

        const canvas =
          await html2canvas(
            input,
            {
              scale: 2,
              useCORS: true,
              backgroundColor:
                "#ffffff",
              logging: false,
              ignoreElements:
                () => false
            }
          );

        input.style.display =
          oldDisplay;

        const imgData =
          canvas.toDataURL(
            "image/png"
          );

        const pdf =
          new jsPDF(
            "p",
            "mm",
            "a4"
          );

        const pageWidth =
          pdf.internal.pageSize.getWidth();

        const pageHeight =
          (canvas.height *
            pageWidth) /
          canvas.width;

        pdf.addImage(
          imgData,
          "PNG",
          0,
          0,
          pageWidth,
          pageHeight
        );

        pdf.save(
          `${studentName}_Marksheet.pdf`
        );
      } catch (err) {
        console.error(err);
        alert(
          "PDF download failed"
        );
      }
    };

  return (
    <div className="p-6 bg-slate-100 min-h-screen">
      <h2 className="text-4xl font-bold mb-8">
        Student Records
      </h2>

      {/* MAIN LAYOUT */}
      <div className="grid md:grid-cols-[1fr_280px] gap-6">

        {/* LEFT SIDE */}
        <div className="space-y-6">

          {/* TOP CARD */}
          <div className="bg-blue-950 text-white rounded-3xl p-10 shadow-xl">
            <p className="uppercase text-sm tracking-[4px] opacity-80">
              Official Academic Transcript
            </p>

            <h1 className="text-5xl font-bold mt-4 leading-tight">
              Savitribai Phule Pune University
            </h1>

            <div className="grid md:grid-cols-3 gap-6 mt-10">
              <div>
                <p className="text-sm opacity-70">
                  Student Name
                </p>

                <p className="text-3xl font-semibold">
                  {studentName}
                </p>
              </div>

              <div>
                <p className="text-sm opacity-70">
                  Wallet ID
                </p>

                <p className="text-xl">
                  {user?.slice(
                    0,
                    10
                  )}
                  ...
                </p>
              </div>

              <div>
                <p className="text-sm opacity-70">
                  CGPA
                </p>

                <p className="text-5xl font-bold">
                  {cgpa}
                </p>
              </div>
            </div>

            <button
              onClick={
                downloadMarksheet
              }
              className="mt-10 bg-white text-black px-8 py-4 rounded-2xl font-semibold"
            >
              Download Premium Marksheet
            </button>
          </div>

          {/* TABLE */}
          <div className="bg-white rounded-3xl shadow overflow-hidden">
            <div className="bg-slate-950 text-white px-8 py-6">
              <h3 className="text-3xl font-bold">
                Statement of Grades
              </h3>

              <p className="text-gray-300">
                Digitally Verified Transcript
              </p>
            </div>

            <div className="overflow-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b text-lg">
                    <th className="p-5">
                      Sr
                    </th>
                    <th className="p-5">
                      Subject
                    </th>
                    <th className="p-5">
                      Year
                    </th>
                    <th className="p-5">
                      Sem
                    </th>
                    <th className="p-5">
                      Grade
                    </th>
                    <th className="p-5">
                      Verify
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {records.map(
                    (r, i) => (
                      <tr
                        key={i}
                        className="border-b"
                      >
                        <td className="p-5">
                          {i + 1}
                        </td>

                        <td className="p-5 font-semibold">
                          {r.subject}
                        </td>

                        <td className="p-5">
                          {
                            r.year_number
                          }
                        </td>

                        <td className="p-5">
                          {
                            r.semester_number
                          }
                        </td>

                        <td className="p-5">
                          <span className="bg-green-100 text-green-700 px-4 py-2 rounded-xl font-bold">
                            {r.grade}
                          </span>
                        </td>

                        <td className="p-5">
                          <button
                            onClick={() =>
                              verifyRecord(
                                r.id
                              )
                            }
                            className="bg-blue-600 text-white px-5 py-2 rounded-xl"
                          >
                            {loadingVerify[
                              r.id
                            ]
                              ? "Checking..."
                              : "Verify"}
                          </button>

                          {verifyMsg[
                            r.id
                          ] && (
                            <p className="text-sm mt-2 font-semibold text-green-600">
                              {
                                verifyMsg[
                                  r.id
                                ].text
                              }
                            </p>
                          )}
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-2 px-8 py-8">
              <div>
                <p className="text-gray-500 text-xl">
                  Final Result
                </p>

                <p className="text-green-600 text-5xl font-bold">
                  PASS
                </p>
              </div>

              <div className="text-right">
                <p className="text-gray-500 text-xl">
                  Final CGPA
                </p>

                <p className="text-blue-600 text-5xl font-bold">
                  {cgpa}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="space-y-5">

          {/* STATUS */}
          <div className="bg-white rounded-2xl shadow p-5">
            <h3 className="text-xl font-bold mb-3">
              Blockchain Status
            </h3>

            <div className="bg-green-100 text-green-700 px-4 py-3 rounded-xl font-semibold">
              ✅ Record Protected
            </div>

            <p className="text-sm text-gray-500 mt-3">
              All grades secured using blockchain verification.
            </p>
          </div>

          {/* QR */}
          <div className="bg-white rounded-2xl shadow p-5 text-center">
            <h3 className="text-xl font-bold mb-4">
              Scan to Verify
            </h3>

            {qrImage && (
              <img
                src={qrImage}
                alt="QR"
                className="w-44 h-44 mx-auto"
              />
            )}

            <p className="text-sm text-gray-500 mt-3">
              Public transcript portal
            </p>
          </div>

          {/* ISSUED */}
          <div className="bg-white rounded-2xl shadow p-5">
            <h3 className="text-xl font-bold mb-3">
              Issued By
            </h3>

            <p className="font-semibold">
              Controller of Examination
            </p>

            <p className="text-gray-500 mt-2">
              Savitribai Phule Pune University
            </p>

            <p className="text-sm text-gray-500 mt-4">
              Date:{" "}
              {new Date().toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>

      {/* HIDDEN PDF */}
      <div
        id="marksheet"
        style={{
          display: "none",
          width: "794px",
          background: "#ffffff",
          padding: "40px",
          fontFamily: "Arial"
        }}
      >
        <div
          style={{
            border:
              "4px solid #1e3a8a",
            padding: "30px"
          }}
        >
          <h1
            style={{
              textAlign:
                "center",
              fontSize: "34px",
              fontWeight:
                "bold"
            }}
          >
            SAVITRIBAI PHULE PUNE UNIVERSITY
          </h1>

          <p
            style={{
              textAlign:
                "center",
              marginBottom:
                "20px"
            }}
          >
            Official Blockchain Marksheet
          </p>

          <hr />

          <p>
            <b>Name:</b>{" "}
            {studentName}
          </p>

          <p>
            <b>Wallet:</b>{" "}
            {user}
          </p>

          <p>
            <b>CGPA:</b>{" "}
            {cgpa}
          </p>

          <table
            style={{
              width: "100%",
              marginTop: "20px",
              borderCollapse:
                "collapse"
            }}
          >
            <thead>
              <tr
                style={{
                  background:
                    "#1e3a8a",
                  color: "white"
                }}
              >
                <th>Sr</th>
                <th>Subject</th>
                <th>Year</th>
                <th>Sem</th>
                <th>Grade</th>
              </tr>
            </thead>

            <tbody>
              {records.map(
                (r, i) => (
                  <tr
                    key={i}
                    style={{
                      textAlign:
                        "center",
                      borderBottom:
                        "1px solid #ccc"
                    }}
                  >
                    <td>
                      {i + 1}
                    </td>
                    <td>
                      {r.subject}
                    </td>
                    <td>
                      {
                        r.year_number
                      }
                    </td>
                    <td>
                      {
                        r.semester_number
                      }
                    </td>
                    <td>
                      {r.grade}
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>

          <h2
            style={{
              marginTop: "30px"
            }}
          >
            Final CGPA: {cgpa}
          </h2>

          {qrImage && (
            <img
              src={qrImage}
              alt="qr"
              style={{
                width: "140px",
                marginTop: "20px"
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}