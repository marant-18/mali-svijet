
import "./VrijemeObjave.css";

function VrijemeObjave({ datum }) {
  if (!datum) return null;

  const vrijeme = datum.split("T")[1]?.slice(0, 5);

  if (!vrijeme) return null;

  return (
    <span className="vrijeme-objave">
      {vrijeme}
    </span>
  );
}

export default VrijemeObjave;
