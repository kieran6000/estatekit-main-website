/** The strip at the top of a phone screen: clock, signal, Wi-Fi and battery. */
export default function StatusBar({ ios = false, className = "" }) {
  return (
    <div className={`flex flex-shrink-0 items-center justify-between font-semibold ${ios ? "px-8 pb-2 pt-[1.05rem] text-[15px]" : "px-6 pb-2 pt-3.5 text-[13px]"} ${className}`} aria-hidden="true">
      <span>9:41</span>
      <svg width="62" height="13" viewBox="0 0 62 13" fill="currentColor">
        <rect x="0" y="8.500" width="3" height="4" rx="1" /><rect x="4.500" y="6" width="3" height="6.500" rx="1" /><rect x="9" y="3.300" width="3" height="9.200" rx="1" /><rect x="13.500" y="0.500" width="3" height="12" rx="1" />
        <path d="M27.500 2c2.600 0 5 1 6.700 2.700l-1.400 1.500a7.600 7.600 0 0 0-10.600 0l-1.400-1.500A9.600 9.600 0 0 1 27.500 2zm0 4.200c1.400 0 2.700.6 3.700 1.500l-3.700 4-3.700-4c1-.9 2.300-1.500 3.700-1.500z" />
        <rect x="38.500" y="1" width="20" height="11" rx="3.300" fill="none" stroke="currentColor" opacity=".5" /><rect x="40" y="2.500" width="17" height="8" rx="2" /><rect x="60" y="4.500" width="1.600" height="4" rx=".8" opacity=".5" />
      </svg>
    </div>
  );
}
