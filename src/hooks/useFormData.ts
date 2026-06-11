import { useState } from "react";
import HandleSignUpController from "../controller/HandleSignUpController";
import type { SignUpFeedback } from "../controller/HandleSignUpController";
import type { Dispatch, SetStateAction } from "react";
import type { NavigateFunction } from "react-router-dom";

const useFormData = <T extends Record<string, string>>(dataInitForm: T) => {
  const [formData, setFormData] = useState(dataInitForm);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setFormData((prevFormData) => ({
      ...prevFormData,
      [name]: value,
    }));
  };

  const handleSubmitSignUp = (
    formData,
    navigate: NavigateFunction,
    setLoading: Dispatch<SetStateAction<boolean>>,
    setFeedback: Dispatch<SetStateAction<SignUpFeedback | null>>
  ) => {
    HandleSignUpController(formData, navigate, setLoading, setFeedback);
  };

  return { formData, handleChange, handleSubmitSignUp, setFormData };
};

export default useFormData;
