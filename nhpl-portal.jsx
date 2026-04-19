import { useState, useEffect, useMemo, useCallback } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import _ from "lodash";

// ─── League Configuration ───────────────────────────────────────────
const LEAGUE_INFO = {
  name: "New Haven Pickleball League",
  shortName: "NHVPL",
  website: "nhvpickleball.com",
  email: "nhvpickleball@gmail.com",
  instagram: "@nhvpbleague",
  facebook: "East Rock Pickleball",
  coordinator: "Chloe Shevlin",
  location: "Wilbur Cross High School",
  address: "181 Mitchell Dr, New Haven, CT 06511",
};

// ─── Spring League 2026 Schedule (Wednesday Evenings) ───────────────
const SPRING_SCHEDULE = [
  "May 6, 2026", "May 13, 2026", "May 20, 2026", "May 27, 2026",
  "June 3, 2026", "June 10, 2026", "June 17, 2026", "June 24, 2026",
];

// ─── Mock Data ──────────────────────────────────────────────────────
const INITIAL_EVENTS = [
  {
    id: "evt_spring2026",
    name: "Spring League 2026",
    description: "Wednesday evenings at Wilbur Cross High School. 8 weeks of competitive and recreational play across Beginner, Intermediate, and Advanced divisions.",
    season: "Spring",
    year: 2026,
    startDate: "2026-05-06",
    endDate: "2026-06-24",
    registrationOpen: "2026-03-15",
    registrationClose: "2026-04-30",
    price: 30.0,
    currency: "USD",
    maxCapacity: 120,
    isActive: true,
    location: "Wilbur Cross High School",
    dayOfWeek: "Wednesday Evenings",
    registrations: [],
  },
];

const SAMPLE_REGISTRATIONS = [
  // ─── Advanced Division ───
  { id: "reg_001", eventId: "evt_spring2026", firstName: "Justin", lastName: "Morano", email: "moranojustin95@gmail.com", phone: "(860) 395-8637", division: "ADVANCED", interestedInCaptain: true, willingToMonitor: true, canCommit: true, teamPreference: "", paymentStatus: "PAID", paymentMethod: "STRIPE_CARD", amountPaid: 30.0, paidAt: "2026-03-16T14:30:00Z", createdAt: "2026-03-16T14:25:00Z" },
  { id: "reg_002", eventId: "evt_spring2026", firstName: "Chloe", lastName: "Shevlin", email: "nhvpickleball@gmail.com", phone: "(203) 555-0100", division: "ADVANCED", interestedInCaptain: true, willingToMonitor: true, canCommit: true, teamPreference: "", paymentStatus: "PAID", paymentMethod: "STRIPE_CARD", amountPaid: 30.0, paidAt: "2026-03-15T10:00:00Z", createdAt: "2026-03-15T09:55:00Z" },
  { id: "reg_003", eventId: "evt_spring2026", firstName: "Marcus", lastName: "Rivera", email: "m.rivera@email.com", phone: "(203) 415-7723", division: "ADVANCED", interestedInCaptain: true, willingToMonitor: false, canCommit: true, teamPreference: "Priya Patel", paymentStatus: "PAID", paymentMethod: "PAYPAL", amountPaid: 30.0, paidAt: "2026-03-17T09:15:00Z", createdAt: "2026-03-17T09:10:00Z" },
  { id: "reg_004", eventId: "evt_spring2026", firstName: "Priya", lastName: "Patel", email: "priya.patel@email.com", phone: "(203) 528-4491", division: "ADVANCED", interestedInCaptain: false, willingToMonitor: true, canCommit: true, teamPreference: "Marcus Rivera", paymentStatus: "PAID", paymentMethod: "STRIPE_CARD", amountPaid: 30.0, paidAt: "2026-03-17T11:45:00Z", createdAt: "2026-03-17T11:40:00Z" },
  { id: "reg_005", eventId: "evt_spring2026", firstName: "James", lastName: "Chen", email: "james.chen@email.com", phone: "(203) 671-3384", division: "ADVANCED", interestedInCaptain: false, willingToMonitor: false, canCommit: true, teamPreference: "", paymentStatus: "PAID", paymentMethod: "STRIPE_CARD", amountPaid: 30.0, paidAt: "2026-03-18T08:20:00Z", createdAt: "2026-03-18T08:15:00Z" },
  { id: "reg_006", eventId: "evt_spring2026", firstName: "Rachel", lastName: "Thompson", email: "rachel.t@email.com", phone: "(475) 223-8815", division: "ADVANCED", interestedInCaptain: true, willingToMonitor: true, canCommit: true, teamPreference: "", paymentStatus: "PAID", paymentMethod: "PAYPAL", amountPaid: 30.0, paidAt: "2026-03-19T17:30:00Z", createdAt: "2026-03-19T17:25:00Z" },
  { id: "reg_007", eventId: "evt_spring2026", firstName: "Wes", lastName: "Dickson", email: "wes.dickson@email.com", phone: "(203) 887-2240", division: "ADVANCED", interestedInCaptain: true, willingToMonitor: false, canCommit: true, teamPreference: "", paymentStatus: "PAID", paymentMethod: "STRIPE_CARD", amountPaid: 30.0, paidAt: "2026-03-15T11:00:00Z", createdAt: "2026-03-15T10:55:00Z" },

  // ─── Intermediate Division ───
  { id: "reg_008", eventId: "evt_spring2026", firstName: "Aisha", lastName: "Johnson", email: "aisha.johnson@email.com", phone: "(203) 314-6672", division: "INTERMEDIATE", interestedInCaptain: false, willingToMonitor: false, canCommit: true, teamPreference: "Tyler Brooks", paymentStatus: "PAID", paymentMethod: "STRIPE_CARD", amountPaid: 30.0, paidAt: "2026-03-18T16:45:00Z", createdAt: "2026-03-18T16:40:00Z" },
  { id: "reg_009", eventId: "evt_spring2026", firstName: "Tyler", lastName: "Brooks", email: "tyler.brooks@email.com", phone: "(475) 200-1198", division: "INTERMEDIATE", interestedInCaptain: false, willingToMonitor: false, canCommit: true, teamPreference: "Aisha Johnson", paymentStatus: "PAID", paymentMethod: "STRIPE_APPLE_PAY", amountPaid: 30.0, paidAt: "2026-03-18T19:20:00Z", createdAt: "2026-03-18T19:15:00Z" },
  { id: "reg_010", eventId: "evt_spring2026", firstName: "Sofia", lastName: "Reyes", email: "sofia.reyes@email.com", phone: "(203) 745-3309", division: "INTERMEDIATE", interestedInCaptain: true, willingToMonitor: false, canCommit: true, teamPreference: "", paymentStatus: "PAID", paymentMethod: "PAYPAL", amountPaid: 30.0, paidAt: "2026-03-19T10:10:00Z", createdAt: "2026-03-19T10:05:00Z" },
  { id: "reg_011", eventId: "evt_spring2026", firstName: "Kevin", lastName: "Nguyen", email: "kevin.nguyen@email.com", phone: "(203) 606-4478", division: "INTERMEDIATE", interestedInCaptain: false, willingToMonitor: false, canCommit: true, teamPreference: "", paymentStatus: "PAID", paymentMethod: "STRIPE_CARD", amountPaid: 30.0, paidAt: "2026-03-20T10:45:00Z", createdAt: "2026-03-20T10:40:00Z" },
  { id: "reg_012", eventId: "evt_spring2026", firstName: "Maria", lastName: "Santos", email: "maria.santos@email.com", phone: "(203) 508-9921", division: "INTERMEDIATE", interestedInCaptain: false, willingToMonitor: false, canCommit: true, teamPreference: "", paymentStatus: "PAID", paymentMethod: "STRIPE_CARD", amountPaid: 30.0, paidAt: "2026-03-20T14:30:00Z", createdAt: "2026-03-20T14:25:00Z" },
  { id: "reg_013", eventId: "evt_spring2026", firstName: "Derek", lastName: "Williams", email: "derek.w@email.com", phone: "(475) 331-7756", division: "INTERMEDIATE", interestedInCaptain: true, willingToMonitor: false, canCommit: true, teamPreference: "", paymentStatus: "PENDING", paymentMethod: null, amountPaid: null, paidAt: null, createdAt: "2026-03-21T13:30:00Z" },
  { id: "reg_014", eventId: "evt_spring2026", firstName: "Emma", lastName: "O'Brien", email: "emma.obrien@email.com", phone: "(203) 449-2285", division: "INTERMEDIATE", interestedInCaptain: false, willingToMonitor: false, canCommit: true, teamPreference: "", paymentStatus: "PAID", paymentMethod: "STRIPE_GOOGLE_PAY", amountPaid: 30.0, paidAt: "2026-03-21T12:00:00Z", createdAt: "2026-03-21T11:55:00Z" },

  // ─── Beginner Division ───
  { id: "reg_015", eventId: "evt_spring2026", firstName: "Nathan", lastName: "Kim", email: "nathan.kim@email.com", phone: "(203) 912-6643", division: "BEGINNER", interestedInCaptain: false, willingToMonitor: false, canCommit: true, teamPreference: "", paymentStatus: "PAID", paymentMethod: "STRIPE_CARD", amountPaid: 30.0, paidAt: "2026-03-19T15:45:00Z", createdAt: "2026-03-19T15:40:00Z" },
  { id: "reg_016", eventId: "evt_spring2026", firstName: "Hannah", lastName: "Morris", email: "hannah.m@email.com", phone: "(475) 288-5514", division: "BEGINNER", interestedInCaptain: false, willingToMonitor: false, canCommit: true, teamPreference: "David Park", paymentStatus: "PAID", paymentMethod: "PAYPAL", amountPaid: 30.0, paidAt: "2026-03-20T09:30:00Z", createdAt: "2026-03-20T09:25:00Z" },
  { id: "reg_017", eventId: "evt_spring2026", firstName: "David", lastName: "Park", email: "david.park@email.com", phone: "(203) 773-1127", division: "BEGINNER", interestedInCaptain: false, willingToMonitor: false, canCommit: true, teamPreference: "Hannah Morris", paymentStatus: "PAID", paymentMethod: "STRIPE_CARD", amountPaid: 30.0, paidAt: "2026-03-20T11:15:00Z", createdAt: "2026-03-20T11:10:00Z" },
  { id: "reg_018", eventId: "evt_spring2026", firstName: "Lisa", lastName: "Gonzalez", email: "lisa.g@email.com", phone: "(203) 641-8390", division: "BEGINNER", interestedInCaptain: true, willingToMonitor: false, canCommit: true, teamPreference: "", paymentStatus: "PAID", paymentMethod: "STRIPE_CARD", amountPaid: 30.0, paidAt: "2026-03-21T08:20:00Z", createdAt: "2026-03-21T08:15:00Z" },
  { id: "reg_019", eventId: "evt_spring2026", firstName: "Sam", lastName: "Taylor", email: "sam.taylor@email.com", phone: "(475) 209-4456", division: "BEGINNER", interestedInCaptain: false, willingToMonitor: false, canCommit: true, teamPreference: "", paymentStatus: "FAILED", paymentMethod: "STRIPE_CARD", amountPaid: null, paidAt: null, createdAt: "2026-03-21T16:00:00Z" },
  { id: "reg_020", eventId: "evt_spring2026", firstName: "Angela", lastName: "Davis", email: "angela.davis@email.com", phone: "(203) 555-1002", division: "BEGINNER", interestedInCaptain: false, willingToMonitor: false, canCommit: true, teamPreference: "", paymentStatus: "PAID", paymentMethod: "PAYPAL", amountPaid: 30.0, paidAt: "2026-03-22T10:00:00Z", createdAt: "2026-03-22T09:55:00Z" },
];

// ─── Utility Functions ──────────────────────────────────────────────
const formatCurrency = (amount) => `$${Number(amount).toFixed(2)}`;
const formatDate = (dateStr) => {
  if (!dateStr) return "N/A";
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};
const formatDateTime = (dateStr) => {
  if (!dateStr) return "N/A";
  return new Date(dateStr).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
};
const formatPhone = (value) => {
  const digits = value.replace(/\D/g, "").slice(0, 10);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
};
const divisionLabel = (level) => {
  const map = { BEGINNER: "Beginner", INTERMEDIATE: "Intermediate", ADVANCED: "Advanced" };
  return map[level] || level;
};
const divisionDescription = (level) => {
  const map = {
    BEGINNER: "New to pickleball or still learning the basics. Perfect for first-time league players.",
    INTERMEDIATE: "Comfortable with rules and basic strategy. Can sustain rallies and place shots intentionally.",
    ADVANCED: "Over 3.5 rating. Among the top players in rec play, looking for competitive games.",
  };
  return map[level] || "";
};
const paymentMethodLabel = (method) => {
  if (!method) return "N/A";
  const map = { STRIPE_CARD: "Card (Stripe)", STRIPE_APPLE_PAY: "Apple Pay", STRIPE_GOOGLE_PAY: "Google Pay", PAYPAL: "PayPal" };
  return map[method] || method;
};
const generateId = () => "reg_" + Math.random().toString(36).substr(2, 9);

const isRegistrationOpen = (event) => {
  const now = new Date();
  return event.isActive && new Date(event.registrationOpen) <= now && new Date(event.registrationClose) >= now;
};
const isSoldOut = (event, registrations) => {
  if (!event.maxCapacity) return false;
  const paid = registrations.filter((r) => r.eventId === event.id && r.paymentStatus === "PAID").length;
  return paid >= event.maxCapacity;
};
const spotsRemaining = (event, registrations) => {
  if (!event.maxCapacity) return null;
  const paid = registrations.filter((r) => r.eventId === event.id && r.paymentStatus === "PAID").length;
  return Math.max(0, event.maxCapacity - paid);
};

// ─── Icons (inline SVG) ─────────────────────────────────────────────
const Icon = ({ name, size = 20, className = "" }) => {
  const icons = {
    home: <path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0a1 1 0 01-1-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 01-1 1h-2z" />,
    users: <path d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />,
    calendar: <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />,
    dollar: <path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />,
    chart: <path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />,
    download: <path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />,
    search: <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />,
    check: <path d="M5 13l4 4L19 7" />,
    x: <path d="M6 18L18 6M6 6l12 12" />,
    chevronRight: <path d="M9 5l7 7-7 7" />,
    chevronLeft: <path d="M15 19l-7-7 7-7" />,
    lock: <path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />,
    logout: <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />,
    eye: <><path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></>,
    plus: <path d="M12 4v16m8-8H4" />,
    edit: <path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />,
    trash: <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />,
    power: <path d="M18.364 5.636a9 9 0 11-12.728 0M12 3v9" />,
    alert: <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />,
    trophy: <path d="M12 15l-2 5h4l-2-5zm0 0a6 6 0 006-6V4H6v5a6 6 0 006 6zM6 4H3v3a3 3 0 003 3m12-6h3v3a3 3 0 01-3 3" />,
    filter: <path d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />,
    mapPin: <><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" /><circle cx="12" cy="10" r="3" /></>,
    clock: <><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></>,
  };
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className}>
      {icons[name]}
    </svg>
  );
};

// ─── Shared UI Components ───────────────────────────────────────────
const Badge = ({ children, variant = "default" }) => {
  const styles = {
    default: "bg-gray-100 text-gray-800",
    success: "bg-green-100 text-green-800",
    warning: "bg-yellow-100 text-yellow-800",
    error: "bg-red-100 text-red-800",
    info: "bg-blue-100 text-blue-800",
  };
  return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[variant]}`}>{children}</span>;
};

const StatusBadge = ({ status }) => {
  const map = { PAID: "success", PENDING: "warning", FAILED: "error", REFUNDED: "info", CANCELLED: "default" };
  return <Badge variant={map[status] || "default"}>{status}</Badge>;
};

const Toast = ({ message, type = "success", onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);
  const bg = type === "success" ? "bg-green-600" : type === "error" ? "bg-red-600" : "bg-blue-600";
  return (
    <div className={`fixed bottom-6 right-6 ${bg} text-white px-5 py-3 rounded-lg shadow-xl z-50 flex items-center gap-3 animate-slide-up`}>
      <span>{message}</span>
      <button onClick={onClose} className="opacity-80 hover:opacity-100"><Icon name="x" size={16} /></button>
    </div>
  );
};

// ─── Landing Page ───────────────────────────────────────────────────
const LandingPage = ({ onNavigate, events, registrations }) => {
  const springEvent = events.find(e => e.id === "evt_spring2026");
  const spots = springEvent ? spotsRemaining(springEvent, registrations) : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800">
      <nav className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
        <div className="flex items-center gap-2 text-white">
          <Icon name="trophy" size={28} />
          <span className="text-xl font-bold tracking-tight">NHVPL</span>
        </div>
        <div className="flex gap-3">
          <button onClick={() => onNavigate("register")} className="px-4 py-2 text-sm font-medium text-white border border-white/30 rounded-lg hover:bg-white/10 transition">
            Register
          </button>
          <button onClick={() => onNavigate("admin-login")} className="px-4 py-2 text-sm font-medium text-blue-700 bg-white rounded-lg hover:bg-blue-50 transition">
            Admin Login
          </button>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-6 pt-16 pb-32">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm text-blue-100 text-sm font-medium px-4 py-1.5 rounded-full mb-8">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
            Spring 2026 Registration Now Open
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold text-white leading-tight mb-6">
            New Haven<br />Pickleball League
          </h1>
          <p className="text-xl text-blue-100 max-w-2xl mx-auto mb-4 leading-relaxed">
            Partnering with New Haven Youth & Recreation. Competitive and recreational leagues for all skill levels.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 text-blue-200 text-sm mb-10">
            <span className="flex items-center gap-1.5"><Icon name="mapPin" size={16} /> Wilbur Cross High School</span>
            <span className="flex items-center gap-1.5"><Icon name="clock" size={16} /> Wednesday Evenings</span>
            <span className="flex items-center gap-1.5"><Icon name="calendar" size={16} /> May 6 – June 24, 2026</span>
            <span className="flex items-center gap-1.5"><Icon name="dollar" size={16} /> $30 Registration</span>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => onNavigate("register")}
              className="px-8 py-4 text-lg font-semibold bg-white text-blue-700 rounded-lg hover:bg-blue-50 shadow-xl hover:shadow-2xl transition transform hover:-translate-y-0.5"
            >
              Register Now — $30
            </button>
          </div>
          {spots !== null && (
            <p className="text-blue-200 text-sm mt-4">{spots} of {springEvent.maxCapacity} spots remaining</p>
          )}
        </div>

        <div className="grid md:grid-cols-3 gap-6 mt-20">
          {[
            { icon: "users", title: "3 Divisions", desc: "Beginner, Intermediate, and Advanced. Find your level and grow your game." },
            { icon: "calendar", title: "8-Week Season", desc: "Wednesday evenings, May through June. Consistent weekly play at Wilbur Cross." },
            { icon: "trophy", title: "Teams & Captains", desc: "4–12 teams per division with 8–9 players each. End-of-season playoffs and prizes." },
          ].map((f) => (
            <div key={f.title} className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-center border border-white/10">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Icon name={f.icon} size={24} className="text-white" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">{f.title}</h3>
              <p className="text-blue-200 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/10 inline-block">
            <p className="text-blue-100 text-sm mb-2">League Coordinator: <strong className="text-white">{LEAGUE_INFO.coordinator}</strong></p>
            <div className="flex flex-wrap gap-4 justify-center text-blue-200 text-xs">
              <span>{LEAGUE_INFO.email}</span>
              <span>{LEAGUE_INFO.website}</span>
              <span>IG: {LEAGUE_INFO.instagram}</span>
              <span>FB: {LEAGUE_INFO.facebook}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Event Selection (simplified — single active event) ─────────────
const EventSelection = ({ events, registrations, onSelect, onNavigate }) => {
  const event = events[0];
  const spots = spotsRemaining(event, registrations);
  const paidCount = registrations.filter(r => r.eventId === event.id && r.paymentStatus === "PAID").length;

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <button onClick={() => onNavigate("landing")} className="flex items-center gap-2 text-blue-600 hover:text-blue-700">
            <Icon name="trophy" size={24} />
            <span className="font-bold text-lg">NHVPL</span>
          </button>
        </div>
      </nav>
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Spring League 2026 Registration</h1>
          <p className="text-gray-600">Register below to join the New Haven Pickleball League this spring.</p>
        </div>

        <div className="bg-white rounded-xl border-2 border-blue-200 shadow-sm overflow-hidden">
          <div className="bg-blue-600 text-white p-6">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-2xl font-bold">{event.name}</h2>
                <p className="text-blue-100 mt-1">In partnership with New Haven Youth & Recreation</p>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold">{formatCurrency(event.price)}</p>
                <p className="text-blue-200 text-sm">per player</p>
              </div>
            </div>
          </div>
          <div className="p-6">
            <p className="text-gray-700 mb-6">{event.description}</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="flex items-start gap-3">
                <Icon name="mapPin" size={18} className="text-blue-600 mt-0.5 flex-shrink-0" />
                <div><p className="text-xs text-gray-500">Location</p><p className="text-sm font-medium text-gray-900">{event.location}</p><p className="text-xs text-gray-500">181 Mitchell Dr, New Haven</p></div>
              </div>
              <div className="flex items-start gap-3">
                <Icon name="clock" size={18} className="text-blue-600 mt-0.5 flex-shrink-0" />
                <div><p className="text-xs text-gray-500">Schedule</p><p className="text-sm font-medium text-gray-900">{event.dayOfWeek}</p><p className="text-xs text-gray-500">8 weeks</p></div>
              </div>
              <div className="flex items-start gap-3">
                <Icon name="calendar" size={18} className="text-blue-600 mt-0.5 flex-shrink-0" />
                <div><p className="text-xs text-gray-500">Season Dates</p><p className="text-sm font-medium text-gray-900">{formatDate(event.startDate)} – {formatDate(event.endDate)}</p></div>
              </div>
              <div className="flex items-start gap-3">
                <Icon name="users" size={18} className="text-blue-600 mt-0.5 flex-shrink-0" />
                <div><p className="text-xs text-gray-500">Registered</p><p className="text-sm font-medium text-gray-900">{paidCount} players</p>{spots !== null && <p className="text-xs text-gray-500">{spots} spots left</p>}</div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <p className="text-sm font-medium text-gray-700 mb-2">Season Schedule</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SPRING_SCHEDULE.map((d, i) => (
                  <div key={i} className="text-xs text-gray-600 bg-white px-3 py-1.5 rounded border border-gray-200">Week {i + 1}: {d}</div>
                ))}
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6 text-sm text-amber-800">
              <strong>Divisions:</strong> Beginner, Intermediate, and Advanced. Each division plays on the same night. You'll select your division during registration. Refer to <a href="https://nhvpickleball.com" target="_blank" className="underline">nhvpickleball.com</a> for rating details.
            </div>

            <button
              onClick={() => onSelect(event)}
              className="w-full py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 shadow-sm transition text-lg"
            >
              Register for Spring League — {formatCurrency(event.price)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Shared form sub-components (defined outside RegistrationForm to prevent remount on every render) ───
const InputField = ({ label, field, type = "text", placeholder, required = true, hint, form, errors, update, children }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    {hint && <p className="text-xs text-gray-500 mb-1.5">{hint}</p>}
    {children || (
      <input
        type={type}
        value={form[field]}
        onChange={(ev) => update(field, type === "tel" ? formatPhone(ev.target.value) : ev.target.value)}
        placeholder={placeholder}
        className={`w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
          errors[field] ? "border-red-400 bg-red-50" : "border-gray-300"
        }`}
      />
    )}
    {errors[field] && <p className="mt-1 text-xs text-red-600">{errors[field]}</p>}
  </div>
);

const RadioGroup = ({ label, field, options, hint, required = true, form, errors, update }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    {hint && <p className="text-xs text-gray-500 mb-2">{hint}</p>}
    <div className="space-y-2">
      {options.map((opt) => (
        <label key={opt.value} className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition ${form[field] === opt.value ? "border-blue-400 bg-blue-50" : "border-gray-200 hover:bg-gray-50"}`}>
          <input type="radio" name={field} value={opt.value} checked={form[field] === opt.value} onChange={() => update(field, opt.value)} className="mt-0.5 w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500" />
          <div>
            <p className="text-sm font-medium text-gray-900">{opt.label}</p>
            {opt.desc && <p className="text-xs text-gray-500 mt-0.5">{opt.desc}</p>}
          </div>
        </label>
      ))}
    </div>
    {errors[field] && <p className="mt-1 text-xs text-red-600">{errors[field]}</p>}
  </div>
);

// ─── Registration Form (matches real NHPL Google Form) ──────────────
const RegistrationForm = ({ event, registrations, onSubmit, onBack }) => {
  const [form, setForm] = useState({
    firstName: "", lastName: "", email: "", confirmEmail: "", phone: "",
    division: "", canCommit: false, interestedInCaptain: "", willingToMonitor: "",
    teamPreference: "", liabilityAck: false, funAck: false,
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const update = (field, value) => {
    setForm((p) => ({ ...p, [field]: value }));
    if (errors[field]) setErrors((p) => ({ ...p, [field]: null }));
  };

  const validate = () => {
    const e = {};
    if (!form.firstName || form.firstName.trim().length < 2) e.firstName = "First name is required";
    if (!form.lastName || form.lastName.trim().length < 2) e.lastName = "Last name is required";
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Valid email is required";
    if (form.email && form.confirmEmail.toLowerCase() !== form.email.toLowerCase()) e.confirmEmail = "Email addresses do not match";
    const phoneDigits = form.phone.replace(/\D/g, "");
    if (phoneDigits.length !== 10) e.phone = "Valid 10-digit phone number required";
    if (!form.division) e.division = "Please select your division";
    if (!form.canCommit) e.canCommit = "You must confirm your commitment to attend the majority of league dates";
    if (!form.interestedInCaptain) e.interestedInCaptain = "Please select Yes or No";
    if (!form.willingToMonitor) e.willingToMonitor = "Please select Yes or No";
    if (!form.liabilityAck) e.liabilityAck = "You must acknowledge the liability waiver to register";
    if (!form.funAck) e.funAck = "Please acknowledge the league spirit agreement";
    const dup = registrations.find((r) => r.eventId === event.id && r.email.toLowerCase() === form.email.toLowerCase() && r.paymentStatus === "PAID");
    if (dup) e.email = "This email is already registered for this event";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    if (validate()) {
      setSubmitting(true);
      setTimeout(() => {
        onSubmit({ ...form, phone: formatPhone(form.phone) });
      }, 600);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <button onClick={onBack} className="flex items-center gap-1.5 text-gray-600 hover:text-gray-900 text-sm">
            <Icon name="chevronLeft" size={16} /> Back
          </button>
          <span className="text-sm font-medium text-gray-500">Step 1 of 2</span>
        </div>
      </nav>
      <div className="max-w-3xl mx-auto px-6 py-10">
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold text-blue-900">{event.name}</p>
              <p className="text-sm text-blue-700">{event.dayOfWeek} at {event.location}</p>
              <p className="text-sm text-blue-700">{formatDate(event.startDate)} – {formatDate(event.endDate)}</p>
            </div>
            <p className="text-2xl font-bold text-blue-900">{formatCurrency(event.price)}</p>
          </div>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-8 text-sm text-amber-800">
          <strong>Before you sign up:</strong> Your spot will not be officially held until payment is received. The ${event.price} registration fee covers new balls each week, pre/post league social costs, playoff prizes, etc.
        </div>

        <h2 className="text-2xl font-bold text-gray-900 mb-6">Player Registration</h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Info */}
          <div className="grid md:grid-cols-2 gap-4">
            <InputField label="First Name" field="firstName" placeholder="Jane" form={form} errors={errors} update={update} />
            <InputField label="Last Name" field="lastName" placeholder="Doe" form={form} errors={errors} update={update} />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <InputField label="Email Address" field="email" type="email" placeholder="jane@example.com" form={form} errors={errors} update={update} />
            <InputField label="Confirm Email" field="confirmEmail" type="email" placeholder="jane@example.com" form={form} errors={errors} update={update} />
          </div>
          <InputField label="Cell Phone Number" field="phone" type="tel" placeholder="(203) 555-1234" hint="Will ONLY be shared with your Team Captain to contact you about weekly line-ups." form={form} errors={errors} update={update} />

          {/* Division Selection */}
          <div className="border-t border-gray-200 pt-6">
            <RadioGroup
              label="Please confirm your division"
              field="division"
              hint="Refer to nhvpickleball.com for more rating details."
              options={[
                { value: "BEGINNER", label: "Beginner", desc: divisionDescription("BEGINNER") },
                { value: "INTERMEDIATE", label: "Intermediate", desc: divisionDescription("INTERMEDIATE") },
                { value: "ADVANCED", label: "Advanced (Over 3.5)", desc: divisionDescription("ADVANCED") },
              ]}
              form={form} errors={errors} update={update}
            />
          </div>

          {/* Commitment */}
          <div className="border-t border-gray-200 pt-6">
            <div>
              <div className={`flex items-start gap-3 p-4 rounded-lg border ${errors.canCommit ? "border-red-400 bg-red-50" : "border-gray-200"}`}>
                <input type="checkbox" id="canCommit" checked={form.canCommit} onChange={(ev) => update("canCommit", ev.target.checked)} className="mt-0.5 w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500" />
                <label htmlFor="canCommit" className="text-sm text-gray-700">
                  <strong>I can commit to attending the majority of league dates</strong> and will do my best to miss no more than 2 nights. <span className="text-red-500">*</span>
                  <p className="text-xs text-gray-500 mt-1">If you can't commit, consider reaching out to nhvpickleball@gmail.com to be added to the substitute list instead.</p>
                </label>
              </div>
              {errors.canCommit && <p className="mt-1 text-xs text-red-600">{errors.canCommit}</p>}
            </div>
          </div>

          {/* Captain Interest */}
          <RadioGroup
            label="Are you interested in being a team captain?"
            field="interestedInCaptain"
            hint="Captains will decide the line-up each week and will submit team scores."
            options={[
              { value: "yes", label: "Yes" },
              { value: "no", label: "No" },
            ]}
            form={form} errors={errors} update={update}
          />

          {/* Beginner Court Monitor */}
          <RadioGroup
            label="Are you willing to help monitor a beginner court for the first couple of weeks?"
            field="willingToMonitor"
            hint="We will have 1 person assigned per beginner court to help explain rules and guide play."
            options={[
              { value: "yes", label: "Yes" },
              { value: "no", label: "No" },
            ]}
            form={form} errors={errors} update={update}
          />

          {/* Team Preference */}
          <InputField
            label="Team Preference"
            field="teamPreference"
            placeholder="Enter one player's name (optional)"
            required={false}
            hint="You can list up to ONE other player you wish to be on the same team with. If BOTH players mutually select each other, we will do our best to accommodate. You will play with different partners most weeks."
            form={form} errors={errors} update={update}
          />

          {/* Acknowledgments */}
          <div className="border-t border-gray-200 pt-6 space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Acknowledgments</h3>
            <div>
              <div className={`flex items-start gap-3 p-4 rounded-lg border ${errors.funAck ? "border-red-400 bg-red-50" : "border-gray-200"}`}>
                <input type="checkbox" id="funAck" checked={form.funAck} onChange={(ev) => update("funAck", ev.target.checked)} className="mt-0.5 w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500" />
                <label htmlFor="funAck" className="text-sm text-gray-700">
                  I understand the point of this league is to have fun, to meet new people, and to improve my pickleball game. This is NOT the olympics. :) <span className="text-red-500">*</span>
                </label>
              </div>
              {errors.funAck && <p className="mt-1 text-xs text-red-600">{errors.funAck}</p>}
            </div>
            <div>
              <div className={`flex items-start gap-3 p-4 rounded-lg border ${errors.liabilityAck ? "border-red-400 bg-red-50" : "border-gray-200"}`}>
                <input type="checkbox" id="liabilityAck" checked={form.liabilityAck} onChange={(ev) => update("liabilityAck", ev.target.checked)} className="mt-0.5 w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500" />
                <label htmlFor="liabilityAck" className="text-sm text-gray-700">
                  I understand that the League Coordinator and New Haven Youth and Recreation Department are NOT liable for any injuries sustained while playing in this league. <span className="text-red-500">*</span>
                </label>
              </div>
              {errors.liabilityAck && <p className="mt-1 text-xs text-red-600">{errors.liabilityAck}</p>}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-wait transition flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                Processing...
              </>
            ) : "Continue to Payment →"}
          </button>
        </form>
      </div>
    </div>
  );
};

// ─── Payment Step ───────────────────────────────────────────────────
const PaymentStep = ({ event, formData, onPay, onBack }) => {
  const [processing, setProcessing] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState(null);

  const handlePay = (method) => {
    setSelectedMethod(method);
    setProcessing(true);
    setTimeout(() => onPay(method), 1800);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <button onClick={onBack} className="flex items-center gap-1.5 text-gray-600 hover:text-gray-900 text-sm">
            <Icon name="chevronLeft" size={16} /> Back
          </button>
          <span className="text-sm font-medium text-gray-500">Step 2 of 2</span>
        </div>
      </nav>
      <div className="max-w-2xl mx-auto px-6 py-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Complete Payment</h2>

        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-3">Order Summary</h3>
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="font-semibold text-gray-900">{event.name}</p>
              <p className="text-sm text-gray-500">{formData.firstName} {formData.lastName}</p>
            </div>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(event.price)}</p>
          </div>
          <div className="text-sm text-gray-500 mt-2 space-y-0.5">
            <p>{event.dayOfWeek} at {event.location}</p>
            <p>{formatDate(event.startDate)} – {formatDate(event.endDate)} · {divisionLabel(formData.division)} Division</p>
          </div>
          <div className="mt-3 text-xs text-gray-400">
            Covers: balls, pre/post league socials, playoff prizes
          </div>
        </div>

        {processing && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-8 text-center mb-6">
            <svg className="animate-spin h-10 w-10 text-blue-600 mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
            <p className="text-blue-800 font-semibold">Processing your payment...</p>
            <p className="text-blue-600 text-sm mt-1">This is a prototype simulation — no real charge is being made.</p>
          </div>
        )}

        {!processing && (
          <div className="space-y-3">
            <button onClick={() => handlePay("STRIPE_CARD")} className="w-full bg-gray-900 text-white py-4 rounded-xl font-semibold text-sm hover:bg-gray-800 transition flex items-center justify-center gap-3">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><rect x="1" y="4" width="22" height="16" rx="3" stroke="white" strokeWidth="2" /><path d="M1 10h22" stroke="white" strokeWidth="2" /></svg>
              Pay with Card
              <span className="text-gray-400 font-normal ml-1">(Stripe)</span>
            </button>
            <button onClick={() => handlePay("STRIPE_APPLE_PAY")} className="w-full bg-black text-white py-4 rounded-xl font-semibold text-sm hover:bg-gray-900 transition flex items-center justify-center gap-2">
              <svg width="18" height="22" viewBox="0 0 18 22" fill="white"><path d="M14.94 5.64c-.82.98-2.17 1.73-3.46 1.62-.16-1.3.47-2.68 1.21-3.54.82-.96 2.24-1.66 3.4-1.72.14 1.36-.39 2.7-1.15 3.64zM14.93 7.39c-1.91-.11-3.53 1.08-4.44 1.08-.92 0-2.32-1.03-3.82-1-1.97.03-3.78 1.14-4.79 2.91-2.05 3.54-.53 8.78 1.46 11.66.97 1.42 2.14 3 3.67 2.94 1.46-.06 2.02-.95 3.79-.95 1.76 0 2.27.95 3.82.92 1.59-.03 2.59-1.44 3.56-2.87 1.12-1.63 1.58-3.22 1.6-3.3-.03-.02-3.07-1.18-3.1-4.68-.03-2.93 2.39-4.34 2.5-4.42-1.37-2.01-3.5-2.24-4.25-2.29z" /></svg>
               Pay
            </button>
            <button onClick={() => handlePay("PAYPAL")} className="w-full bg-yellow-400 text-gray-900 py-4 rounded-xl font-semibold text-sm hover:bg-yellow-300 transition flex items-center justify-center gap-2">
              <svg width="20" height="24" viewBox="0 0 24 32" fill="none"><path d="M20.3 7.4c.5-3.1-0-5.3-1.8-7.2C16.7-1.7 13.3-1 10.5-1H3.7c-.7 0-1.2.5-1.3 1.1L0 19.1c-.1.5.3.9.8.9h5.5l1.4-8.5-.1.3c.1-.7.7-1.1 1.3-1.1h2.8c5.3 0 9.5-2.2 10.7-8.4v.1z" fill="#003087" /><path d="M20.3 7.4c-.4 2.6-1.6 4.6-3.6 6-2 1.3-4.5 2-7.3 2H7.5l-1.7 11h-3c-.5 0-.8-.4-.7-.9l.5-3.4L4.2 12 5.6 3.5l14.7 3.9z" fill="#009cde" /></svg>
              Pay with PayPal
            </button>
            <p className="text-xs text-center text-gray-400 mt-4">
              Prototype mode — payments are simulated. No real charges will be made.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Confirmation Page ──────────────────────────────────────────────
const ConfirmationPage = ({ registration, event, onNavigate }) => (
  <div className="min-h-screen bg-gray-50">
    <nav className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="max-w-2xl mx-auto">
        <button onClick={() => onNavigate("landing")} className="flex items-center gap-2 text-blue-600 hover:text-blue-700">
          <Icon name="trophy" size={24} />
          <span className="font-bold text-lg">NHVPL</span>
        </button>
      </div>
    </nav>
    <div className="max-w-2xl mx-auto px-6 py-12">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Icon name="check" size={32} className="text-green-600" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">You're Registered!</h1>
        <p className="text-gray-600">Confirmation for the <strong>{divisionLabel(registration.division)} Division</strong></p>
        <p className="text-gray-500 text-sm mt-1">A confirmation email will be sent to <strong>{registration.email}</strong></p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
        <div className="p-6">
          <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-4">Registration Details</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div><span className="text-gray-500">Name</span><p className="font-medium text-gray-900">{registration.firstName} {registration.lastName}</p></div>
            <div><span className="text-gray-500">Division</span><p className="font-medium text-gray-900">{divisionLabel(registration.division)}</p></div>
            <div><span className="text-gray-500">Captain Interest</span><p className="font-medium text-gray-900">{registration.interestedInCaptain === "yes" ? "Yes" : "No"}</p></div>
            <div><span className="text-gray-500">Court Monitor</span><p className="font-medium text-gray-900">{registration.willingToMonitor === "yes" ? "Yes" : "No"}</p></div>
            {registration.teamPreference && (
              <div className="col-span-2"><span className="text-gray-500">Team Preference</span><p className="font-medium text-gray-900">{registration.teamPreference}</p></div>
            )}
          </div>
        </div>
        <div className="p-6">
          <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-4">Payment Confirmation</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div><span className="text-gray-500">Amount Paid</span><p className="font-semibold text-green-700">{formatCurrency(registration.amountPaid)}</p></div>
            <div><span className="text-gray-500">Payment Method</span><p className="font-medium text-gray-900">{paymentMethodLabel(registration.paymentMethod)}</p></div>
            <div><span className="text-gray-500">Registration ID</span><p className="font-mono text-gray-700 text-xs">{registration.id}</p></div>
            <div><span className="text-gray-500">Date</span><p className="font-medium text-gray-900">{formatDateTime(registration.paidAt)}</p></div>
          </div>
        </div>
        <div className="p-6">
          <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-4">Event Details</h3>
          <div className="text-sm space-y-1.5">
            <p className="text-gray-900 font-medium">{event.name} — {divisionLabel(registration.division)} Division</p>
            <p className="text-gray-600">{event.dayOfWeek} · {formatDate(event.startDate)} – {formatDate(event.endDate)}</p>
            <p className="text-gray-600">{event.location} · 181 Mitchell Dr, New Haven, CT</p>
          </div>
          <div className="mt-4 bg-blue-50 rounded-lg p-3 text-xs text-blue-800">
            Team assignments will be sent approximately 2 weeks before the season begins. Questions? Email <strong>{LEAGUE_INFO.email}</strong>
          </div>
        </div>
      </div>

      <div className="mt-6 flex gap-3">
        <button onClick={() => onNavigate("register")} className="flex-1 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 text-sm">
          Register Another Player
        </button>
        <button onClick={() => onNavigate("landing")} className="flex-1 py-2.5 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 text-sm">
          Return Home
        </button>
      </div>
    </div>
  </div>
);

// ─── Admin Login ────────────────────────────────────────────────────
const AdminLogin = ({ onLogin, onNavigate }) => {
  const [email, setEmail] = useState("admin@nhvpl.com");
  const [password, setPassword] = useState("admin123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (ev) => {
    ev.preventDefault();
    setLoading(true);
    setError("");
    setTimeout(() => {
      if (email === "admin@nhvpl.com" && password === "admin123") {
        onLogin({ email, name: "Chloe Shevlin" });
      } else {
        setError("Invalid email or password");
        setLoading(false);
      }
    }, 500);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-6">
      <div className="max-w-sm w-full">
        <div className="text-center mb-8">
          <button onClick={() => onNavigate("landing")} className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6">
            <Icon name="trophy" size={28} />
            <span className="font-bold text-xl">NHVPL</span>
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Admin Login</h1>
          <p className="text-sm text-gray-500 mt-1">League administration panel</p>
        </div>
        <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
          {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-2 rounded-lg">{error}</div>}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <button type="submit" disabled={loading} className="w-full py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm flex items-center justify-center gap-2">
            <Icon name="lock" size={16} />
            {loading ? "Signing in..." : "Sign In"}
          </button>
          <p className="text-xs text-gray-400 text-center mt-2">Prototype credentials: admin@nhvpl.com / admin123</p>
        </form>
      </div>
    </div>
  );
};

// ─── Admin Dashboard ────────────────────────────────────────────────
const AdminDashboard = ({ events, registrations, admin, onNavigate, onLogout, onUpdateEvents, onUpdateRegistrations }) => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [toast, setToast] = useState(null);

  const paidRegs = registrations.filter((r) => r.paymentStatus === "PAID");
  const totalRevenue = paidRegs.reduce((s, r) => s + (r.amountPaid || 0), 0);
  const regsToday = paidRegs.filter((r) => r.paidAt && new Date(r.paidAt).toDateString() === new Date().toDateString()).length;

  const divisionData = ["BEGINNER", "INTERMEDIATE", "ADVANCED"].map((d) => ({
    name: divisionLabel(d),
    count: paidRegs.filter((r) => r.division === d).length,
    revenue: paidRegs.filter((r) => r.division === d).reduce((s, r) => s + (r.amountPaid || 0), 0),
  }));

  const COLORS = ["#3B82F6", "#10B981", "#F59E0B"];

  const showToast = (message, type = "success") => setToast({ message, type });

  // ─── Sidebar ─────────
  const Sidebar = () => (
    <div className="w-64 bg-gray-900 text-white min-h-screen flex flex-col">
      <div className="p-6 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <Icon name="trophy" size={24} className="text-blue-400" />
          <span className="font-bold text-lg">NHVPL Admin</span>
        </div>
        <p className="text-xs text-gray-400 mt-1">Spring League 2026</p>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {[
          { id: "dashboard", icon: "chart", label: "Dashboard" },
          { id: "events", icon: "calendar", label: "Event Settings" },
          { id: "registrants", icon: "users", label: "Registrants" },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
              activeTab === item.id ? "bg-blue-600 text-white" : "text-gray-400 hover:bg-gray-800 hover:text-white"
            }`}
          >
            <Icon name={item.icon} size={18} />
            {item.label}
          </button>
        ))}
      </nav>
      <div className="p-4 border-t border-gray-800">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-xs font-bold">{admin.name[0]}</div>
          <div><p className="text-sm font-medium">{admin.name}</p><p className="text-xs text-gray-400">{admin.email}</p></div>
        </div>
        <button onClick={onLogout} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-400 hover:bg-gray-800 hover:text-white transition">
          <Icon name="logout" size={16} /> Sign Out
        </button>
        <button onClick={() => onNavigate("landing")} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-400 hover:bg-gray-800 hover:text-white transition mt-1">
          <Icon name="home" size={16} /> View Site
        </button>
      </div>
    </div>
  );

  // ─── Stats Overview ─────
  const StatsOverview = () => (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Dashboard — Spring League 2026</h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Paid Registrations", value: paidRegs.length, icon: "users", sub: `of ${events[0]?.maxCapacity || "∞"} capacity` },
          { label: "Total Revenue", value: formatCurrency(totalRevenue), icon: "dollar", sub: `@ $30/player` },
          { label: "Pending Payment", value: registrations.filter(r => r.paymentStatus === "PENDING").length, icon: "clock", sub: "awaiting payment" },
          { label: "Registered Today", value: regsToday, icon: "chart", sub: new Date().toLocaleDateString() },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-gray-500">{stat.label}</span>
              <Icon name={stat.icon} size={18} className="text-gray-400" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-xs text-gray-400 mt-1">{stat.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Registrations by Division</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={divisionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {divisionData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Division Breakdown</h3>
          <div className="flex items-center justify-center h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={divisionData} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, count }) => `${name}: ${count}`} labelLine={true}>
                  {divisionData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Captain Volunteers</h3>
          <div className="space-y-2">
            {paidRegs.filter(r => r.interestedInCaptain === true || r.interestedInCaptain === "yes").map(r => (
              <div key={r.id} className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg">
                <span className="text-sm font-medium text-gray-900">{r.firstName} {r.lastName}</span>
                <Badge variant="info">{divisionLabel(r.division)}</Badge>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Team Preferences</h3>
          <div className="space-y-2">
            {paidRegs.filter(r => r.teamPreference).map(r => (
              <div key={r.id} className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg text-sm">
                <span className="font-medium text-gray-900">{r.firstName} {r.lastName}</span>
                <span className="text-gray-600">→ {r.teamPreference}</span>
              </div>
            ))}
            {paidRegs.filter(r => r.teamPreference).length === 0 && <p className="text-sm text-gray-400">No team preferences submitted.</p>}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200">
        <div className="p-5 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">Recent Registrations</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-left">
                <th className="px-5 py-3 font-medium text-gray-500">Name</th>
                <th className="px-5 py-3 font-medium text-gray-500">Division</th>
                <th className="px-5 py-3 font-medium text-gray-500">Captain</th>
                <th className="px-5 py-3 font-medium text-gray-500">Status</th>
                <th className="px-5 py-3 font-medium text-gray-500">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {registrations.slice(-10).reverse().map((r) => (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3 font-medium text-gray-900">{r.firstName} {r.lastName}</td>
                  <td className="px-5 py-3 text-gray-600">{divisionLabel(r.division)}</td>
                  <td className="px-5 py-3">{(r.interestedInCaptain === true || r.interestedInCaptain === "yes") ? <Badge variant="info">Yes</Badge> : <span className="text-gray-400">No</span>}</td>
                  <td className="px-5 py-3"><StatusBadge status={r.paymentStatus} /></td>
                  <td className="px-5 py-3 text-gray-500">{formatDate(r.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // ─── Event Management ─────
  const EventManagement = () => {
    const [editEvent, setEditEvent] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null);

    const openEdit = (e) => { setEditEvent({ ...e, price: String(e.price), maxCapacity: e.maxCapacity ? String(e.maxCapacity) : "" }); setShowModal(true); };

    const saveEvent = () => {
      const evt = { ...editEvent, price: parseFloat(editEvent.price) || 0, maxCapacity: editEvent.maxCapacity ? parseInt(editEvent.maxCapacity) : null };
      onUpdateEvents(events.map((e) => (e.id === evt.id ? { ...e, ...evt } : e)));
      showToast("Event updated successfully");
      setShowModal(false);
    };

    const toggleActive = (event) => {
      const next = !event.isActive;
      onUpdateEvents(events.map((e) => (e.id === event.id ? { ...e, isActive: next } : e)));
      showToast(`Event ${next ? "activated" : "deactivated"}`);
    };

    const confirmDelete = () => {
      if (!deleteTarget) return;
      onUpdateEvents(events.filter((e) => e.id !== deleteTarget.id));
      onUpdateRegistrations(registrations.filter((r) => r.eventId !== deleteTarget.id));
      showToast(`Event "${deleteTarget.name}" deleted`);
      setDeleteTarget(null);
    };

    return (
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Event Settings</h2>

        {events.map((e) => {
          const eventRegs = registrations.filter((r) => r.eventId === e.id);
          const eventPaidRegs = eventRegs.filter((r) => r.paymentStatus === "PAID");
          return (
          <div key={e.id} className="bg-white rounded-xl border border-gray-200 p-6 mb-4">
            <div className="flex items-start justify-between mb-4 gap-4 flex-wrap">
              <div>
                <h3 className="text-xl font-bold text-gray-900">{e.name}</h3>
                <p className="text-sm text-gray-500 mt-1">{e.description}</p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <button onClick={() => openEdit(e)} className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">
                  <Icon name="edit" size={16} /> Edit
                </button>
                <button
                  onClick={() => toggleActive(e)}
                  className={`flex items-center gap-2 px-4 py-2 border rounded-lg text-sm font-medium ${e.isActive ? "border-yellow-300 text-yellow-700 hover:bg-yellow-50" : "border-green-300 text-green-700 hover:bg-green-50"}`}
                >
                  <Icon name="power" size={16} /> {e.isActive ? "Deactivate" : "Activate"}
                </button>
                <button
                  onClick={() => setDeleteTarget(e)}
                  className="flex items-center gap-2 px-4 py-2 border border-red-300 text-red-700 rounded-lg text-sm font-medium hover:bg-red-50"
                >
                  <Icon name="trash" size={16} /> Delete
                </button>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
              <div><span className="text-gray-500">Location</span><p className="font-medium text-gray-900">{e.location}</p></div>
              <div><span className="text-gray-500">Schedule</span><p className="font-medium text-gray-900">{e.dayOfWeek}</p></div>
              <div><span className="text-gray-500">Dates</span><p className="font-medium text-gray-900">{formatDate(e.startDate)} – {formatDate(e.endDate)}</p></div>
              <div><span className="text-gray-500">Registration Window</span><p className="font-medium text-gray-900">{formatDate(e.registrationOpen)} – {formatDate(e.registrationClose)}</p></div>
              <div><span className="text-gray-500">Price</span><p className="font-medium text-gray-900">{formatCurrency(e.price)}</p></div>
              <div><span className="text-gray-500">Max Capacity</span><p className="font-medium text-gray-900">{e.maxCapacity || "Unlimited"}</p></div>
              <div><span className="text-gray-500">Status</span><p><Badge variant={e.isActive ? "success" : "default"}>{e.isActive ? "Active" : "Inactive"}</Badge></p></div>
              <div><span className="text-gray-500">Paid Registrations</span><p className="font-medium text-gray-900">{eventPaidRegs.length}</p></div>
            </div>
          </div>
          );
        })}

        {deleteTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setDeleteTarget(null)}>
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md m-4 p-6" onClick={(ev) => ev.stopPropagation()}>
              <div className="flex items-start gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-red-600 flex-shrink-0">
                  <Icon name="alert" size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Delete event?</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    This will permanently delete <strong>{deleteTarget.name}</strong>
                    {registrations.filter((r) => r.eventId === deleteTarget.id).length > 0 && (
                      <> and all {registrations.filter((r) => r.eventId === deleteTarget.id).length} associated registration{registrations.filter((r) => r.eventId === deleteTarget.id).length === 1 ? "" : "s"}</>
                    )}. This action cannot be undone.
                  </p>
                  {registrations.filter((r) => r.eventId === deleteTarget.id && r.paymentStatus === "PAID").length > 0 && (
                    <p className="text-sm text-red-700 mt-2 font-medium">
                      Warning: {registrations.filter((r) => r.eventId === deleteTarget.id && r.paymentStatus === "PAID").length} paid registration(s) will also be deleted. Consider deactivating the event instead.
                    </p>
                  )}
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={() => setDeleteTarget(null)} className="flex-1 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</button>
                <button onClick={confirmDelete} className="flex-1 py-2.5 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700">Delete Event</button>
              </div>
            </div>
          </div>
        )}

        {showModal && editEvent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowModal(false)}>
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto m-4 p-6" onClick={(ev) => ev.stopPropagation()}>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-gray-900">Edit Event</h3>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600"><Icon name="x" size={20} /></button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Event Name</label>
                  <input type="text" value={editEvent.name} onChange={(ev) => setEditEvent((p) => ({ ...p, name: ev.target.value }))} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <input type="text" value={editEvent.description || ""} onChange={(ev) => setEditEvent((p) => ({ ...p, description: ev.target.value }))} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                  <input type="text" value={editEvent.location || ""} onChange={(ev) => setEditEvent((p) => ({ ...p, location: ev.target.value }))} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label><input type="date" value={editEvent.startDate} onChange={(ev) => setEditEvent((p) => ({ ...p, startDate: ev.target.value }))} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" /></div>
                  <div><label className="block text-sm font-medium text-gray-700 mb-1">End Date</label><input type="date" value={editEvent.endDate} onChange={(ev) => setEditEvent((p) => ({ ...p, endDate: ev.target.value }))} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" /></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="block text-sm font-medium text-gray-700 mb-1">Registration Opens</label><input type="date" value={editEvent.registrationOpen} onChange={(ev) => setEditEvent((p) => ({ ...p, registrationOpen: ev.target.value }))} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" /></div>
                  <div><label className="block text-sm font-medium text-gray-700 mb-1">Registration Closes</label><input type="date" value={editEvent.registrationClose} onChange={(ev) => setEditEvent((p) => ({ ...p, registrationClose: ev.target.value }))} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" /></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="block text-sm font-medium text-gray-700 mb-1">Price ($)</label><input type="number" step="0.01" value={editEvent.price} onChange={(ev) => setEditEvent((p) => ({ ...p, price: ev.target.value }))} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" /></div>
                  <div><label className="block text-sm font-medium text-gray-700 mb-1">Max Capacity</label><input type="number" value={editEvent.maxCapacity} onChange={(ev) => setEditEvent((p) => ({ ...p, maxCapacity: ev.target.value }))} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" /></div>
                </div>
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="isActiveModal" checked={editEvent.isActive} onChange={(ev) => setEditEvent((p) => ({ ...p, isActive: ev.target.checked }))} className="w-4 h-4 text-blue-600 rounded border-gray-300" />
                  <label htmlFor="isActiveModal" className="text-sm text-gray-700">Active (registration open to players)</label>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</button>
                <button onClick={saveEvent} className="flex-1 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">Save Changes</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  // ─── Registrant Management ─────
  const RegistrantManagement = () => {
    const [search, setSearch] = useState("");
    const [filterDivision, setFilterDivision] = useState("");
    const [filterStatus, setFilterStatus] = useState("");
    const [filterCaptain, setFilterCaptain] = useState("");
    const [sortBy, setSortBy] = useState("createdAt");
    const [sortDir, setSortDir] = useState("desc");
    const [page, setPage] = useState(1);
    const [selectedReg, setSelectedReg] = useState(null);
    const [showFilters, setShowFilters] = useState(false);
    const perPage = 10;

    const filtered = useMemo(() => {
      let result = [...registrations];
      if (search) {
        const q = search.toLowerCase();
        result = result.filter((r) => `${r.firstName} ${r.lastName}`.toLowerCase().includes(q) || r.email.toLowerCase().includes(q));
      }
      if (filterDivision) result = result.filter((r) => r.division === filterDivision);
      if (filterStatus) result = result.filter((r) => r.paymentStatus === filterStatus);
      if (filterCaptain === "yes") result = result.filter((r) => r.interestedInCaptain === true || r.interestedInCaptain === "yes");
      if (filterCaptain === "no") result = result.filter((r) => r.interestedInCaptain === false || r.interestedInCaptain === "no");
      result.sort((a, b) => {
        let va = a[sortBy], vb = b[sortBy];
        if (typeof va === "string") va = va.toLowerCase();
        if (typeof vb === "string") vb = vb.toLowerCase();
        if (va < vb) return sortDir === "asc" ? -1 : 1;
        if (va > vb) return sortDir === "asc" ? 1 : -1;
        return 0;
      });
      return result;
    }, [registrations, search, filterDivision, filterStatus, filterCaptain, sortBy, sortDir]);

    const totalPages = Math.ceil(filtered.length / perPage);
    const paginated = filtered.slice((page - 1) * perPage, page * perPage);

    const exportCSV = () => {
      const paidRegs = filtered.filter((r) => r.paymentStatus === "PAID");
      const headers = ["Registration ID","First Name","Last Name","Email","Phone","Division","Captain Interest","Court Monitor","Team Preference","Can Commit","Payment Status","Payment Method","Amount Paid","Paid At","Registered At"];
      const rows = paidRegs.map((r) => {
        return [r.id, r.firstName, r.lastName, r.email, r.phone, divisionLabel(r.division), (r.interestedInCaptain === true || r.interestedInCaptain === "yes") ? "Yes" : "No", (r.willingToMonitor === true || r.willingToMonitor === "yes") ? "Yes" : "No", r.teamPreference || "", r.canCommit ? "Yes" : "No", r.paymentStatus, paymentMethodLabel(r.paymentMethod), r.amountPaid ? `$${r.amountPaid}` : "N/A", r.paidAt || "N/A", r.createdAt];
      });
      const csv = [headers, ...rows].map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = `nhvpl-spring2026-registrations-${new Date().toISOString().split("T")[0]}.csv`;
      a.click(); URL.revokeObjectURL(url);
      showToast("CSV exported successfully");
    };

    const toggleSort = (col) => {
      if (sortBy === col) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
      else { setSortBy(col); setSortDir("asc"); }
    };

    const SortHeader = ({ col, children }) => (
      <th className="px-4 py-3 font-medium text-gray-500 cursor-pointer hover:text-gray-700 select-none" onClick={() => toggleSort(col)}>
        <span className="flex items-center gap-1">{children} {sortBy === col && (sortDir === "asc" ? "↑" : "↓")}</span>
      </th>
    );

    return (
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Registrants</h2>
          <button onClick={exportCSV} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700">
            <Icon name="download" size={16} /> Export CSV
          </button>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 mb-4">
          <div className="p-4 flex flex-wrap gap-3 items-center">
            <div className="relative flex-1 min-w-[200px]">
              <Icon name="search" size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search by name or email..." className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <button onClick={() => setShowFilters(!showFilters)} className={`flex items-center gap-2 px-3 py-2 border rounded-lg text-sm ${showFilters ? "bg-blue-50 border-blue-300 text-blue-700" : "border-gray-300 text-gray-600 hover:bg-gray-50"}`}>
              <Icon name="filter" size={16} /> Filters
            </button>
          </div>
          {showFilters && (
            <div className="px-4 pb-4 flex flex-wrap gap-3 border-t border-gray-100 pt-3">
              <select value={filterDivision} onChange={(e) => { setFilterDivision(e.target.value); setPage(1); }} className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
                <option value="">All Divisions</option>
                {["BEGINNER", "INTERMEDIATE", "ADVANCED"].map((s) => <option key={s} value={s}>{divisionLabel(s)}</option>)}
              </select>
              <select value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }} className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
                <option value="">All Statuses</option>
                {["PAID", "PENDING", "FAILED"].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <select value={filterCaptain} onChange={(e) => { setFilterCaptain(e.target.value); setPage(1); }} className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
                <option value="">Captain: All</option>
                <option value="yes">Captain: Yes</option>
                <option value="no">Captain: No</option>
              </select>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left">
                  <SortHeader col="firstName">Name</SortHeader>
                  <SortHeader col="email">Email</SortHeader>
                  <SortHeader col="division">Division</SortHeader>
                  <th className="px-4 py-3 font-medium text-gray-500">Captain</th>
                  <th className="px-4 py-3 font-medium text-gray-500">Monitor</th>
                  <SortHeader col="paymentStatus">Status</SortHeader>
                  <th className="px-4 py-3 font-medium text-gray-500">Amount</th>
                  <SortHeader col="createdAt">Date</SortHeader>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {paginated.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => setSelectedReg(r)}>
                    <td className="px-4 py-3 font-medium text-gray-900">{r.firstName} {r.lastName}</td>
                    <td className="px-4 py-3 text-gray-600">{r.email}</td>
                    <td className="px-4 py-3 text-gray-600">{divisionLabel(r.division)}</td>
                    <td className="px-4 py-3">{(r.interestedInCaptain === true || r.interestedInCaptain === "yes") ? <Badge variant="info">Yes</Badge> : <span className="text-gray-400">No</span>}</td>
                    <td className="px-4 py-3">{(r.willingToMonitor === true || r.willingToMonitor === "yes") ? <Badge variant="success">Yes</Badge> : <span className="text-gray-400">No</span>}</td>
                    <td className="px-4 py-3"><StatusBadge status={r.paymentStatus} /></td>
                    <td className="px-4 py-3 text-gray-900">{r.amountPaid ? formatCurrency(r.amountPaid) : "—"}</td>
                    <td className="px-4 py-3 text-gray-500">{formatDate(r.createdAt)}</td>
                    <td className="px-4 py-3"><Icon name="eye" size={16} className="text-gray-400" /></td>
                  </tr>
                ))}
                {paginated.length === 0 && (
                  <tr><td colSpan={9} className="px-5 py-12 text-center text-gray-400">No registrations found matching your filters.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100">
              <p className="text-sm text-gray-500">Showing {(page - 1) * perPage + 1}–{Math.min(page * perPage, filtered.length)} of {filtered.length}</p>
              <div className="flex gap-1">
                <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-1 border rounded text-sm disabled:opacity-50">Prev</button>
                {Array.from({ length: totalPages }, (_, i) => (
                  <button key={i} onClick={() => setPage(i + 1)} className={`px-3 py-1 border rounded text-sm ${page === i + 1 ? "bg-blue-600 text-white border-blue-600" : ""}`}>{i + 1}</button>
                ))}
                <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-3 py-1 border rounded text-sm disabled:opacity-50">Next</button>
              </div>
            </div>
          )}
        </div>

        {/* Detail Modal */}
        {selectedReg && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setSelectedReg(null)}>
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md m-4 p-6" onClick={(ev) => ev.stopPropagation()}>
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-bold text-gray-900">Registrant Details</h3>
                <button onClick={() => setSelectedReg(null)} className="text-gray-400 hover:text-gray-600"><Icon name="x" size={20} /></button>
              </div>
              <div className="space-y-3 text-sm">
                {[
                  ["Name", `${selectedReg.firstName} ${selectedReg.lastName}`],
                  ["Email", selectedReg.email],
                  ["Phone", selectedReg.phone],
                  ["Division", divisionLabel(selectedReg.division)],
                  ["Captain Interest", (selectedReg.interestedInCaptain === true || selectedReg.interestedInCaptain === "yes") ? "Yes" : "No"],
                  ["Court Monitor", (selectedReg.willingToMonitor === true || selectedReg.willingToMonitor === "yes") ? "Yes" : "No"],
                  ["Can Commit", selectedReg.canCommit ? "Yes" : "No"],
                  ["Team Preference", selectedReg.teamPreference || "None"],
                  ["Payment Status", selectedReg.paymentStatus],
                  ["Payment Method", paymentMethodLabel(selectedReg.paymentMethod)],
                  ["Amount Paid", selectedReg.amountPaid ? formatCurrency(selectedReg.amountPaid) : "N/A"],
                  ["Paid At", formatDateTime(selectedReg.paidAt)],
                  ["Registered At", formatDateTime(selectedReg.createdAt)],
                  ["Registration ID", selectedReg.id],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between">
                    <span className="text-gray-500">{label}</span>
                    <span className="font-medium text-gray-900 text-right">{value}</span>
                  </div>
                ))}
              </div>
              <button onClick={() => setSelectedReg(null)} className="w-full mt-6 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">Close</button>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 p-8 overflow-auto">
        {activeTab === "dashboard" && <StatsOverview />}
        {activeTab === "events" && <EventManagement />}
        {activeTab === "registrants" && <RegistrantManagement />}
      </div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

// ─── Main App ───────────────────────────────────────────────────────
export default function NHVPLPortal() {
  const [page, setPage] = useState("landing");
  const [events, setEvents] = useState(INITIAL_EVENTS);
  const [registrations, setRegistrations] = useState(SAMPLE_REGISTRATIONS);
  const [admin, setAdmin] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [formData, setFormData] = useState(null);
  const [lastRegistration, setLastRegistration] = useState(null);
  const [toast, setToast] = useState(null);

  const navigate = (p) => setPage(p);

  const handleEventSelect = (event) => {
    setSelectedEvent(event);
    setPage("register-form");
  };

  const handleFormSubmit = (data) => {
    setFormData(data);
    setPage("payment");
  };

  const handlePayment = (method) => {
    const reg = {
      id: generateId(),
      eventId: selectedEvent.id,
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      phone: formData.phone,
      division: formData.division,
      interestedInCaptain: formData.interestedInCaptain,
      willingToMonitor: formData.willingToMonitor,
      canCommit: formData.canCommit,
      teamPreference: formData.teamPreference,
      paymentStatus: "PAID",
      paymentMethod: method,
      amountPaid: selectedEvent.price,
      paidAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };
    setRegistrations((prev) => [...prev, reg]);
    setLastRegistration(reg);
    setPage("confirmation");
  };

  const handleLogin = (adminUser) => {
    setAdmin(adminUser);
    setPage("admin-dashboard");
  };

  const handleLogout = () => {
    setAdmin(null);
    setPage("landing");
  };

  return (
    <div style={{ fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        @keyframes slide-up { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        .animate-slide-up { animation: slide-up 0.3s ease-out; }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        input[type="date"]::-webkit-calendar-picker-indicator { cursor: pointer; }
        :focus-visible { outline: 2px solid #2563EB; outline-offset: 2px; }
      `}</style>

      {page === "landing" && <LandingPage onNavigate={navigate} events={events} registrations={registrations} />}
      {page === "register" && <EventSelection events={events} registrations={registrations} onSelect={handleEventSelect} onNavigate={navigate} />}
      {page === "register-form" && selectedEvent && <RegistrationForm event={selectedEvent} registrations={registrations} onSubmit={handleFormSubmit} onBack={() => navigate("register")} />}
      {page === "payment" && selectedEvent && formData && <PaymentStep event={selectedEvent} formData={formData} onPay={handlePayment} onBack={() => navigate("register-form")} />}
      {page === "confirmation" && lastRegistration && selectedEvent && <ConfirmationPage registration={lastRegistration} event={selectedEvent} onNavigate={navigate} />}
      {page === "admin-login" && <AdminLogin onLogin={handleLogin} onNavigate={navigate} />}
      {page === "admin-dashboard" && admin && (
        <AdminDashboard events={events} registrations={registrations} admin={admin} onNavigate={navigate} onLogout={handleLogout} onUpdateEvents={setEvents} onUpdateRegistrations={setRegistrations} />
      )}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
