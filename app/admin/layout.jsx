import AdminLayout from "@/components/admin/AdminLayout";

export const metadata = {
    title: "Admin | GoCart",
    description: "GoCart admin panel",
};

export default function RootAdminLayout({ children }) {

    return (
        <>
            <AdminLayout>
                {children}
            </AdminLayout>
        </>
    );
}
