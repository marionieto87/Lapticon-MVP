export default function Loading() {
  return (
    <div className="page portal" aria-busy="true" aria-live="polite">
      <div className="sk sk-title" />
      {[0, 1, 2].map((i) => (
        <div className="sk-card" key={i}>
          <div className="sk sk-strip" />
          <div className="sk sk-line" />
          <div className="sk sk-line short" />
          <div className="sk sk-btn" />
        </div>
      ))}
    </div>
  );
}
