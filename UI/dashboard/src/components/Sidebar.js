import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { NavLink } from "react-router-dom";
const navLinkClass = ({ isActive }) => {
    return `
    block py-5 pl-[10px] no-underline border-b border-black
    ${isActive ? "text-white font-bold" : "text-[#b8b8ce]"}
  `;
};
export default function Sidebar() {
    return (_jsx("div", { className: "w-[22%] bg-[#1e1e2f] text-white flex flex-col text-[20px]", children: _jsxs("nav", { children: [_jsx(NavLink, { className: navLinkClass, to: "/", end: true, children: "Home Dashboard Overview" }), _jsx(NavLink, { className: navLinkClass, to: "/location", end: true, children: "Location-Based Insights" }), _jsx(NavLink, { className: navLinkClass, to: "/analytics", end: true, children: "Analytics & Route Prediction" }), _jsx(NavLink, { className: navLinkClass, to: "/liveTraffic", end: true, children: "Smart Road Weather & Traffic Pred" })] }) }));
}
