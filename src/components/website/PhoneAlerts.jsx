import { FaWhatsapp } from "react-icons/fa";
import { FiChevronDown } from "react-icons/fi";
import wallpaper from "../../../assets/hero-bg.webp";
import { usePhoneType } from "../../hooks/usePhoneType";
import Device from "./Device";
import StatusBar from "./StatusBar";

/**
 * The agent's own lock screen as a seller writes to them on WhatsApp. Shown
 * the way the visitor's phone shows it: iOS on an iPhone, Android otherwise.
 */
const ALERTS = [
  { name: "Pieter van Wyk", ago: "now", text: "Hi Johan, I saw your website. What is my home in Faerie Glen worth? It has 3 bedrooms." },
  { name: "Nomsa Dlamini", ago: "12m", text: "Hello, can you come and see our house on Saturday?" },
];

const IOS_FONT = { fontFamily: '-apple-system, "SF Pro Text", "Helvetica Neue", Inter, Arial, sans-serif' };
const ANDROID_FONT = { fontFamily: 'Roboto, "Google Sans", Inter, Arial, sans-serif' };

/** WhatsApp's grey picture for someone without a photo. */
function Contact({ size, badge }) {
  return (
    <span className="relative flex-shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 40 40" className="h-full w-full rounded-full" aria-hidden="true"><rect width="40" height="40" fill="#dfe5e7" /><circle cx="20" cy="15.500" r="7" fill="#fff" /><path d="M6 37c0-8.500 6.300-12.500 14-12.500S34 28.500 34 37v3H6z" fill="#fff" /></svg>
      {badge}
    </span>
  );
}

function IosAlert({ name, ago, text }) {
  const badge = (
    <span className="absolute -bottom-1 -right-1 flex h-[18px] w-[18px] items-center justify-center rounded-[5px] bg-gradient-to-b from-[#5bf675] to-[#1fbd3a] text-white"><FaWhatsapp size={13} /></span>
  );
  return (
    <div className="flex items-center gap-3 rounded-[22px] bg-white/90 px-3.5 py-3 text-left text-black shadow-sm backdrop-blur-xl">
      <Contact size={40} badge={badge} />
      <div className="min-w-0 flex-1">
        <p className="flex items-baseline justify-between gap-2 text-[15px] font-semibold leading-tight"><span>{name}</span><span className="text-[13px] font-normal text-black/50">{ago === "now" ? "now" : `${ago} ago`}</span></p>
        <p className="mt-0.5 text-[15px] leading-[1.28]">{text}</p>
      </div>
    </div>
  );
}

function AndroidAlert({ name, ago, text, open }) {
  const badge = (
    <span className="absolute -bottom-1 -right-1 flex h-[18px] w-[18px] items-center justify-center rounded-full border-2 border-[#f3f6fc] bg-[#25d366] text-white"><FaWhatsapp size={11} /></span>
  );
  return (
    <div className="flex gap-3 bg-[#f3f6fc] px-3.5 py-3.5 text-left text-[#1b1b1f]">
      <Contact size={38} badge={badge} />
      <div className="min-w-0 flex-1">
        <p className="flex items-center text-[15px] font-medium leading-tight">
          <span className="truncate">{name}</span><span className="ml-1.5 whitespace-nowrap text-[13px] font-normal text-[#5d6068]">· {ago}</span>
          <span className="ml-auto flex h-5 w-6 flex-shrink-0 items-center justify-center rounded-full bg-[#dfe4ee]"><FiChevronDown size={14} className={open ? "rotate-180" : ""} /></span>
        </p>
        <p className="mt-1 text-[14.5px] leading-[1.35] text-[#44474f]">{text}</p>
        {open && <p className="mt-3 flex gap-6 text-[14px] font-medium text-[#0b57d0]"><span>Reply</span><span>Mark as read</span></p>}
      </div>
    </div>
  );
}

export default function PhoneAlerts() {
  const ios = usePhoneType() === "ios";
  return (
    <div
      role="img"
      aria-label="A phone with two WhatsApp messages from sellers who found the agent's website"
      className="mx-auto h-[500px] w-full max-w-[370px] overflow-hidden px-1 sm:h-[560px]"
    >
      <Device type={ios ? "iphone" : "pixel"}>
        <div className="flex h-full flex-col bg-cover bg-center text-white" style={{ ...(ios ? IOS_FONT : ANDROID_FONT), backgroundImage: `linear-gradient(rgba(8,24,44,.35), rgba(8,24,44,.35)), url(${wallpaper})` }}>
          <StatusBar ios={ios} />
          {ios ? (
            <div className="mt-6 text-center">
              <p className="text-[19px] font-semibold">Wednesday 23 December</p>
              <p className="text-[84px] font-semibold leading-none tracking-tight">9:41</p>
            </div>
          ) : (
            <div className="mt-8 px-6 text-left">
              <p className="text-[64px] font-normal leading-none">9:41</p>
              <p className="mt-2 text-[17px] font-medium">Wed, 23 Dec</p>
            </div>
          )}
          <div className={ios ? "mt-9 space-y-2 px-2.5" : "mt-9 px-2.5"}>
            {ios
              ? ALERTS.map((a) => <IosAlert key={a.name} {...a} />)
              : <div className="space-y-[3px] overflow-hidden rounded-[26px]">{ALERTS.map((a, i) => <AndroidAlert key={a.name} {...a} open={i === 0} />)}</div>}
          </div>
        </div>
      </Device>
    </div>
  );
}
