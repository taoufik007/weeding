export default function LuxeSchedule({ items }) {
  return (
    <div>
      {items.map((moment, index) => (
        <div className="luxe-tk" key={`${moment.time}-${index}`}>
          <b>{moment.time || "—"}</b>
          <div>
            <strong>{moment.title || ""}</strong>
            {moment.description ? <span>{moment.description}</span> : null}
          </div>
        </div>
      ))}
    </div>
  );
}