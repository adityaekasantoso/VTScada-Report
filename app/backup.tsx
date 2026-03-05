"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type ApiData = {
  Name: string;
  Value: string;
};

type MergedData = {
  Site: string;
  Equipment: string;
  Value: string;
};

const SITES = ["matsc", "ambon", "surabaya", "denpasar", "medan", "manado"];

const EQUIPMENTS = [
  "su_radar",
  "su_llz",
  "su_gp",
  "su_dvor",
  "su_dme",
  "su_vhf1",
  "su_vhf2",
];

const getStatus = (value: number) => {
  const map: Record<number, string> = {
    0: "Off",
    1: "Alarm",
    2: "Warning",
    3: "On",
    4: "Standby",
    5: "Selected",
  };
  return map[value] ?? "-";
};

function TopTitle() {
  return (
    <div className="no-print flex items-center justify-center gap-4 mb-6">
      <img src="/kemenhub.png" alt="Logo" style={{ height: "70px" }} />
      <div className="text-left">
        <h1 className="text-3xl font-bold">E-REPORT</h1>
        <h2 className="text-lg font-semibold">RMMS MONITORING SYSTEM</h2>
      </div>
    </div>
  );
}

function ReportHeader() {
  return (
    <div className="border border-black">
      <div className="flex items-center gap-4 p-4 border-b border-black">
        <img src="/kemenhub.png" alt="Logo" style={{ height: "80px" }} />

        <div className="w-full text-center leading-tight">
          <h1 className="font-bold text-lg">MINISTRY OF TRANSPORTATION</h1>
          <h2 className="font-bold text-sm">
            DIRECTORATE GENERAL OF CIVIL AVIATION
          </h2>

          <p className="text-xs">
            Office Complex Soekarno-Hatta International Airport, C3 St.,
            Tangerang, Banten - Indonesia
          </p>

          <p className="text-xs">
            Telp.: (+6221) 225 66288, (+6221) 256 08887 Fax.: (+6221) 225 66399
          </p>

          <p className="text-xs">
            Website: hubud.dephub.go.id; e-mail: daao_dgca@dephub.go.id
          </p>
        </div>
      </div>

      {/* border bawah dibuat tipis */}
      <div className="text-center font-bold py-2 border-t border-b border-gray-400">
        REPORT RMM MONITORING SYSTEM
      </div>
    </div>
  );
}

function InfoTable({
  startTime,
  endTime,
  site,
}: {
  startTime: string;
  endTime: string;
  site: string;
}) {
  return (
    <Table className="mb-6">
      <TableBody>
        <TableRow>
          <TableCell className="border border-black font-semibold w-1/4">
            Start Time
          </TableCell>

          <TableCell className="border border-black w-1/4">
            {startTime}
          </TableCell>

          <TableCell className="border border-black font-semibold w-1/4">
            End Time
          </TableCell>

          <TableCell className="border border-black w-1/4">
            {endTime}
          </TableCell>
        </TableRow>

        <TableRow>
          <TableCell className="border border-black font-semibold">
            Site Name
          </TableCell>

          <TableCell className="border border-black" colSpan={3}>
            {site}
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}

function EquipmentTable({ items }: { items: MergedData[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="border border-black">Equipment</TableHead>
          <TableHead className="border border-black">Status</TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {items.map((item, i) => (
          <TableRow key={i}>
            <TableCell className="border border-black">
              {item.Equipment}
            </TableCell>

            <TableCell className="border border-black">
              {getStatus(Number(item.Value))}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export default function ReportPage() {
  const [data, setData] = useState<MergedData[]>([]);
  const [loading, setLoading] = useState(false);
  const [startInput, setStartInput] = useState("");
  const [endInput, setEndInput] = useState("");
  const [showReport, setShowReport] = useState(false);

  const handleGetData = async () => {
    if (!startInput || !endInput) {
      alert("Start dan End Time harus diisi");
      return;
    }

    try {
      setLoading(true);
      setShowReport(false);

      const results: MergedData[] = [];

      for (const site of SITES) {
        for (const equipment of EQUIPMENTS) {
          const res = await fetch(
            `http://localhost:59876/api/${site}/${equipment}?start=${startInput}&end=${endInput}`
          );

          const json: ApiData[] = await res.json();

          json.forEach((item) =>
            results.push({
              Site: site.toUpperCase(),
              Equipment: equipment.toUpperCase(),
              Value: item.Value,
            })
          );
        }
      }

      setData(results);
      setShowReport(true);
    } catch {
      alert("Gagal mengambil data");
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    setTimeout(() => window.print(), 200);
  };

  const groupedBySite = SITES.map((site) => ({
    site: site.toUpperCase(),
    items: data.filter((d) => d.Site === site.toUpperCase()),
  }));

  return (
    <>
      <style>
        {`
@page {
  size: A4;
  margin: 0;
}

@media print {

  html, body {
    margin: 0;
    padding: 0;
    background: white;
  }

  .no-print {
    display: none !important;
  }

  .page {
    width: 210mm !important;
    height: 297mm !important;
    margin: 0 !important;
    padding: 20mm 20mm 25mm 20mm !important;
    box-shadow: none !important;
    border: none !important;
    page-break-after: always;
  }

  .page:last-child {
    page-break-after: auto;
  }
}
`}
      </style>

      <div className="bg-gray-200 py-10 print:bg-white print:py-0">
        <TopTitle />

        <div className="no-print flex gap-4 justify-center mb-6">
          <input
            type="datetime-local"
            value={startInput}
            onChange={(e) => setStartInput(e.target.value)}
            className="border px-3 py-2 rounded"
          />

          <input
            type="datetime-local"
            value={endInput}
            onChange={(e) => setEndInput(e.target.value)}
            className="border px-3 py-2 rounded"
          />

          <Button onClick={handleGetData}>Get Data</Button>

          {showReport && <Button onClick={handlePrint}>Print</Button>}
        </div>

        {loading && <div className="text-center">Loading data...</div>}

        {showReport &&
          groupedBySite.map((group, index) => (
            <div
              key={index}
              className="page bg-white mx-auto mb-12 print:mb-0"
              style={{
                width: "210mm",
                minHeight: "297mm",
                padding: "20mm",
                borderRadius: "4px",
                border: "1px solid #d1d5db",
                boxShadow: "0 10px 25px rgba(0,0,0,0.15)",
                position: "relative",
              }}
            >
              <ReportHeader />

              <InfoTable
                startTime={startInput}
                endTime={endInput}
                site={group.site}
              />

              <EquipmentTable items={group.items} />

              <div
                style={{
                  position: "absolute",
                  bottom: "15mm",
                  left: "20mm",
                  right: "20mm",
                  fontSize: "11px",
                  borderTop: "1px solid black",
                  paddingTop: "5px",
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <span>RMMS Monitoring System</span>
                <span>
                  Page {index + 1} of {groupedBySite.length}
                </span>
              </div>
            </div>
          ))}
      </div>
    </>
  );
}