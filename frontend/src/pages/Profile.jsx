import { useState } from "react";
import { subjects } from "../data/appData";
import { Field, PageHeader } from "./shared";

function ProfileAvatar({ userName, picture, setPicture }) {
  const [pictureError, setPictureError] = useState("");

  function selectPicture(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    event.target.value = "";

    if (!file.type.startsWith("image/")) {
      setPictureError("Please choose an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPictureError("Choose an image smaller than 5 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const canvas = document.createElement("canvas");
        const scale = Math.min(1, 512 / Math.max(image.width, image.height));
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        const context = canvas.getContext("2d");
        if (!context) {
          setPictureError("Could not process this image. Please try another.");
          return;
        }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const resizedPicture = canvas.toDataURL("image/jpeg", 0.82);
        try {
          localStorage.setItem("mentora_profile_picture", resizedPicture);
          setPicture(resizedPicture);
          setPictureError("");
        } catch {
          setPictureError("Could not save this picture in your browser storage.");
        }
      };
      image.onerror = () => setPictureError("Could not read this image. Please try another.");
      image.src = reader.result;
    };
    reader.onerror = () => setPictureError("Could not read this image. Please try another.");
    reader.readAsDataURL(file);
  }

  return (
    <div className="profile-avatar-control">
      {picture ? (
        <img className="avatar-large profile-picture" src={picture} alt={`${userName}'s profile`} />
      ) : (
        <div className="avatar-large">{userName.slice(0, 2).toUpperCase()}</div>
      )}
      <div className="profile-picture-actions">
        <label className="secondary profile-picture-button">
          {picture ? "Edit profile picture" : "Add profile picture"}
        <input type="file" accept="image/*" onChange={selectPicture} />
        </label>
        {picture && (
          <button
            className="secondary profile-picture-delete"
            type="button"
            onClick={() => {
              try {
                localStorage.removeItem("mentora_profile_picture");
                setPicture("");
                setPictureError("");
              } catch {
                setPictureError("Could not remove the profile picture from browser storage.");
              }
            }}
          >
            Delete picture
          </button>
        )}
      </div>
      {pictureError && <p className="profile-picture-error" role="alert">{pictureError}</p>}
    </div>
  );
}

export default function Profile({
  view = "settings",
  userName,
  setUserName,
  profilePicture,
  setProfilePicture,
  signedIn,
  onLogout,
  setAuthMode,
  subject,
  setSubject,
  language,
  setLanguage,
  fontSize,
  setFontSize,
}) {
  const isProfile = view === "profile";

  return (
    <>
      <PageHeader
        badge={isProfile ? "PROFILE" : "SETTINGS"}
        title={isProfile ? "Profile" : "General Settings"}
        subtitle={
          isProfile
            ? "View your learner account."
            : "Personalise your Mentora learning experience."
        }
      />
      {isProfile ? (
        <div className="profile-page">
          <section className="profile-hero">
            <div className="profile-hero-glow" aria-hidden="true" />
            <div className="profile-hero-topline">
              <span>MENTORA AI</span>
              <span className="profile-hero-tag"><i aria-hidden="true">✦</i> Student space</span>
            </div>
            <div className="profile-hero-main">
              <ProfileAvatar userName={userName} picture={profilePicture} setPicture={setProfilePicture} />
              <div className="profile-identity">
                <span className="profile-kicker">YOUR LEARNER PROFILE</span>
                <h2>{userName}</h2>
                <span className={`profile-status${signedIn ? " signed-in" : ""}`}>
                  <i aria-hidden="true" />
                  {signedIn ? "Signed in" : "Guest account"}
                </span>
              </div>
            </div>
            <p className="profile-welcome">
              <span aria-hidden="true">✧</span>
              Your learning space, set up for your goals.
            </p>
          </section>

          <section className="card profile-details">
            <div className="profile-section-heading">
              <div>
                <span className="eyebrow">YOUR DETAILS</span>
                <h2>Learning profile</h2>
              </div>
              <span className="profile-detail-icon" aria-hidden="true">✦</span>
            </div>
            <div className="profile-detail-grid">
              <div className="profile-detail">
                <span className="profile-detail-symbol" aria-hidden="true">▦</span>
                <div>
                  <span>Selected subject</span>
                  <strong>{subject}</strong>
                </div>
              </div>
              <div className="profile-detail">
                <span className="profile-detail-symbol" aria-hidden="true">文</span>
                <div>
                  <span>App language</span>
                  <strong>{language}</strong>
                </div>
              </div>
            </div>
            <p className="profile-details-note">
              To update your name, subject, or language, visit General Settings.
            </p>
          </section>

          <section className="profile-account-card">
            <div>
              <strong>{signedIn ? "Account access" : "Save your progress"}</strong>
              <p>
                {signedIn
                  ? "You are signed in and can access your learning tools."
                  : "Create an account to save your learning activity."}
              </p>
            </div>
            {signedIn ? (
              <button className="secondary profile-logout" onClick={onLogout}>
                Log out
              </button>
            ) : (
              <button className="primary compact" onClick={() => setAuthMode("signup")}>
                Create account
              </button>
            )}
          </section>
        </div>
      ) : (
        <div className="two-col">
          <div className="card">
            <Field label="DISPLAY NAME">
              <input value={userName} onChange={(event) => setUserName(event.target.value)} />
            </Field>
            <Field label="SELECTED SUBJECT">
              <select value={subject} onChange={(event) => setSubject(event.target.value)}>
                {subjects.map((item) => <option key={item}>{item}</option>)}
              </select>
            </Field>
            <Field label="LANGUAGE">
              <select value={language} onChange={(event) => setLanguage(event.target.value)}>
                <option>English</option>
                <option>বাংলা</option>
              </select>
            </Field>
            <Field label="TARGET GRADE">
              <select defaultValue="A*">
                <option>A*</option>
                <option>A</option>
                <option>B</option>
              </select>
            </Field>
            <div className="font-size-setting">
              <label htmlFor="font-size-control">
                <strong>Font Size</strong>
                <span>Adjust the text size across the app.</span>
              </label>
              <div className="font-size-controls">
                <input
                  id="font-size-control"
                  type="range"
                  min="12"
                  max="24"
                  step="1"
                  value={fontSize}
                  onChange={(event) => setFontSize(Number(event.target.value))}
                  aria-valuetext={`${fontSize} pixels`}
                />
                <label className="font-size-value">
                  <input
                    type="number"
                    min="12"
                    max="24"
                    step="1"
                    value={fontSize}
                    onChange={(event) => {
                      const value = Number(event.target.value);
                      if (value >= 12 && value <= 24) setFontSize(value);
                    }}
                    aria-label="Font size in pixels"
                  />
                  <span>px</span>
                </label>
              </div>
            </div>
          </div>
          <div className="card profile-card">
            <ProfileAvatar userName={userName} picture={profilePicture} setPicture={setProfilePicture} />
            <h2>{userName}</h2>
            <p>{signedIn ? "Signed in learner account" : "Guest learner account"}</p>
            {signedIn ? (
              <button className="secondary" onClick={onLogout}>Log out</button>
            ) : (
              <button className="primary compact" onClick={() => setAuthMode("signup")}>
                Create account
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
