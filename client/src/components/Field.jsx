import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

export default function Field({ label, type = "text", icon: Icon, error, ...props }) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  const inputType = isPassword && visible ? "text" : type;

  return (
    <label className="field">
      <span className="field-label">{label}</span>
      <span className="input-wrap">
        {Icon && <Icon size={18} className="input-icon" />}
        <input type={inputType} className={Icon ? "with-icon" : ""} {...props} />
        {isPassword && (
          <button className="visibility-button" type="button" onClick={() => setVisible(!visible)} aria-label="Toggle password visibility">
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </span>
      {error && <span className="field-error">{error}</span>}
    </label>
  );
}
