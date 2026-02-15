import { createContext, useState } from "react";

const FormikWizardContext = createContext({});

export const FormikWizardProvider = ({ children, initialStep = 0 }) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(initialStep);

  const handleNext = () => setCurrentStepIndex((prev) => prev + 1);
  const handlePrev = () => setCurrentStepIndex((prev) => prev - 1);

  return (
    <FormikWizardContext.Provider
      value={{ currentStepIndex, handleNext, handlePrev, setCurrentStepIndex }}
    >
      {children}
    </FormikWizardContext.Provider>
  );
};

export default FormikWizardContext;
