import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
export default function ViewContainer() {
    return (_jsxs("div", { className: "flex flex-col w-full h-full overflow-y-hidden", children: [_jsx(Topbar, {}), _jsxs("div", { className: "flex w-full h-full", children: [_jsx(Sidebar, {}), _jsx("div", { className: "flex w-full h-full items-center justify-center", children: _jsx(Outlet, {}) })] })] }));
}
