import  { useMemo } from "react";
import { useParams } from "react-router-dom";
import { CheckCircle } from "lucide-react";
import { useApplication } from "@/queries/applications";
import { formatCnic13, formatDateTime } from "@/lib/generatePdf";


export default function ReportDetail() {
  const { reportId = "" } = useParams<{ reportId: string }>();
  const { data, isLoading, isError } = useApplication(reportId);

  const r = data?.data ?? {};

  const rows = useMemo(
    () => [
      { label: "eStamp ID", value: r.reportId || r.id || reportId },
      { label: "Type", value: r.stampPurpose || "Low Denomination" },
      { label: "Amount", value: `Rs ${r.denomination ?? 300}/-` },
      {
        label: "Description",
        value:
          r.reason || "AGREEMENT OR MEMORANDUM OF AN AGREEMENT - 5(ccc)",
      },
      {
        label: "Applicant",
        value: `${r.applicantName ?? ""} [${
          formatCnic13(r.applicantCNIC) ?? ""
        }]`.trim(),
      },
      { label: "S/O", value: r.relationName || "" },
      { label: "Address", value: r.applicantAddress || "" },
      { label: "Issue Date", value: formatDateTime(r.createdAt) },
      {
        label: "Delisted on/Validity",
        value: formatDateTime(r.expiresAt),
      },
      {
        label: "Amount in Words",
        value: r.amountInWords || "Three Hundred Rupees Only",
      },
      { label: "Reason", value: r.reason || "Agreement" },
      {
        label: "Vendor Information",
        value: r.vendorInfo || "Atif Manzoor | PB-LHR-438 | Wapda Town lhr",
      },
    ],
    [r, reportId]
  );

  if (isLoading) {
    return (
      <div className="min-h-screen grid place-items-center">
        <div className="text-gray-500 text-sm">Loading…</div>
      </div>
    );
  }
  if (isError) {
    return (
      <div className="min-h-screen grid place-items-center">
        <div className="text-red-600 text-sm">Failed to load report.</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* optional top banner like the site */}
      {/* <img src="/banner.png" alt="" className="w-full max-w-[820px] mx-auto" /> */}

      <div className="max-w-[820px] mx-auto px-3 md:px-6 py-6">
        <h1 className="text-[22px] font-semibold text-[#2b2b2b] mb-3">
          eStamp Online Verification
        </h1>

        {/* Table */}
        <div className="border border-[#e5e7eb] rounded-md overflow-hidden bg-white">
          {rows.map((row, idx) => (
            <div
              key={idx}
              className="grid border-b last:border-b-0"
              style={{ gridTemplateColumns: "170px 1fr" }} // matches screenshot proportions
            >
              <div className=" px-3.5 py-2.5 text-[13px] font-medium text-gray-700 border-r border-[#e5e7eb]">
                {row.label}
              </div>
              <div className="px-3.5 uppercase py-2.5 text-[13px] text-gray-900">
                {row.value || "—"}
              </div>
            </div>
          ))}
        </div>

        {/* success icon footer (optional) */}
        <div className="flex items-center gap-2 text-emerald-600 mt-4">
          <CheckCircle className="h-4 w-4" />
          <span className="text-sm">Verified</span>
        </div>
      </div>
    </div>
  );
}
