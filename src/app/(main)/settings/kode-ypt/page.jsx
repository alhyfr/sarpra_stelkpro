"use client";
import ProtectedRoute from "@/components/ProtectedRoute";
import DataYpt from "./DataYpt";

export default function KodeYptPage() {
  return (
    <div>
      <ProtectedRoute>
        <DataYpt />
      </ProtectedRoute>
    </div>
  );
}
