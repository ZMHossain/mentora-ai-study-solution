import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../api";

// Loads one of the signed-in student's own records. A result is only returned
// for the request it answers, so another subject's or login's data never shows.
export default function useStudentData(path, signedIn) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({});
  const request = signedIn ? `${attempt} ${path}` : null;

  useEffect(() => {
    if (!request) return undefined;
    let active = true;
    apiRequest(path)
      .then((data) => active && setResult({ request, data }))
      .catch((error) => active && setResult({ request, error }));
    return () => {
      active = false;
      setResult({});
    };
  }, [request, path]);

  const current = request && result.request === request ? result : {};
  const reload = useCallback(() => setAttempt((value) => value + 1), []);
  const setData = useCallback(
    (update) =>
      setResult((value) =>
        value.data ? { ...value, data: update(value.data) } : value,
      ),
    [],
  );
  return { data: current.data, error: current.error, reload, setData };
}
