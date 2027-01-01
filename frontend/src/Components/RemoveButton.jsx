import { useState } from "react";
import { apiRequest } from "../api";
import Spinner from "./Spinner";

// Asks once more before deleting, because a removed item cannot be restored.
export default function RemoveButton({ path, label, onRemoved }) {
  const [step, setStep] = useState("idle");
  const [error, setError] = useState("");

  async function remove() {
    setStep("removing");
    setError("");
    try {
      await apiRequest(path, { method: "DELETE" });
      onRemoved();
    } catch (requestError) {
      setError(requestError.message);
      setStep("idle");
    }
  }

  return (
    <>
      {step === "idle" ? (
        <button type="button" aria-label={`Remove ${label}`} onClick={() => setStep("confirm")}>
          Remove
        </button>
      ) : (
        <>
          <button className="remove-confirm" type="button" disabled={step === "removing"} onClick={remove}>
            {step === "removing" && <Spinner />}
            {step === "removing" ? "Removing…" : "Remove for good"}
          </button>
          <button type="button" disabled={step === "removing"} onClick={() => setStep("idle")}>
            Keep
          </button>
        </>
      )}
      {error && <p className="student-error" role="alert">{error}</p>}
    </>
  );
}
