
import Sidebar from "./Sidebar";

export default function AppShell({ children }) {
    return (
        <div className="min-h-screen flex">
            <Sidebar />
            <main className="min-w-0 flex-1 p-4 sm:p-7 lg:p-9">
                {children}
            </main>
        </div>
    );
}
