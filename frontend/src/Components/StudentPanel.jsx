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
