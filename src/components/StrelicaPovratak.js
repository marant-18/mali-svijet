
import { Link, useNavigate } from "react-router-dom";
import "./StrelicaPovratak.css";

function StrelicaPovratak({ to }) {
  const navigate = useNavigate();

  return (
    <button
      type="button"
      className="strelica-povratak"
      aria-label="Povratak na prethodnu stranicu"
      title="Povratak"
      onClick={() => {
        if (to) {
          navigate(to);
        } else if (window.history.state?.idx > 0) {
          navigate(-1);
        } else {
          navigate("/");
        }
      }}
    >
      <span aria-hidden="true">←</span>
    </button>
  );
}

export default StrelicaPovratak;
