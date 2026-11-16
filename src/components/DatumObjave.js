
import "./DatumObjave.css";

function DatumObjave({ datum }) {
  if (!datum) return null;

  const [godina, mjesec, dan] = datum
    .split("T")[0]
    .split("-");

  return (
    <span className="datum-objave">
      {dan}.{mjesec}.{godina}.
    </span>
  );
}

export default DatumObjave;
