import React from "react";
import { pqtLogo } from "../../../assets/imgs";

type LogoLoadingProps = {
  label?: string;
  className?: string;
  logoClassName?: string;
};

const LogoLoading = ({
  label = "Đang tải...",
  className = "",
  logoClassName = "h-12 w-12",
}: LogoLoadingProps) => (
  <div
    className={`flex flex-col items-center justify-center gap-3 text-center text-sm text-zinc-400 ${className}`}
    role="status"
    aria-live="polite"
  >
    <img
      src={pqtLogo}
      alt=""
      className={`app-logo-loading rounded-xl object-contain ${logoClassName}`}
    />
    {label && <span>{label}</span>}
  </div>
);

export default LogoLoading;
