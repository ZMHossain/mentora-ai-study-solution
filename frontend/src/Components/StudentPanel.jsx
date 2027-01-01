import Spinner from "./Spinner";
import "./StudentPanel.css";

export function EmptyState({ title, text, action, onAction }) {
  return (
    <div className="card student-empty">
      <h2>{title}</h2>
      <p>{text}</p>
      {action && (
        <button className="primary compact" type="button" onClick={onAction}>
          {action}
        </button>
      )}
    </div>
  );
}

// A one-line version for pages that are still useful without the student's data.
export function StudentNotice({ signedIn, onLogin, what, state }) {
  if (signedIn && state.data) return null;
  if (signedIn && !state.error) {
    return (
      <p className="student-notice" role="status">
        <Spinner />
        Loading your {what}…
      </p>
    );
  }
  const expired = signedIn && [401, 403].includes(state.error.status);
  const needsLogin = !signedIn || expired;
  return (
    <div className="student-notice" role={signedIn ? "alert" : undefined}>
      <span>
        {!signedIn && `Log in to see your ${what}.`}
        {expired && `Your login has expired. Log in again to see your ${what}.`}
        {!needsLogin && `Your ${what} could not load. ${state.error.message}`}
      </span>
      <button className="secondary" type="button" onClick={needsLogin ? onLogin : state.reload}>
        {needsLogin ? "Log in" : "Try again"}
      </button>
    </div>
  );
}

// Shows the login, loading and error states every per-student page shares, and
// calls children with the data once it has arrived.
export default function StudentPanel({ signedIn, onLogin, what, state, children }) {
  if (!signedIn) {
    return (
      <EmptyState
        title={`Log in to see your ${what}`}
        text="This page only shows work from your own account."
        action="Log in"
        onAction={onLogin}
      />
    );
  }
  if (state.error) {
    const expired = [401, 403].includes(state.error.status);
    return (
      <div role="alert">
        <EmptyState
          title={expired ? "Your login has expired" : `Your ${what} could not load`}
          text={expired ? `Log in again to see your ${what}.` : state.error.message}
          action={expired ? "Log in again" : "Try again"}
          onAction={expired ? onLogin : state.reload}
        />
      </div>
    );
  }
  if (!state.data) {
    return (
      <p className="card student-loading" role="status">
        <Spinner />
        Loading your {what}…
      </p>
    );
  }
  return children(state.data);
}
