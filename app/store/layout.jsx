import StoreLayout from "@/components/store/StoreLayout";

export const metadata = {
    title: "My store | GoCart",
    description: "GoCart seller dashboard",
};

export default function RootAdminLayout({ children }) {

    return (
        <>
            <StoreLayout>
                {children}
            </StoreLayout>
        </>
    );
}
