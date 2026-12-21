
import "./globals.css";
import { MainProvider } from "../context/MainContext";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
export const metadata = {
    title: "PrepAI | Smart Exam Learning",
    description: "Your AI-powered study companion"
};

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body>
                <MainProvider>
                    {children}
                    <ToastContainer
                        position="top-right"
                        autoClose={3000}
                        theme="light"
                    />
                </MainProvider>
            </body>
        </html>
    );
}
