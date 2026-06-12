import React from "react";
import { pqtLogo } from "../../../assets/imgs";

type AppSplashLoadingProps = {
  className?: string;
};

const AppSplashLoading = ({ className = "" }: AppSplashLoadingProps) => (
  <div
    className={`app-splash-loading relative flex min-h-[100dvh] items-center justify-center ${className}`}
    role="status"
    aria-label="Đang tải ứng dụng"
  >
    <img src={pqtLogo} alt="PQT" className="app-splash-logo" />
    <div className="absolute bottom-10 left-0 right-0 text-center leading-tight">
      <div className="text-center leading-tight">
        <p className="text-sm font-medium text-slate-500">power by</p>
        <p className="mt-1 text-xl font-bold text-slate-700">pqt69</p>
      </div>
    </div>
  </div>
);

export default AppSplashLoading;
