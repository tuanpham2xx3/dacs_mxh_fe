import React from "react";
import type { NavigateFunction } from "react-router-dom";

type SuccessMessageProps = {
  title: string;
  desc: string;
  textNav: string;
  navigate: NavigateFunction;
  nextPage: string;
};

const SuccessMessage = ({
  title,
  desc,
  textNav,
  navigate,
  nextPage,
}: SuccessMessageProps) => (
  <div className="app-card mx-auto w-full max-w-md p-6 text-center sm:p-8">
    <h2 className="text-2xl font-bold text-white">{title}</h2>
    <p className="mt-3 text-sm leading-6 text-zinc-400">{desc}</p>
    <button
      className="app-primary-button mt-6 w-full px-4 py-3"
      onClick={() => navigate(nextPage)}
      type="button"
    >
      {textNav}
    </button>
  </div>
);

export default SuccessMessage;
