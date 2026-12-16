'use client'
import ProtectedRoute from "@/components/ProtectedRoute";
import DataMaterialMasuk from "./DataMaterialMasuk";

export default function MaterialMasukPage() {
    return (
        <div>
            <ProtectedRoute>
                <DataMaterialMasuk />
            </ProtectedRoute>
        </div>
    );
}
