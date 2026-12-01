export default function TutorIllustration({ illustration, className = "" }) {
  if (!illustration) return null;

  if (illustration.error) {
    return (
      <p className={`tutor-illustration-error ${className}`.trim()} role="status">
        {illustration.error}
      </p>
    );
  }

  if (!illustration.src) return null;

  return (
    <figure className={`tutor-illustration ${className}`.trim()}>
      <img
        src={illustration.src}
        alt={illustration.alt || "AI-generated educational diagram"}
        loading="lazy"
      />
      <figcaption>
        AI-generated illustration. Check labels and proportions against your
        course materials.
      </figcaption>
    </figure>
  );
}
