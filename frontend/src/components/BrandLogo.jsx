export default function BrandLogo({ showTagline = true, size = "md" }) {
  const iconBox = size === "lg" ? "h-11 w-11 rounded-2xl" : "h-9 w-9 rounded-xl";
  const textSize = size === "lg" ? "text-xl" : "text-lg";

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`flex ${iconBox} items-center justify-center bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-700 text-white shadow-sm ring-1 ring-emerald-500/20`}
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={size === "lg" ? "h-6 w-6" : "h-5 w-5"}
          aria-hidden="true"
        >
          <path
            d="M7 12.5H25L23.1 23.2C22.85 24.55 21.68 25.5 20.3 25.5H11.7C10.32 25.5 9.15 24.55 8.9 23.2L7 12.5Z"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M11.5 12.5V10.5C11.5 8.01 13.51 6 16 6C18.49 6 20.5 8.01 20.5 10.5V12.5"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M16 21.5C16 17.8 18.4 15.8 21.2 15.8C21.2 18.7 19.1 21.5 16 21.5Z"
            fill="currentColor"
            fillOpacity="0.92"
          />
          <path
            d="M16 21.5C16 18.6 13.9 16.8 11.4 16.8C11.4 19.3 13.2 21.5 16 21.5Z"
            fill="currentColor"
            fillOpacity="0.6"
          />
        </svg>
      </div>
      <div className="leading-tight">
        <div className={`${textSize} font-extrabold tracking-tight text-slate-900`}>
          SCRAPLESS<span className="text-emerald-600">-CART</span>
        </div>
        {showTagline && (
          <div className="hidden sm:block text-[10px] font-semibold uppercase tracking-widest text-slate-400">
            Fresh Neighborhood Market
          </div>
        )}
      </div>
    </div>
  );
}
